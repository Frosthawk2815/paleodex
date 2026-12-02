// Pointers for the Bone War tutorial: a radar ping with ripples where to tap, a bobbing arrow at
// something to look at, and the message box the player closes. Both pointers are white with a black
// edge, so they stand out on any card or theme colour; with reduce motion on they stay still.

import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useProfileStyles } from '@/components/profile-ui';
import { usePalette } from '@/hooks/use-palette';
import { useT } from '@/lib/i18n';
import { useProfile } from '@/lib/profile';

const native = Platform.OS !== 'web';

// Repeating 0 → 1 over `ms`, starting after `delay`.
function useLoop(ms: number, delay: number, still: boolean) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(Animated.sequence([Animated.delay(delay), Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: native }), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: native })]));
    loop.start();
    return () => loop.stop();
  }, [v, ms, delay, still]);
  return v;
}

// A ring drawn twice, black under white, so it shows on light and dark colours alike.
const Ring = ({ size, width }: { size: number; width: number }) => (
  <Svg width={size} height={size}>
    <Circle cx={size / 2} cy={size / 2} r={size / 2 - width} stroke="#000000" strokeOpacity={0.85} strokeWidth={width * 2} fill="none" />
    <Circle cx={size / 2} cy={size / 2} r={size / 2 - width} stroke="#FFFFFF" strokeWidth={width} fill="none" />
  </Svg>
);

// Tap here: a dot with ripples spreading out from it again and again, over the centre of the
// target (w by h).
export function Ping({ w, h }: { w: number; h: number }) {
  const { reduceMotion } = useProfile();
  const size = Math.max(44, Math.min(w, h) * 1.1);
  const a = useLoop(1500, 0, reduceMotion);
  const b = useLoop(1500, 750, reduceMotion);
  const ripple = (v: Animated.Value) => ({
    position: 'absolute' as const,
    opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }) }],
  });
  return (
    <View pointerEvents="none" style={[styles.centre, { left: w / 2 - size / 2, top: h / 2 - size / 2, width: size, height: size }]}>
      {reduceMotion ? (
        // Still: two fixed rings.
        <>
          <View style={styles.abs}>
            <Ring size={size} width={2.5} />
          </View>
          <View style={[styles.abs, { transform: [{ scale: 0.6 }] }]}>
            <Ring size={size} width={3} />
          </View>
        </>
      ) : (
        <>
          <Animated.View style={ripple(a)}>
            <Ring size={size} width={3} />
          </Animated.View>
          <Animated.View style={ripple(b)}>
            <Ring size={size} width={3} />
          </Animated.View>
        </>
      )}
      <Svg width={18} height={18}>
        <Circle cx={9} cy={9} r={7} fill="#FFFFFF" stroke="#000000" strokeWidth={2.5} />
      </Svg>
    </View>
  );
}

// Look here: an arrow above the target (w wide), pointing down at it and bobbing gently.
// Without w, it centres itself over its container.
export function GuideArrow({ w, size = 30 }: { w?: number; size?: number }) {
  const { reduceMotion } = useProfile();
  const v = useLoop(900, 0, reduceMotion);
  const bob = reduceMotion ? 0 : v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, size * 0.25, 0] });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', ...(w === undefined ? { left: '50%', marginLeft: -size / 2 } : { left: w / 2 - size / 2 }), top: -size - 2, width: size, height: size, zIndex: 20, transform: [{ translateY: bob }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M8.5 1.5 H15.5 V11 H21.5 L12 22 L2.5 11 H8.5 Z" fill="#FFFFFF" stroke="#000000" strokeWidth={2} strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

// The tutorial's message: text and a button to close it. Taps on the board are held off while it's
// open (the board stays visible behind it).
export function GuidePopup({ text, at, onNext, step, steps }: { text: string; at: 'top' | 'bottom'; onNext: () => void; step: number; steps: number }) {
  const st = useProfileStyles();
  const palette = usePalette();
  const t = useT();
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Holds off taps on the board while the message is open. */}
      <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={() => {}} />
      <View style={[styles.popup, at === 'top' ? { top: 56 } : { bottom: 24 }, { backgroundColor: palette.card, borderColor: palette.accent }]} accessibilityViewIsModal accessibilityLiveRegion="polite">
        <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: 6 }}>
          <Text style={[st.rowSub, { color: palette.accent, fontWeight: '700' }]}>{t('Tutorial · {n} of {m}', { n: step, m: steps })}</Text>
          <Text style={st.text}>{text}</Text>
        </ScrollView>
        <Pressable onPress={onNext} accessibilityRole="button" style={({ pressed }) => [st.button, { marginTop: 10 }, pressed && st.pressed]}>
          <Text style={st.buttonText}>{t('Got it')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { position: 'absolute', alignItems: 'center', justifyContent: 'center', zIndex: 20 },
  abs: { position: 'absolute' },
  popup: { position: 'absolute', left: 12, right: 12, padding: 16, borderRadius: 14, borderWidth: 2, elevation: 12, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
});
