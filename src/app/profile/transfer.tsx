// Move your save to another device (a new phone, a tablet or the desktop version): one device sends
// with a transfer code, the other receives it and chooses whether to replace its own save. The
// profile goes first; the sender's species photos follow once it has been taken.

import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { usePalette } from '@/hooks/use-palette';
import type { Link, LinkState } from '@/lib/battle/link';
import { useT } from '@/lib/i18n';
import { levelOf, tallyOf } from '@/lib/points';
import { importedProfile, type Profile, useProfile } from '@/lib/profile';
import { newTransferCode, receiveSave, sendSave } from '@/lib/save-transfer';
import { useUserPhotos } from '@/lib/user-photos';

type Stage =
  | { kind: 'start' }
  | { kind: 'send'; code: string; status: string }
  | { kind: 'enter' }
  | { kind: 'receive'; status: string }
  | { kind: 'confirm'; save: Profile; photos: number }
  | { kind: 'photos'; done: number; total: number }
  | { kind: 'done'; message: string }
  | { kind: 'error'; message: string };

type Transfer = Link & { take?: () => void; refuse?: () => void };

export default function TransferScreen() {
  const st = useProfileStyles();
  const t = useT();
  const palette = usePalette();
  const { profile, replaceProfile, update } = useProfile();
  const { allPhotos, photosOf, photoData, importPhoto } = useUserPhotos();
  const [stage, setStage] = useState<Stage>({ kind: 'start' });
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const link = useRef<Transfer | null>(null);
  // Whether the transfer has ended (so the link closing afterwards isn't an error).
  const finished = useRef(false);
  // Photos there was no room for on this device.
  const noRoom = useRef(0);

  useEffect(() => () => link.current?.close(), []);

  const linkError = (s: LinkState) => {
    if (s.kind !== 'error') return null;
    if (s.reason === 'no-host') return t('No device is sending with that code. Check the code on the other device.');
    if (s.reason === 'code-taken') return t('That code is in use. Try again.');
    return t('The connection failed. Check both devices are online and try again.');
  };

  const send = () => {
    const c = newTransferCode();
    finished.current = false;
    setCopied(false);
    setStage({ kind: 'send', code: c, status: t('Connecting…') });
    link.current?.close();
    const photos = allPhotos.map(({ speciesId, ...photo }) => ({ speciesId, photo, main: photosOf(speciesId).mainId === photo.id }));
    const avatar = profile.avatar;
    const avatarPhotoId = avatar?.kind === 'upload' ? allPhotos.find((p) => p.uri === avatar.uri)?.id : undefined;
    link.current = sendSave(c, {
      profile,
      photos,
      avatarPhotoId,
      read: (photo) => photoData(photo.uri),
      onState: (s) => {
        if (finished.current) return;
        const err = linkError(s);
        if (err) setStage({ kind: 'error', message: err });
        else if (s.kind === 'waiting') setStage((x) => (x.kind === 'send' ? { ...x, status: t('Waiting for the other device…') } : x));
        else if (s.kind === 'open') setStage((x) => (x.kind === 'send' ? { ...x, status: t('Sent. Waiting for the other device to accept it…') } : x));
        else if (s.kind === 'closed')
          setStage((x) =>
            x.kind === 'photos'
              ? { kind: 'error', message: t('The other device closed the transfer after {n} of {total} photos. Send again to finish: photos already there are skipped.', { n: x.done, total: x.total }) }
              : { kind: 'error', message: t('The other device closed the transfer before taking the save.') },
          );
      },
      onReply: (taken) => {
        if (!taken) {
          finished.current = true;
          setStage({ kind: 'done', message: t('The other device chose not to take the save.') });
        } else if (photos.length) setStage({ kind: 'photos', done: 0, total: photos.length });
      },
      onPhotos: (done, total) => setStage({ kind: 'photos', done, total }),
      onFinished: () => {
        finished.current = true;
        setStage({ kind: 'done', message: t('Your save is on the other device now. This device keeps its copy too.') });
      },
    });
  };

  const receive = () => {
    finished.current = false;
    noRoom.current = 0;
    setStage({ kind: 'receive', status: t('Connecting…') });
    link.current?.close();
    let avatarId: string | null = null;
    link.current = receiveSave(code, {
      onState: (s) => {
        if (finished.current) return;
        const err = linkError(s);
        if (err) setStage({ kind: 'error', message: err });
        else if (s.kind === 'open') setStage((x) => (x.kind === 'receive' ? { ...x, status: t('Connected. Receiving the save…') } : x));
        else if (s.kind === 'closed')
          setStage((x) =>
            x.kind === 'photos'
              ? { kind: 'done', message: t('Your save arrived, but the connection closed after {n} of {total} photos. Send again to get the rest: photos already here are skipped.', { n: x.done, total: x.total }) }
              : { kind: 'error', message: t('The other device closed the transfer.') },
          );
      },
      onProgress: (f) => setStage((x) => (x.kind === 'receive' ? { ...x, status: t('Receiving the save… {n}%', { n: Math.round(f * 100) }) } : x)),
      onSave: (data, photos, avatar) => {
        avatarId = avatar;
        const save = importedProfile(data);
        if (save) setStage({ kind: 'confirm', save, photos });
        else {
          finished.current = true;
          link.current?.close();
          setStage({ kind: 'error', message: t('That save couldn’t be read. Make sure both devices have the latest version of Animal Almanac.') });
        }
      },
      savePhoto: importPhoto,
      onPhoto: (done, total, uri, photoId) => {
        if (!uri) noRoom.current++;
        // The profile picture was one of the photos: point it at this device's copy.
        if (uri && photoId && photoId === avatarId) update({ avatar: { kind: 'upload', uri } });
        setStage({ kind: 'photos', done, total });
      },
      onPhotosDone: () => {
        finished.current = true;
        link.current?.close();
        link.current = null;
        setStage({
          kind: 'done',
          message: noRoom.current
            ? t('Done! Your save is here, but {n} photos didn’t fit in this device’s storage.', { n: noRoom.current })
            : t('Done! Your save is on this device now.'),
        });
      },
    });
  };

  const answer = (take: boolean, save: Profile, photos: number) => {
    if (!take) {
      finished.current = true;
      link.current?.refuse?.();
      link.current = null;
      setStage({ kind: 'start' });
      return;
    }
    replaceProfile(save);
    if (photos) setStage({ kind: 'photos', done: 0, total: photos });
    link.current?.take?.();
  };

  const restart = () => {
    finished.current = true;
    link.current?.close();
    link.current = null;
    setStage({ kind: 'start' });
  };

  return (
    <ScrollView style={st.screen} contentContainerStyle={st.content} keyboardShouldPersistTaps="handled">
      {stage.kind === 'start' && (
        <>
          <Text style={st.text}>
            {t('Move your progress to another device, such as a new phone or the desktop version: pages visited, points and titles, cards, decks, quiz scores, champions beaten, settings and your photos.')}
          </Text>
          <Text style={st.muted}>{t('Your own species photos come after the rest, so they can take a little while.')}</Text>
          <Pressable onPress={send} accessibilityRole="button" style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Send this device’s save')}</Text>
              <Text style={st.rowSub}>{t('Get a transfer code to type in on the other device')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
          <Pressable onPress={() => setStage({ kind: 'enter' })} accessibilityRole="button" style={({ pressed }) => [st.card, st.row, pressed && st.pressed]}>
            <View style={st.rowText}>
              <Text style={st.rowTitle}>{t('Receive a save on this device')}</Text>
              <Text style={st.rowSub}>{t('Type in the code shown on the device sending its save')}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'send' && (
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Text style={st.heading}>{t('Your transfer code')}</Text>
          <Text style={[st.title, { fontSize: 40, letterSpacing: 6 }]} selectable>
            {stage.code}
          </Text>
          <Pressable
            onPress={async () => {
              await Clipboard.setStringAsync(stage.code);
              setCopied(true);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [st.button, { alignSelf: 'stretch', backgroundColor: palette.card }, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{copied ? t('Copied!') : t('📋 Copy code')}</Text>
          </Pressable>
          <Text style={[st.muted, { textAlign: 'center' }]}>
            {t('On the other device, open Profile, then Transfer save, then Receive, and type in this code. Keep Animal Almanac open on both until it’s done.')}
          </Text>
          <Text style={[st.muted, { textAlign: 'center' }]}>{t('Keep this code to yourself: whoever types it in first gets a copy of your save.')}</Text>
          <Text style={st.muted}>{stage.status}</Text>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [st.button, { alignSelf: 'stretch', backgroundColor: palette.card }, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Cancel')}</Text>
          </Pressable>
        </View>
      )}

      {stage.kind === 'enter' && (
        <>
          <Text style={st.heading}>{t('Receive a save')}</Text>
          <Text style={st.text}>{t('On the device with your save, open Profile, then Transfer save, then Send, and type in the code it shows.')}</Text>
          <TextInput
            value={code}
            onChangeText={(x) => setCode(x.replace(/\D/g, '').slice(0, 8))}
            placeholder={t('8-digit code')}
            placeholderTextColor={palette.muted}
            keyboardType="number-pad"
            style={st.input}
            accessibilityLabel={t('Transfer code')}
          />
          <Pressable
            disabled={!/^\d{8}$/.test(code)}
            onPress={receive}
            accessibilityRole="button"
            style={({ pressed }) => [st.button, !/^\d{8}$/.test(code) && { opacity: 0.5 }, pressed && st.pressed]}>
            <Text style={st.buttonText}>{t('Connect')}</Text>
          </Pressable>
          <Pressable onPress={restart} accessibilityRole="button" style={({ pressed }) => [st.button, { backgroundColor: palette.card }, pressed && st.pressed]}>
            <Text style={[st.buttonText, { color: palette.text }]}>{t('Back')}</Text>
          </Pressable>
        </>
      )}

      {stage.kind === 'receive' && <Text style={st.muted}>{stage.status}</Text>}

      {stage.kind === 'confirm' && <Confirm save={stage.save} photos={stage.photos} onAnswer={(take) => answer(take, stage.save, stage.photos)} />}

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

// Whose save arrived, and what it holds, before it replaces the one on this device.
function Confirm({ save, photos, onAnswer }: { save: Profile; photos: number; onAnswer: (take: boolean) => void }) {
  const st = useProfileStyles();
  const t = useT();
  const palette = usePalette();
  const level = levelOf(tallyOf(save.visited));
  const facts: [string, string][] = [
    [t('Level'), `${level.level} · ${t(level.title)}`],
    [t('Pages visited'), String(save.visited.length)],
    [t('Titles'), String(save.titles.length)],
    [t('Bone War cards'), String(save.collection.length)],
    [t('Champions beaten'), String(save.champions.length)],
    [t('Photos'), String(photos)],
  ];
  return (
    <>
      <Text style={st.heading}>{t('A save arrived')}</Text>
      <View style={[st.card, { gap: 6 }]}>
        <Text style={st.rowTitle}>{save.name.trim() || t('No name')}</Text>
        {facts.map(([label, value]) => (
          <Text key={label} style={st.rowSub}>
            {label}: {value}
          </Text>
        ))}
      </View>
      <Text style={st.text}>
        {t('Taking it replaces everything saved on this device: progress, titles, cards, decks and settings. This can’t be undone. Its photos are added to any already on this device.')}
      </Text>
      <Pressable onPress={() => onAnswer(true)} accessibilityRole="button" style={({ pressed }) => [st.button, pressed && st.pressed]}>
        <Text style={st.buttonText}>{t('Replace this device’s save')}</Text>
      </Pressable>
      <Pressable onPress={() => onAnswer(false)} accessibilityRole="button" style={({ pressed }) => [st.button, { backgroundColor: palette.card }, pressed && st.pressed]}>
        <Text style={[st.buttonText, { color: palette.text }]}>{t('Cancel')}</Text>
      </Pressable>
    </>
  );
}
