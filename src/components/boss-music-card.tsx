// The deck builder's boss music section, shown only to players who have beaten the shadow: choose one
// of the app's boss tracks (or none). In friend games your opponent hears it, and you do too if
// they have none of their own.

import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { usePalette } from '@/hooks/use-palette';
import { BOSS_TRACKS, isBossTrack } from '@/lib/bone-war-music';
import { useT } from '@/lib/i18n';
import { useProfile } from '@/lib/profile';

export function BossMusicCard() {
  const st = useProfileStyles();
  const t = useT();
  const palette = usePalette();
  const { profile, update } = useProfile();
  const chosen = isBossTrack(profile.bossMusic) ? profile.bossMusic : null;
  // The track being listened to here, if any.
  const [listening, setListening] = useState<string | null>(null);
  const preview = useAudioPlayer(null);
  const status = useAudioPlayerStatus(preview);

  const listen = (id: string) => {
    if (listening === id && status.playing) {
      preview.pause();
      setListening(null);
      return;
    }
    const track = BOSS_TRACKS.find((b) => b.id === id);
    if (!track) return;
    if (listening !== id) preview.replace(track.source);
    setListening(id);
    preview.play();
  };

  const option = (id: string | null, name: string) => {
    const on = chosen === id;
    return (
      <View key={id ?? 'none'} style={[st.card, st.row, { borderWidth: on ? 2 : 1, borderColor: on ? palette.accent : palette.border }]}>
        <Pressable onPress={() => update({ bossMusic: id })} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[st.rowText, { paddingVertical: 4 }]}>
          <Text style={[st.rowTitle, on && { color: palette.accent }]}>
            {on ? '✓ ' : ''}
            {name}
          </Text>
        </Pressable>
        {id && (
          <Pressable onPress={() => listen(id)} accessibilityRole="button" accessibilityLabel={t('Listen to {name}', { name })} style={({ pressed }) => [{ paddingHorizontal: 12, paddingVertical: 6 }, pressed && st.pressed]}>
            <Text style={[st.rowSub, { color: palette.accent, fontWeight: '700' }]}>{listening === id && status.playing ? t('Stop') : t('Listen')}</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={{ gap: 10 }}>
      <Text style={st.heading}>{t('Boss music')}</Text>
      <Text style={st.muted}>{t('Unlocked for beating the shadow. In friend games your opponent hears your boss music, and you hear it too if they have none of their own.')}</Text>
      {BOSS_TRACKS.length === 0 ? (
        <Text style={st.text}>{t('No boss tracks yet. They’re coming in a future update.')}</Text>
      ) : (
        <View style={{ gap: 8 }}>
          {option(null, t('None'))}
          {BOSS_TRACKS.map((b) => option(b.id, t(b.name)))}
        </View>
      )}
    </View>
  );
}
