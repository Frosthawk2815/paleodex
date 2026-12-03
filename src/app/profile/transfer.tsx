// Move a save between two devices (a new phone, a tablet or the desktop version). One device
// generates a join code and the other enters it. The device with the code then chooses to send its
// save or to receive the other device's; the device that joined is asked to agree before anything
// is sent or overwritten.

import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { usePalette } from '@/hooks/use-palette';
import type { Link, LinkState } from '@/lib/battle/link';
import { useT } from '@/lib/i18n';
import { importedProfile, type Profile, useProfile } from '@/lib/profile';
import { isSummary, newJoinCode, openTransfer, saveReceiver, saveSender, type Summary, summarise } from '@/lib/save-transfer';
import { useUserPhotos } from '@/lib/user-photos';

// 'send': the host sends its save to the joined device; 'receive': the host receives the joined
// device's save.
type Direction = 'send' | 'receive';

type Stage =
  | { kind: 'start' }
  | { kind: 'hosting'; code: string; status: string }
  | { kind: 'enter' }
  // The joined device, connected, waiting for the host to choose.
  | { kind: 'joined'; status: string }
  // The host, connected: send or receive.
  | { kind: 'choose'; note?: string }
  | { kind: 'asked' }
  // The joined device, asked to agree.
  | { kind: 'ask'; dir: Direction; summary: Summary }
  | { kind: 'busy'; status: string }
  | { kind: 'confirm'; save: Profile; photos: number }
  | { kind: 'photos'; done: number; total: number }
  | { kind: 'done'; message: string }
  | { kind: 'error'; message: string };

type Sender = ReturnType<typeof saveSender>;
type Receiver = ReturnType<typeof saveReceiver>;

export default function TransferScreen() {
  const st = useProfileStyles();
  const t = useT();
  const palette = usePalette();
  const { profile, replaceProfile, update } = useProfile();
  const { allPhotos, photosOf, photoData, importPhoto } = useUserPhotos();
  const [stage, setStage] = useState<Stage>({ kind: 'start' });
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const link = useRef<Link | null>(null);
  const role = useRef<'host' | 'guest'>('host');
  const sender = useRef<Sender | null>(null);
  const receiver = useRef<Receiver | null>(null);
  // Whether the transfer has ended (so the link closing afterwards isn't an error).
  const finished = useRef(false);
  // Photos there was no room for on this device.
  const noRoom = useRef(0);
  // The latest of these, for messages that arrive later.
  const now = useRef({ profile, allPhotos });
  useEffect(() => {
    now.current = { profile, allPhotos };
  }, [profile, allPhotos]);

  useEffect(() => () => link.current?.close(), []);

  const end = (s: Stage) => {
    finished.current = true;
    sender.current?.stop();
    link.current?.close();
    link.current = null;
    setStage(s);
  };
  const restart = () => end({ kind: 'start' });

  // ---- Sending this device's save.
  const startSending = () => {
    const l = link.current;
    if (!l) return;
    const { profile: p, allPhotos: all } = now.current;
    const photos = all.map(({ speciesId, ...photo }) => ({ speciesId, photo, main: photosOf(speciesId).mainId === photo.id }));
    const avatar = p.avatar;
    const avatarPhotoId = avatar?.kind === 'upload' ? all.find((x) => x.uri === avatar.uri)?.id : undefined;
    setStage({ kind: 'busy', status: t('Sending the save…') });
    sender.current = saveSender(l, {
      profile: p,
      photos,
      avatarPhotoId,
      read: (photo) => photoData(photo.uri),
      onReply: (taken) => {
        if (!taken) {
          sender.current = null;
          setStage(role.current === 'host' ? { kind: 'choose', note: t('The other device chose not to take the save.') } : { kind: 'joined', status: t('This device’s save wasn’t taken. Waiting for the other device…') });
        } else if (photos.length) setStage({ kind: 'photos', done: 0, total: photos.length });
      },
      onPhotos: (done, total) => setStage({ kind: 'photos', done, total }),
      onFinished: () => end({ kind: 'done', message: t('Your save is on the other device now. This device keeps its copy too.') }),
    });
    sender.current.start();
  };

  // ---- Receiving the other device's save. `agreed`: this device already agreed to take it.
  const startReceiving = (agreed: boolean) => {
    const l = link.current;
    if (!l) return;
    noRoom.current = 0;
    let avatarId: string | null = null;
    const r: Receiver = saveReceiver(l, {
      onProgress: (f) => setStage({ kind: 'busy', status: t('Receiving the save… {n}%', { n: Math.round(f * 100) }) }),
      onSave: (data, photos, avatar) => {
        avatarId = avatar;
        const save = importedProfile(data);
        if (!save) {
          r.refuse();
          end({ kind: 'error', message: t('That save couldn’t be read. Make sure both devices have the latest version of Animal Almanac.') });
        } else if (agreed) take(r, save, photos);
        else setStage({ kind: 'confirm', save, photos });
      },
      savePhoto: importPhoto,
      onPhoto: (done, total, uri, photoId) => {
        if (!uri) noRoom.current++;
        // The profile picture was one of the photos: point it at this device's copy.
        if (uri && photoId && photoId === avatarId) update({ avatar: { kind: 'upload', uri } });
        setStage({ kind: 'photos', done, total });
      },
      onPhotosDone: () =>
        end({
          kind: 'done',
          message: noRoom.current ? t('Done! The save is on this device now, but {n} photos didn’t fit in its storage.', { n: noRoom.current }) : t('Done! The save is on this device now.'),
        }),
    });
    receiver.current = r;
  };
  const take = (r: Receiver, save: Profile, photos: number) => {
    replaceProfile(save);
    if (photos) setStage({ kind: 'photos', done: 0, total: photos });
    r.take();
  };

  // ---- Messages: the host's question and the answer; the rest belongs to the transfer itself.
  const onMessage = (m: Record<string, unknown>) => {
    if (role.current === 'guest' && m.t === 'xfer-ask' && (m.dir === 'send' || m.dir === 'receive')) {
      const dir = m.dir;
      const summary = dir === 'send' ? m.summary : summarise(now.current.profile, now.current.allPhotos.length);
      if (isSummary(summary)) setStage({ kind: 'ask', dir, summary });
      return;
    }
    if (role.current === 'host' && m.t === 'xfer-ok') {
      if (sender.current === null && receiver.current === null) startSending();
      else setStage({ kind: 'busy', status: t('Receiving the save…') });
      return;
    }
    if (role.current === 'host' && m.t === 'xfer-no') {
      receiver.current = null;
      setStage({ kind: 'choose', note: t('The other device said no.') });
      return;
    }
    sender.current?.handle(m);
    receiver.current?.handle(m);
  };

  const onState = (s: LinkState) => {
    if (finished.current) return;
    if (s.kind === 'error') {
      const message =
        s.reason === 'no-host'
          ? t('No device was found with that join code. Check the code on the other device.')
          : s.reason === 'code-taken'
            ? t('That code is in use. Try again.')
            : t('The connection failed. Check both devices are online and try again.');
      end({ kind: 'error', message });
    } else if (s.kind === 'waiting') setStage((x) => (x.kind === 'hosting' ? { ...x, status: t('Waiting for the other device to join…') } : x));
    else if (s.kind === 'open') setStage(role.current === 'host' ? { kind: 'choose' } : { kind: 'joined', status: t('Connected. Waiting for the other device to choose…') });
    else if (s.kind === 'closed')
      setStage((x) => {
        finished.current = true;
        sender.current?.stop();
        return x.kind === 'photos'
          ? { kind: 'done', message: t('The connection closed after {n} of {total} photos. Transfer again to finish: photos already there are skipped.', { n: x.done, total: x.total }) }
          : { kind: 'error', message: t('The other device left the transfer.') };
      });
  };

  const connect = (r: 'host' | 'guest', c: string) => {
    role.current = r;
    finished.current = false;
    sender.current = null;
    receiver.current = null;
    link.current?.close();
    link.current = openTransfer(r, c, onState, onMessage);
  };

  // The host's choice: ask the other device first.
  const choose = (dir: Direction) => {
    sender.current = null;
    receiver.current = null;
    if (dir === 'receive') startReceiving(false);
    link.current?.send({ t: 'xfer-ask', dir, summary: dir === 'send' ? summarise(now.current.profile, now.current.allPhotos.length) : undefined });
    setStage({ kind: 'asked' });
  };

  // The joined device's answer.
  const reply = (yes: boolean, dir: Direction) => {
    if (!yes) {
      link.current?.send({ t: 'xfer-no' });
      setStage({ kind: 'joined', status: t('You said no. Waiting for the other device…') });
      return;
    }
    link.current?.send({ t: 'xfer-ok' });
    if (dir === 'send') {
      // The other device sends; this device takes it as soon as it arrives.
      setStage({ kind: 'busy', status: t('Receiving the save…') });
      startReceiving(true);
    } else startSending();
  };

  const secondary = [st.button, { alignSelf: 'stretch' as const, backgroundColor: palette.card }];

  return (
    <ScrollView style={st.screen} contentContainerStyle={st.content} keyboardShouldPersistTaps="handled">
      {stage.kind === 'start' && (
        <>
          <Text style={st.text}>
            {t('Move a save between two devices, such as a new phone or the desktop version: pages visited, points and titles, cards, decks, quiz scores, champions beaten, settings and your photos.')}
          </Text>
          <Pressable
            onPress={() => {
              const c = newJoinCode();
              setCopied(false);
              setStage({ kind: 'hosting', code: c, status: t('Connecting…') });
              connect('host', c);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Generate a join code')}</Text>
              <Text style={st.rowSub}>{t('Then choose to send or receive save data')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
          <Pressable onPress={() => setStage({ kind: 'enter' })} accessibilityRole="button" style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Enter a join code')}</Text>
              <Text style={st.rowSub}>{t('The code shown on the other device')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
          <HowItWorks />
        </>
      )}

      {stage.kind === 'hosting' && (
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Text style={st.heading}>{t('Your join code')}</Text>
          <Text style={[st.title, { fontSize: 40, letterSpacing: 6 }]} selectable>
            {stage.code}
          </Text>
          <Pressable
            onPress={async () => {
              await Clipboard.setStringAsync(stage.code);
              setCopied(true);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{copied ? t('Copied!') : t('📋 Copy code')}</Text>
          </Pressable>
          <Text style={[st.muted, { textAlign: 'center' }]}>{t('On the other device, open Profile, then Transfer save at the bottom, then Enter a join code. Keep Animal Almanac open on both.')}</Text>
          <Text style={st.muted}>{stage.status}</Text>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Cancel')}</Text>
          </Pressable>
        </View>
      )}

      {stage.kind === 'enter' && (
        <>
          <Text style={st.heading}>{t('Enter a join code')}</Text>
          <TextInput
            value={code}
            onChangeText={(x) => setCode(x.replace(/\D/g, '').slice(0, 8))}
            placeholder={t('8-digit code')}
            placeholderTextColor={palette.muted}
            keyboardType="number-pad"
            style={st.input}
            accessibilityLabel={t('Join code')}
          />
          <Pressable
            disabled={!/^\d{8}$/.test(code)}
            onPress={() => {
              setStage({ kind: 'joined', status: t('Connecting…') });
              connect('guest', code);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [st.button, !/^\d{8}$/.test(code) && { opacity: 0.5 }, pressed && st.pressed]}>
            <Text style={st.buttonText}>{t('Join')}</Text>
          </Pressable>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Back')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'joined' && (
        <>
          <Text style={st.text}>{stage.status}</Text>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Leave')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'choose' && (
        <>
          <Text style={st.heading}>{t('Connected')}</Text>
          {stage.note && <Text style={st.text}>{stage.note}</Text>}
          <Text style={st.muted}>{t('The other device will be asked to agree first.')}</Text>
          <Pressable onPress={() => choose('send')} accessibilityRole="button" style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Send save data')}</Text>
              <Text style={st.rowSub}>{t('Copy this device’s save to the other device, replacing its save')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
          <Pressable onPress={() => choose('receive')} accessibilityRole="button" style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Receive save data')}</Text>
              <Text style={st.rowSub}>{t('Copy the other device’s save to this device, replacing this one')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Cancel')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'asked' && <Text style={st.text}>{t('Waiting for the other device to agree…')}</Text>}

      {stage.kind === 'ask' && (
        <>
          <Text style={st.heading}>{stage.dir === 'send' ? t('Take the other device’s save?') : t('Send this device’s save?')}</Text>
          <SummaryCard summary={stage.summary} />
          <Text style={st.text}>
            {stage.dir === 'send'
              ? t('This save replaces everything saved on this device: progress, titles, cards, decks and settings. This can’t be undone. Its photos are added to any already here.')
              : t('The other device wants a copy of this save, including your photos. It will replace the save on that device. This device keeps its copy.')}
          </Text>
          <Pressable onPress={() => reply(true, stage.dir)} accessibilityRole="button" style={({ pressed }) => [st.button, pressed && st.pressed]}>
            <Text style={st.buttonText}>{stage.dir === 'send' ? t('Yes, replace this device’s save') : t('Yes, send it')}</Text>
          </Pressable>
          <Pressable onPress={() => reply(false, stage.dir)} accessibilityRole="button" style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('No')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'busy' && <Text style={st.text}>{stage.status}</Text>}

      {stage.kind === 'confirm' && (
        <>
          <Text style={st.heading}>{t('A save arrived')}</Text>
          <SummaryCard summary={summarise(stage.save, stage.photos)} />
          <Text style={st.text}>{t('Taking it replaces everything saved on this device: progress, titles, cards, decks and settings. This can’t be undone. Its photos are added to any already here.')}</Text>
          <Pressable
            onPress={() => {
              const r = receiver.current;
              if (r) take(r, stage.save, stage.photos);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [st.button, pressed && st.pressed]}>
            <Text style={st.buttonText}>{t('Replace this device’s save')}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              receiver.current?.refuse();
              receiver.current = null;
              setStage({ kind: 'choose', note: t('You didn’t take the save.') });
            }}
            accessibilityRole="button"
            style={({ pressed }) => [...secondary, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Cancel')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'photos' && (
        <View style={{ gap: 10 }}>
          <Text style={st.heading}>{t('Photos')}</Text>
          <Text style={st.text}>{t('{n} of {total} photos', { n: stage.done, total: stage.total })}</Text>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: palette.card, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round((stage.done / Math.max(1, stage.total)) * 100)}%`, height: '100%', backgroundColor: palette.accent }} />
          </View>
          <Text style={st.muted}>{t('Keep Animal Almanac open on both devices until the photos are done.')}</Text>
        </View>
      )}

      {(stage.kind === 'done' || stage.kind === 'error') && (
        <>
          <Text style={st.text}>{stage.message}</Text>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [st.button, pressed && st.pressed]}>
            <Text style={st.buttonText}>{stage.kind === 'error' ? t('Try again') : t('OK')}</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

// Step by step, under the two choices.
function HowItWorks() {
  const st = useProfileStyles();
  const t = useT();
  const steps = [
    t('Open Animal Almanac on both devices and keep it open until the transfer is done. Both need to be online.'),
    t('On one device, tap Generate a join code. An 8-digit code appears.'),
    t('On the other device, open Profile, then Transfer save at the bottom, tap Enter a join code and type the code in.'),
    t('Once they connect, the device that generated the code chooses Send save data (its save goes to the other device) or Receive save data (the other device’s save comes to it).'),
    t('The device that entered the code is shown whose save it is and asked to agree. Nothing is sent or replaced until it says yes.'),
    t('The save goes across first, then any photos you added of species, one at a time. Photos can take a little while.'),
    t('The device that receives the save has its own save replaced. Its photos are kept, with the new ones added. The device that sent the save keeps its copy.'),
  ];
  return (
    <View style={{ gap: 8 }}>
      <Text style={st.heading}>{t('How it works')}</Text>
      {steps.map((step, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
          <Text style={[st.text, { fontWeight: '700', minWidth: 18 }]}>{i + 1}.</Text>
          <Text style={[st.text, { flex: 1 }]}>{step}</Text>
        </View>
      ))}
      <Text style={st.muted}>{t('The save travels directly between the two devices and isn’t stored anywhere else. Only give the join code to your own devices.')}</Text>
    </View>
  );
}

// Whose save it is and what it holds.
function SummaryCard({ summary: s }: { summary: Summary }) {
  const st = useProfileStyles();
  const t = useT();
  const facts: [string, string][] = [
    [t('Level'), `${s.level} · ${t(s.levelTitle)}`],
    [t('Pages visited'), String(s.pages)],
    [t('Titles'), String(s.titles)],
    [t('Bone War cards'), String(s.cards)],
    [t('Champions beaten'), String(s.champions)],
    [t('Photos'), String(s.photos)],
  ];
  return (
    <View style={[st.card, { gap: 6 }]}>
      <Text style={st.rowTitle}>{s.name || t('No name')}</Text>
      {facts.map(([label, value]) => (
        <Text key={label} style={st.rowSub}>
          {label}: {value}
        </Text>
      ))}
    </View>
  );
}
