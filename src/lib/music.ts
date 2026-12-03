// The app's music. "The Changing Plain" plays everywhere, and during a Bone War match the battle
// music (or boss music) takes over; afterwards the app theme carries on where it left off. Music
// pauses when the app goes to the background, follows the iPhone's silent switch, and plays
// alongside (not over) anything else the phone is playing. The Music setting turns it all off.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useProfile } from '@/lib/profile';

// Boss music: each champion's own theme, played in matches against them. A player who has beaten
// the shadow can also choose one in the deck builder as their own boss music: in friend games you
// hear your opponent's choice, or your own if they have none. Ids must never change, as they are
// saved in profiles and sent to the other phone.
export const BOSS_TRACKS: { id: string; name: string; source: number }[] = [
  { id: 'tyrant', name: 'The Tyrant', source: require('../../assets/audio/boss-tyrant.m4a') },
  { id: 'aegis', name: 'The Aegis', source: require('../../assets/audio/boss-aegis.m4a') },
  { id: 'quicksilver', name: 'The Quicksilver', source: require('../../assets/audio/boss-quicksilver.m4a') },
  { id: 'leviathan', name: 'The Leviathan', source: require('../../assets/audio/boss-leviathan.m4a') },
  { id: 'polymath', name: 'The Polymath', source: require('../../assets/audio/boss-polymath.m4a') },
  { id: 'shadow', name: 'The Shadow', source: require('../../assets/audio/boss-shadow.m4a') },
];
// The theme for each champion's matches, by champion style (the shadow's is 'shadow').
export const CHAMPION_TRACK: Record<string, string> = {
  aggressive: 'tyrant',
  defensive: 'aegis',
  speedy: 'quicksilver',
  swimmer: 'leviathan',
  mixed: 'polymath',
  shadow: 'shadow',
};

// 'app': the app theme, a calm note-by-note version of The Changing Plain. 'theme': the Bone War
// battle music, The Changing Plain in full. Then the boss tracks.
const TRACKS: Record<string, number> = {
  app: require('../../assets/audio/app-theme.m4a'),
  theme: require('../../assets/audio/bone-war-theme.m4a'),
  ...Object.fromEntries(BOSS_TRACKS.map((b) => [b.id, b.source])),
};
export const isBossTrack = (id: unknown): id is string => typeof id === 'string' && BOSS_TRACKS.some((b) => b.id === id);
// A track id ('theme' or a boss track's), or null for no music.
export type BoneWarTrack = string | null;

// The boss themes are mastered about 4 dB quieter than the battle music: played louder to match.
const VOLUME = { app: 0.35, match: 0.5, boss: 0.8 };
// Wait this long before changing what plays, so a screen that blurs and refocuses straight away
// (or one match screen handing over to the next) doesn't make the music stutter.
const SETTLE_MS = 400;
// Let go of a player that hasn't played for this long; that track starts from the top next time.
const RELEASE_AFTER_MS = 60_000;

const players = new Map<string, { player: AudioPlayer; lastUsed: number }>();
let current: string | null = null;
let matchTrack: string | null = null;
let matchScreens = 0;
let appOn = false;
let foreground = AppState.currentState !== 'background';
let modeSet = false;
let settleTimer: ReturnType<typeof setTimeout> | undefined;

const wanted = () => (!foreground ? null : matchScreens > 0 && matchTrack ? matchTrack : appOn ? 'app' : null);

function playerFor(key: string) {
  let p = players.get(key);
  if (!p) {
    const player = createAudioPlayer(TRACKS[key] ?? TRACKS.theme);
    player.loop = true;
    player.volume = key === 'app' ? VOLUME.app : key === 'theme' ? VOLUME.match : VOLUME.boss;
    p = { player, lastUsed: Date.now() };
    players.set(key, p);
  }
  return p;
}

function apply() {
  const key = wanted();
  if (key && !modeSet) {
    modeSet = true;
    // On iPhone, quiet when the silent switch is on; on Android, follow the media volume as games
    // do (otherwise vibrate mode would stop it). Don't stop the player's own music or podcast.
    setAudioModeAsync({ playsInSilentMode: Platform.OS === 'android', interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
  }
  for (const [k, p] of players) {
    if (k === key) continue;
    if (k === current) p.lastUsed = Date.now();
    p.player.pause();
    // Long unused: free it. The app theme is kept, so it can carry on where it left off.
    if (k !== 'app' && Date.now() - p.lastUsed > RELEASE_AFTER_MS) {
      p.player.remove();
      players.delete(k);
    }
  }
  current = key;
  if (!key) return;
  const p = playerFor(key);
  p.lastUsed = Date.now();
  p.player.play();
}

// Changes take effect after a short pause, except going quiet in the background (straight away).
function schedule(now = false) {
  clearTimeout(settleTimer);
  if (now) apply();
  else settleTimer = setTimeout(apply, SETTLE_MS);
}

AppState.addEventListener('change', (state) => {
  foreground = state !== 'background';
  schedule(!foreground);
});

// The app theme, on or off: kept in step with the Music setting by <AppMusic /> in the root layout.
export function AppMusic() {
  const { profile, loaded } = useProfile();
  const on = loaded && profile.settings.music !== false;
  useEffect(() => {
    if (appOn === on) return;
    appOn = on;
    schedule();
  }, [on]);
  // Browsers only allow sound after the first tap: try again then.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const retry = () => schedule(true);
    document.addEventListener('pointerdown', retry, { once: true });
    return () => document.removeEventListener('pointerdown', retry);
  }, []);
  return null;
}

// During a Bone War match: plays the given track instead of the app theme while the screen calling
// this is on show (null: the app theme carries on). Changing the track switches to it.
export function useBoneWarMusic(track: BoneWarTrack = 'theme') {
  const { profile } = useProfile();
  const on = profile.settings.music !== false;
  useFocusEffect(
    useCallback(() => {
      if (!on || track === null) return;
      matchScreens += 1;
      matchTrack = track in TRACKS && track !== 'app' ? track : 'theme';
      schedule();
      return () => {
        matchScreens = Math.max(0, matchScreens - 1);
        schedule();
      };
    }, [on, track]),
  );
}
