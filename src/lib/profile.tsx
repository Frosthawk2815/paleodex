// The user's profile, kept on this device: their name, birth date and picture, favourite pages, the
// pages they viewed most recently, and their display and accessibility settings.

import type { ControlSettings } from '@/lib/controls';
import type { LayoutSetting } from '@/lib/layout';
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import type { LanguageSetting } from '@/lib/i18n';
import { storage } from '@/lib/storage';
import { type CustomTheme, DEFAULT_CUSTOM, type PaperStyle } from '@/lib/theme';
import { yearToMa } from '@/lib/time';
import { toImperial, type Units } from '@/lib/units';
import type { UserPlace } from '@/lib/user-places';

// A page in the information section: a species, a group, or an event (formation, trackway...).
export type PageRef = { kind: 'species' | 'clade' | 'event' | 'extinction'; id: string };
// How Bone War cards look: back and face colours, and how the stats are drawn.
// eye: the colours of the crocodile eye on your cards in play (light and dark scales, iris, and the
// white of the eye).
export type EyeColours = { light: string; dark: string; iris: string; sclera: string };
// star: the colour of the star shapes along the top of the card's face.
export type CardStyle = { back: string; border: string; star?: string; layout?: 'squares' | 'rings' | 'cross' | 'bars' | 'numbers' | 'icons'; eye?: EyeColours };
export type Loadout = { name: string; deck: string[]; cardStyle: CardStyle };
export const LOADOUT_SLOTS = 5;
// A picture of one of their favourite species, or a photo they chose from their device.
export type Avatar = { kind: 'species'; id: string } | { kind: 'upload'; uri: string } | null;
export type Theme = 'system' | 'light' | 'dark' | 'custom' | 'paper';
export type TextSize = 'normal' | 'large' | 'larger';
// language: 'system' follows the device; see lib/i18n.ts.
export type Settings = { theme: Theme; textSize: TextSize; highContrast: boolean; reduceMotion: boolean; custom: CustomTheme; paper: PaperStyle; units: Units; language: LanguageSetting; music: boolean; hearBossMusic: boolean;
  // Timeline controls for computers (lib/controls.ts); only what was changed from the defaults may be saved.
  controls?: Partial<ControlSettings>;
  // Side by side or one column on wide screens (lib/layout.ts), and the desktop version's zoom.
  layout?: LayoutSetting;
  zoom?: number;
};
export type Profile = {
  name: string;
  // 'YYYY-MM-DD', or null if they haven't set one.
  birthDate: string | null;
  avatar: Avatar;
  favourites: PageRef[];
  // Most recent first.
  recent: PageRef[];
  // Every page ever opened ("species:id"), for exploration points.
  visited: string[];
  // Titles earned (ids from titles.ts), and the one shown under their name.
  titles: string[];
  title: string | null;
  // Museums, zoos and fossil sites the user has checked in at (ids from places.ts).
  places: string[];
  // Where they were born and where they live now, if they chose to add them.
  birthplace: UserPlace | null;
  home: UserPlace | null;
  // Best quiz score (out of 10) for each category and difficulty, e.g. "dinosaurs:3".
  quizBest: Record<string, number>;
  // Bone War: the hardest solo quiz level (1 to 5) answered correctly about each species or mass
  // extinction ("species:id", "extinction:id"): its card's stars.
  cards: Record<string, number>;
  // The cards the player has collected (card keys), and the ones they want (their wishlist, tested
  // in the quiz). Separate from Favourites, which are just bookmarks.
  collection: string[];
  wishlist: string[];
  // The chosen Bone War deck (card keys, up to 30) and the colours of the card backs and borders.
  deck: string[];
  // layout: how the four stats are drawn on cards.
  cardStyle: CardStyle;
  // Up to five saved decks, each with its own name and card colours (empty slots are null).
  loadouts: (Loadout | null)[];
  // Bone War champions beaten (their styles, from bone-war-champions.ts).
  champions: string[];
  // Losses against each champion, to find the one the player struggled with most.
  championLosses: Record<string, number>;
  // True once the Bone War tutorial has been played to the end (it then leaves the opponent list,
  // staying under How to play).
  tutorialDone?: boolean;
  // Unlocked by beating the shadow: the id of the boss track they chose (lib/music.ts),
  // played in friend games.
  bossMusic?: string | null;
  settings: Settings;
};
// Something another screen (e.g. the profile) asks the main screen to show when it returns to it.
export type OpenRequest = { kind: 'page'; page: PageRef } | { kind: 'time'; ma: number } | { kind: 'user'; which: 'birthplace' | 'home' };

export const RECENT_LIMIT = 10;
export const TEXT_SCALE: Record<TextSize, number> = { normal: 1, large: 1.15, larger: 1.3 };

const STORAGE_KEY = 'paleodex.profile.v1';
const DEFAULT: Profile = {
  name: '',
  birthDate: null,
  avatar: null,
  favourites: [],
  recent: [],
  visited: [],
  titles: [],
  title: null,
  places: [],
  birthplace: null,
  home: null,
  quizBest: {},
  cards: {},
  collection: [],
  wishlist: [],
  deck: [],
  cardStyle: { back: '#14284B', border: '#C9A227' },
  loadouts: [],
  champions: [],
  championLosses: {},
  settings: { theme: 'system', textSize: 'normal', highContrast: false, reduceMotion: false, custom: DEFAULT_CUSTOM, paper: 'mixed', units: 'metric', language: 'system', music: true, hearBossMusic: true },
};

// A saved profile brought up to date: older saves are given the fields added since, with any
// renamed cards carried over.
function normalise(saved: Partial<Profile>): Profile {
  // Profiles from before points existed start with credit for their recent pages.
  const visited = saved.visited ?? (saved.recent ?? []).map((r) => `${r.kind}:${r.id}`);
  // Cards used to be collected by favouriting: those cards (and any in a deck or loadout)
  // become the collection, so nobody loses a card.
  const collection =
    saved.collection ??
    [
      ...new Set([
        ...(saved.favourites ?? []).filter((f) => f.kind === 'species' || f.kind === 'extinction').map((f) => `${f.kind}:${f.id}`),
        ...(saved.deck ?? []),
        ...(saved.loadouts ?? []).flatMap((l) => l?.deck ?? []),
      ]),
    ].filter((k) => !!saved.cards?.[k]);
  // The two Late Devonian extinction cards became one card ("extinction:late-devonian").
  const merge = (k: string) => (k === 'extinction:kellwasser' || k === 'extinction:hangenberg' ? 'extinction:late-devonian' : k);
  const keys = (ks: string[] | undefined) => (ks ? [...new Set(ks.map(merge))] : ks);
  const cards: Record<string, number> = {};
  for (const [k, v] of Object.entries(saved.cards ?? {})) cards[merge(k)] = Math.max(cards[merge(k)] ?? 0, v);
  return {
    ...DEFAULT,
    ...saved,
    visited,
    cards,
    collection: keys(collection) ?? [],
    wishlist: keys(saved.wishlist) ?? [],
    deck: keys(saved.deck) ?? [],
    loadouts: (saved.loadouts ?? []).map((l) => (l ? { ...l, deck: keys(l.deck) ?? [] } : l)),
    settings: { ...DEFAULT.settings, ...saved.settings },
  };
}

// A save sent from another device (see lib/save-transfer.ts), checked to look like a profile and
// ready to use here, or null. A profile picture chosen from that device's photos can't come with
// it (the file stays there), so it is left out.
export function importedProfile(data: unknown): Profile | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const saved = data as Partial<Profile>;
  const list = (v: unknown) => v === undefined || Array.isArray(v);
  const record = (v: unknown) => v === undefined || (!!v && typeof v === 'object' && !Array.isArray(v));
  if (typeof saved.name !== 'string' || !list(saved.visited) || !list(saved.titles) || !list(saved.collection) || !list(saved.deck) || !record(saved.cards) || !record(saved.settings)) return null;
  const p = normalise(saved);
  return p.avatar?.kind === 'upload' ? { ...p, avatar: null } : p;
}

const samePage = (a: PageRef, b: PageRef) => a.kind === b.kind && a.id === b.id;

type ProfileContext = {
  profile: Profile;
  update: (changes: Partial<Omit<Profile, 'settings'>>) => void;
  updateSettings: (changes: Partial<Settings>) => void;
  isFavourite: (page: PageRef) => boolean;
  toggleFavourite: (page: PageRef) => void;
  // Records a page as opened: in the recent pages, and the first time, in the visited pages.
  addRecent: (page: PageRef) => void;
  clearRecent: () => void;
  // Records something seen that is not a page, e.g. "time:69" for a visit to 69 million years ago
  // on the timeline (for titles; it earns no points).
  markVisited: (key: string) => void;
  // Replaces the whole profile with one brought from another device (from importedProfile).
  replaceProfile: (p: Profile) => void;
  // Reduce motion is on if the user turned it on here or in their device's settings.
  reduceMotion: boolean;
  request: OpenRequest | null;
  setRequest: (r: OpenRequest | null) => void;
  // True once the saved profile has been read.
  loaded: boolean;
};

const Context = createContext<ProfileContext | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const loaded = useRef(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load the saved profile once; storage can be unavailable (e.g. private browsing), so fall back
  // to the defaults.
  useEffect(() => {
    storage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        setProfile(normalise(JSON.parse(raw) as Partial<Profile>));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setIsLoaded(true);
      });
  }, []);

  // Save every change after the first load.
  useEffect(() => {
    if (!loaded.current) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(profile)).catch(() => {});
  }, [profile]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setSystemReduceMotion)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReduceMotion);
    return () => sub.remove();
  }, []);

  const update = useCallback((changes: Partial<Omit<Profile, 'settings'>>) => setProfile((p) => ({ ...p, ...changes })), []);
  const updateSettings = useCallback(
    (changes: Partial<Settings>) => setProfile((p) => ({ ...p, settings: { ...p.settings, ...changes } })),
    [],
  );
  const isFavourite = useCallback((page: PageRef) => profile.favourites.some((f) => samePage(f, page)), [profile.favourites]);
  const toggleFavourite = useCallback(
    (page: PageRef) =>
      setProfile((p) => ({
        ...p,
        favourites: p.favourites.some((f) => samePage(f, page)) ? p.favourites.filter((f) => !samePage(f, page)) : [page, ...p.favourites],
      })),
    [],
  );
  const addRecent = useCallback(
    (page: PageRef) =>
      setProfile((p) => {
        const key = `${page.kind}:${page.id}`;
        // The first visit to a page earns its points.
        const visited = p.visited.includes(key) ? p.visited : [...p.visited, key];
        if (p.recent[0] && samePage(p.recent[0], page)) return visited === p.visited ? p : { ...p, visited };
        return { ...p, visited, recent: [page, ...p.recent.filter((r) => !samePage(r, page))].slice(0, RECENT_LIMIT) };
      }),
    [],
  );
  const clearRecent = useCallback(() => setProfile((p) => ({ ...p, recent: [] })), []);
  const markVisited = useCallback((key: string) => setProfile((p) => (p.visited.includes(key) ? p : { ...p, visited: [...p.visited, key] })), []);
  const replaceProfile = useCallback((p: Profile) => setProfile(p), []);

  const value = useMemo(
    () => ({
      profile,
      update,
      updateSettings,
      isFavourite,
      toggleFavourite,
      addRecent,
      clearRecent,
      markVisited,
      replaceProfile,
      reduceMotion: profile.settings.reduceMotion || systemReduceMotion,
      request,
      setRequest,
      loaded: isLoaded,
    }),
    [profile, update, updateSettings, isFavourite, toggleFavourite, addRecent, clearRecent, markVisited, replaceProfile, systemReduceMotion, request, isLoaded],
  );
  return <Context value={value}>{children}</Context>;
}

export function useProfile(): ProfileContext {
  const ctx = use(Context);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}

// How much to enlarge text, from the text size setting.
export function useTextScale(): number {
  return TEXT_SCALE[useProfile().profile.settings.textSize];
}

// A birth date as a Date, if it is set and valid.
export function birthDateOf(profile: Profile): Date | null {
  if (!profile.birthDate) return null;
  const d = new Date(`${profile.birthDate}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

// The birth date as a time on the timeline (in millions of years ago), if set.
export function birthMaOf(profile: Profile): number | undefined {
  const d = birthDateOf(profile);
  if (!d) return undefined;
  const start = new Date(d.getFullYear(), 0, 1).getTime();
  const fraction = (d.getTime() - start) / (365.25 * 24 * 3600 * 1000);
  return yearToMa(d.getFullYear() + fraction);
}

// A function that shows a piece of page text in the user's chosen units (metric or imperial).
export function useUnitText(): (text: string) => string {
  const units = useProfile().profile.settings.units;
  return useCallback((text: string) => (units === 'imperial' ? toImperial(text) : text), [units]);
}
