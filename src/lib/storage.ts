// Where the app keeps its saves (the profile and the user's photos). On phones and the web that's
// the app's own storage (AsyncStorage). The desktop version (desktop/) keeps them as files in the
// computer's user data folder instead, through a small bridge its preload script provides: that
// has no size limit, unlike a browser's storage.

import AsyncStorage from '@react-native-async-storage/async-storage';

type DesktopBridge = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

const bridge: DesktopBridge | undefined = typeof window !== 'undefined' ? (window as unknown as { almanacDesktop?: DesktopBridge }).almanacDesktop : undefined;

// True in the desktop version.
export const isDesktop = !!bridge;

export const storage = {
  getItem: (key: string): Promise<string | null> => (bridge ? bridge.getItem(key) : AsyncStorage.getItem(key)),
  setItem: (key: string, value: string): Promise<void> => (bridge ? bridge.setItem(key, value) : AsyncStorage.setItem(key, value)),
};
