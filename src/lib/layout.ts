// How screens use a wide window (Settings › Screen): 'auto' puts things side by side on a wide
// screen (a computer, or a tablet on its side) and in one column on a phone; 'single' always uses
// one column, as on a phone; 'wide' always goes side by side when there's room.

import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';

import { useProfile } from '@/lib/profile';
import { setDesktopZoom } from '@/lib/storage';

export type LayoutSetting = 'auto' | 'single' | 'wide';

// Narrowest window that can go side by side when asked to, and narrowest that does so by itself.
export const SIDE_BY_SIDE_MIN = 700;
const AUTO_MIN = 900;

export function useSideBySide(): boolean {
  const { width, height } = useWindowDimensions();
  const { profile } = useProfile();
  const layout = profile.settings.layout ?? 'auto';
  if (layout === 'single') return false;
  if (layout === 'wide') return width >= SIDE_BY_SIDE_MIN;
  return width >= AUTO_MIN && width >= height * 1.15;
}

// Zoom levels the desktop version offers (the whole app, as a browser's zoom does).
export const ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];

// Keeps the desktop version's zoom in step with the setting (in the root layout).
export function DesktopZoom() {
  const { profile, loaded } = useProfile();
  const zoom = profile.settings.zoom ?? 1;
  useEffect(() => {
    if (loaded) setDesktopZoom?.(zoom);
  }, [zoom, loaded]);
  return null;
}
