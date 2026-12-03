// Where the app keeps its saves (the profile and the user's photos). On phones and the web that's
// the app's own storage (AsyncStorage). The desktop version (desktop/) keeps them as files in the
// computer's user data folder instead, through a small bridge its preload script provides: that
// has no size limit, unlike a browser's storage.

import AsyncStorage from '@react-native-async-storage/async-storage';

type DesktopBridge = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  // Checks GitHub for a newer version of the desktop program and tells the user what it found.
  checkForUpdates?: () => Promise<void>;
  // Zooms the whole desktop app.
  setZoom?: (factor: number) => void;
};

const bridge: DesktopBridge | undefined = typeof window !== 'undefined' ? (window as unknown as { almanacDesktop?: DesktopBridge }).almanacDesktop : undefined;

// True in the desktop version.
export const isDesktop = !!bridge;
// The desktop version's own update check (Settings › Updates), if this version has one.
export const checkForDesktopUpdates = bridge?.checkForUpdates;
// The desktop version's zoom (Settings › Screen), if this version has one.
export const setDesktopZoom = bridge?.setZoom;

export const storage = {
  getItem: (key: string): Promise<string | null> => (bridge ? bridge.getItem(key) : AsyncStorage.getItem(key)),
  setItem: (key: string, value: string): Promise<void> => (bridge ? bridge.setItem(key, value) : AsyncStorage.setItem(key, value)),
};
