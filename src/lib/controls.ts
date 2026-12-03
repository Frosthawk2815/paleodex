// Timeline controls for computers (the desktop version and the browser): what a mouse click,
// double-click, drag and wheel do on the timeline, and which keyboard keys and controller buttons
// move it. All changeable in Settings › Controls; saved with the profile's settings.

import { Platform } from 'react-native';

import { useProfile } from '@/lib/profile';

// What the timeline can be told to do.
export type TimelineAction =
  // Move steadily through time while held.
  | 'earlier'
  | 'later'
  // Jump to the previous or next unit (as the arrow buttons do).
  | 'previous'
  | 'next'
  // Zoom in to the unit under the marker, one level down; zoom out one level; zoom out to all of time.
  | 'zoomIn'
  | 'zoomOut'
  | 'zoomAll';

export const TIMELINE_ACTIONS: { id: TimelineAction; label: string; detail: string }[] = [
  { id: 'earlier', label: 'Move earlier', detail: 'Slides back in time while held' },
  { id: 'later', label: 'Move later', detail: 'Slides forward in time while held' },
  { id: 'previous', label: 'Previous unit', detail: 'Jumps to the previous period, series or stage' },
  { id: 'next', label: 'Next unit', detail: 'Jumps to the next period, series or stage' },
  { id: 'zoomIn', label: 'Zoom in', detail: 'Zooms into the time unit under the marker' },
  { id: 'zoomOut', label: 'Zoom out', detail: 'Zooms out one level' },
  { id: 'zoomAll', label: 'Zoom out to all of time', detail: 'Shows the whole timeline' },
];

export type ClickAction = 'place' | 'zoom' | 'none';
export type WheelAction = 'move' | 'zoom' | 'none';
export type Speed = 'slow' | 'normal' | 'fast';

export type ControlSettings = {
  click: ClickAction;
  doubleClick: ClickAction;
  // Hold the mouse button and pull the bar along.
  drag: boolean;
  // Pull the other way: drag right to move later.
  invertDrag: boolean;
  wheel: WheelAction;
  invertWheel: boolean;
  // How fast held keys, buttons and the wheel move through time.
  speed: Speed;
  // Keyboard keys (KeyboardEvent.key, letters in lower case) for each action; '' for none.
  keys: Record<TimelineAction, string>;
  // Controller buttons (standard gamepad button numbers) for each action; -1 for none.
  buttons: Record<TimelineAction, number>;
  // The left stick moves through time.
  stick: boolean;
};

export const DEFAULT_CONTROLS: ControlSettings = {
  click: 'place',
  doubleClick: 'zoom',
  drag: true,
  invertDrag: false,
  wheel: 'move',
  invertWheel: false,
  speed: 'normal',
  keys: { earlier: 'arrowleft', later: 'arrowright', previous: 'q', next: 'e', zoomIn: 'w', zoomOut: 's', zoomAll: 'r' },
  buttons: { earlier: 14, later: 15, previous: 4, next: 5, zoomIn: 0, zoomOut: 1, zoomAll: 3 },
  stick: true,
};

// Saved settings over the defaults, so settings saved before a new option keep working.
export const controlsOf = (saved: Partial<ControlSettings> | undefined): ControlSettings => ({
  ...DEFAULT_CONTROLS,
  ...saved,
  keys: { ...DEFAULT_CONTROLS.keys, ...saved?.keys },
  buttons: { ...DEFAULT_CONTROLS.buttons, ...saved?.buttons },
});

export function useControls() {
  const { profile, updateSettings } = useProfile();
  const controls = controlsOf(profile.settings.controls);
  const setControls = (changes: Partial<ControlSettings>) => updateSettings({ controls: { ...controls, ...changes } });
  return { controls, setControls };
}

// Mouse, keyboard and controller controls are for computers.
export const HAS_COMPUTER_CONTROLS = Platform.OS === 'web';

// Seconds to cross the visible timeline with a held key, button or the stick pushed all the way.
export const CROSS_SECONDS: Record<Speed, number> = { slow: 6, normal: 3, fast: 1.5 };
// Share of the visible timeline one wheel notch moves.
export const WHEEL_SHARE: Record<Speed, number> = { slow: 0.03, normal: 0.06, fast: 0.12 };

// A key's name as shown in Settings.
export function keyName(key: string): string {
  if (!key) return 'None';
  const names: Record<string, string> = {
    arrowleft: '←',
    arrowright: '→',
    arrowup: '↑',
    arrowdown: '↓',
    ' ': 'Space',
    escape: 'Esc',
    pageup: 'Page Up',
    pagedown: 'Page Down',
    backspace: 'Backspace',
    enter: 'Enter',
    tab: 'Tab',
    home: 'Home',
    end: 'End',
    delete: 'Delete',
    insert: 'Insert',
  };
  return names[key] ?? (key.length === 1 ? key.toUpperCase() : key[0]!.toUpperCase() + key.slice(1));
}

// The key a keyboard event is for, as saved (letters in lower case).
export const keyOf = (e: KeyboardEvent) => e.key.toLowerCase();

// Standard controller button names (Xbox layout; PlayStation in brackets).
const BUTTONS = ['A (✕)', 'B (○)', 'X (□)', 'Y (△)', 'LB (L1)', 'RB (R1)', 'LT (L2)', 'RT (R2)', 'View (Share)', 'Menu (Options)', 'Left stick press', 'Right stick press', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home'];
export const buttonName = (b: number) => (b < 0 ? 'None' : (BUTTONS[b] ?? `Button ${b + 1}`));

// The first connected controller, if any.
export function firstGamepad(): Gamepad | null {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  for (const g of navigator.getGamepads()) if (g && g.connected) return g;
  return null;
}
