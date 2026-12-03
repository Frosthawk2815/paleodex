// Bone War's music: one looping track that plays during a match (not on the menu or in the deck
// builder). It pauses when the player leaves the match or puts the app in the background, follows
// the phone's silent switch, and plays alongside (not over) anything else the phone is playing. The
// Music setting turns it off.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState } from 'react-native';

import { useProfile } from '@/lib/profile';

// "The Changing Plain", the main theme. Champions' own versions can be added here later; players'
// boss music (lib/boss-music.ts) is played from its file.
const TRACKS = {
  theme: require('../../assets/audio/bone-war-theme.m4a'),
} as const;
// A built-in track, a song file on the phone (boss music), or null for no music.
export type BoneWarTrack = keyof typeof TRACKS | { uri: string } | null;
const keyOf = (t: NonNullable<BoneWarTrack>) => (typeof t === 'string' ? t : t.uri);

const VOLUME = 0.5;
// Wait this long before pausing, so a screen that blurs and refocuses straight away doesn't make
// the music stutter.
const PAUSE_AFTER_MS = 400;
// Let go of the player (and its memory) after this long out of a match; it starts from the top
// next time.
const RELEASE_AFTER_MS = 60_000;

let player: AudioPlayer | null = null;
let playing: string | null = null;
let wanted: NonNullable<BoneWarTrack> | null = null;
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
  if (player && playing !== keyOf(wanted)) {
    player.remove();
    player = null;
  }
  if (!player) {
    player = createAudioPlayer(typeof wanted === 'string' ? TRACKS[wanted] : wanted);
    player.loop = true;
    player.volume = VOLUME;
    playing = keyOf(wanted);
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

function enter(track: NonNullable<BoneWarTrack>) {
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

// Lets go of a song file straight away if it's the one loaded (before deleting the file).
export function releaseTrack(uri: string) {
  if (playing !== uri || !player) return;
  player.remove();
  player = null;
  playing = null;
}

// Plays a track while the screen calling this is the one on show (and the Music setting is on);
// changing the track switches to it. Turning Music off while it plays stops it straight away.
export function useBoneWarMusic(track: BoneWarTrack = 'theme') {
  const { profile } = useProfile();
  const on = profile.settings.music !== false;
  const key = track === null ? null : keyOf(track);
  useFocusEffect(
    useCallback(() => {
      if (!on || key === null) return;
      enter(key in TRACKS ? (key as keyof typeof TRACKS) : { uri: key });
      return leave;
    }, [on, key]),
  );
}
