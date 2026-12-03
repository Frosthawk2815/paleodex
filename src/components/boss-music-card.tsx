// The deck builder's boss music section, shown only to players who have beaten the shadow. Before
// choosing a song the player confirms they have the right to share it; the notes say plainly where
// the song goes and that it's kept nowhere else.

import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { usePalette } from '@/hooks/use-palette';
import { bossMusicAvailable, bossMusicPresent, chooseBossMusic, removeBossMusic } from '@/lib/boss-music';
import { useT } from '@/lib/i18n';
import { useProfile } from '@/lib/profile';

export function BossMusicCard() {
  const st = useProfileStyles();
  const t = useT();
  const palette = usePalette();
  const { profile, update } = useProfile();
  const music = bossMusicPresent(profile.bossMusic) ? profile.bossMusic : null;
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useAudioPlayer(music ? { uri: music.uri } : null);
  const status = useAudioPlayerStatus(preview);

  const choose = async () => {
    setMessage('');
    setBusy(true);
    preview.pause();
    const result = await chooseBossMusic(profile.bossMusic);
    setBusy(false);
    if (typeof result === 'string') setMessage(t(result));
    else if (result) {
      update({ bossMusic: result });
      setAgreed(false);
    }
  };

  const remove = () => {
    preview.pause();
    removeBossMusic(profile.bossMusic);
    update({ bossMusic: null });
  };

  const button = (label: string, onPress: () => void, disabled = false, plain = false) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [st.button, { flex: 1 }, plain && { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border }, pressed && st.pressed, disabled && { opacity: 0.5 }]}>
      <Text style={[st.buttonText, plain && { color: palette.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 10 }}>
      <Text style={st.heading}>{t('Boss music')}</Text>
      <Text style={st.muted}>{t('Unlocked for beating the shadow. Choose a song from your phone to play in friend games: your opponent hears it during the match. If they have no boss music of their own, you hear yours too.')}</Text>

      {!bossMusicAvailable ? (
        <Text style={st.text}>{t('Boss music can only be added in the phone app.')}</Text>
      ) : (
        <View style={[st.card, { padding: 16, gap: 12 }]}>
          {music ? (
            <>
              <Text style={st.rowTitle} numberOfLines={2}>
                {music.name}
              </Text>
              <Text style={st.rowSub}>{t('{mb} MB · kept only on this phone', { mb: (music.size / 1024 / 1024).toFixed(1) })}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {button(status.playing ? t('Stop') : t('Listen'), () => (status.playing ? preview.pause() : preview.play()), false, true)}
                {button(t('Remove'), remove, false, true)}
              </View>
            </>
          ) : (
            <Text style={st.text}>{t('No boss music chosen.')}</Text>
          )}

          <Pressable onPress={() => setAgreed((a) => !a)} accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 24, height: 24, borderRadius: 5, borderWidth: 2, borderColor: palette.accent, backgroundColor: agreed ? palette.accent : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
              {agreed && <Text style={{ color: palette.card, fontWeight: '900' }}>✓</Text>}
            </View>
            <Text style={[st.text, { flex: 1 }]}>
              {t('I made this music or have permission to share it, and I understand my opponents will hear it in friend games. I’m responsible for the music I choose.')}
            </Text>
          </Pressable>
          {button(music ? t('Choose a different song') : t('Choose a song'), choose, !agreed || busy)}
          {!!message && <Text style={[st.text, { color: palette.accent }]}>{message}</Text>}
        </View>
      )}

      <Text style={st.muted}>
        {t('Up to 10 MB (mp3, m4a, aac, wav or ogg). Your song stays on this phone. In a friend game it goes straight to your opponent’s phone over the game’s direct link, only if they have boss music turned on, and is deleted from their phone when they leave the match. Animal Almanac doesn’t upload, store, check or share it anywhere else. Opponents can turn boss music off in Settings.')}
      </Text>
    </View>
  );
}
