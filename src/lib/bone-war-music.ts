// Bone War's music: one looping track that plays during a match (not on the menu or in the deck
// builder). It pauses when the player leaves the match or puts the app in the background, follows
// the phone's silent switch, and plays alongside (not over) anything else the phone is playing. The
// Music setting turns it off.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState } from 'react-native';

import { useProfile } from '@/lib/profile';

// Boss music: tracks a player who has beaten the shadow can choose from in the deck builder. In
// friend games you hear your opponent's choice, or your own if they have none. Add each one as
// { id, name, source: require('../../assets/audio/<file>.m4a') }; ids must never change, as they
// are saved in profiles and sent to the other phone.
export const BOSS_TRACKS: { id: string; name: string; source: number }[] = [];

// "The Changing Plain", the main theme, then the boss tracks. Champions' own versions can be added
// here later.
const TRACKS: Record<string, number> = {
  theme: require('../../assets/audio/bone-war-theme.m4a'),
  ...Object.fromEntries(BOSS_TRACKS.map((b) => [b.id, b.source])),
};
export const isBossTrack = (id: unknown): id is string => typeof id === 'string' && BOSS_TRACKS.some((b) => b.id === id);
// A track id ('theme' or a boss track's), or null for no music.
export type BoneWarTrack = string | null;

const VOLUME = 0.5;
// Wait this long before pausing, so a screen that blurs and refocuses straight away doesn't make
// the music stutter.
const PAUSE_AFTER_MS = 400;
// Let go of the player (and its memory) after this long out of a match; it starts from the top
// next time.
const RELEASE_AFTER_MS = 60_000;

let player: AudioPlayer | null = null;
let playing: string | null = null;
let wanted: string | null = null;
let screens = 0;
let pauseTimer: ReturnType<typeof setTimeout> | undefined;
let releaseTimer: ReturnType<typeof setTimeout> | undefined;
let modeSet = false;
let foreground = AppState.currentState !== 'background';

function startOrResume() {
  if (!wanted || !foreground) return;
  if (!modeSet) {
    modeSet = true;
    // Quiet when the phone is on silent; don't stop the player's own music or podcast.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});
  }
  if (player && playing !== wanted) {
    player.remove();
    player = null;
  }
  if (!player) {
    player = createAudioPlayer(TRACKS[wanted] ?? TRACKS.theme);
    player.loop = true;
    player.volume = VOLUME;
    playing = wanted;
  }
  player.play();
}

function pause() {
  player?.pause();
}

AppState.addEventListener('change', (state) => {
  foreground = state !== 'background';
  if (!foreground) pause();
  else if (screens > 0) startOrResume();
});

function enter(track: string) {
  clearTimeout(pauseTimer);
  clearTimeout(releaseTimer);
  screens += 1;
  wanted = track;
  startOrResume();
}

function leave() {
  screens = Math.max(0, screens - 1);
  if (screens > 0) return;
  clearTimeout(pauseTimer);
  pauseTimer = setTimeout(() => {
    if (screens > 0) return;
    pause();
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      if (screens > 0 || !player) return;
      player.remove();
      player = null;
      playing = null;
    }, RELEASE_AFTER_MS);
  }, PAUSE_AFTER_MS);
}

// Plays a track while the screen calling this is the one on show (and the Music setting is on);
// changing the track switches to it. Turning Music off while it plays stops it straight away.
export function useBoneWarMusic(track: BoneWarTrack = 'theme') {
  const { profile } = useProfile();
  const on = profile.settings.music !== false;
  useFocusEffect(
    useCallback(() => {
      if (!on || track === null) return;
      enter(track in TRACKS ? track : 'theme');
      return leave;
    }, [on, track]),
  );
}
