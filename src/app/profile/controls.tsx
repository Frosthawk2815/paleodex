import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { Choice, Toggle } from '@/components/settings-ui';
import {
  type ButtonAction,
  buttonName,
  type ClickAction,
  CONTROLLER_ACTIONS,
  DEFAULT_CONTROLS,
  firstGamepad,
  HAS_COMPUTER_CONTROLS,
  keyName,
  keyOf,
  type Speed,
  type StickZoom,
  TIMELINE_ACTIONS,
  type TimelineAction,
  useControls,
  type WheelAction,
} from '@/lib/controls';
import { useT } from '@/lib/i18n';

// Settings › Controls: how the mouse, keyboard and a controller move the timeline on a computer.
export default function ControlsScreen() {
  const st = useProfileStyles();
  const t = useT();
  const { controls: c, setControls } = useControls();
  // The action waiting for a new key or button, if any.
  const [listening, setListening] = useState<{ kind: 'key'; action: TimelineAction } | { kind: 'button'; action: ButtonAction } | null>(null);
  const pad = useGamepad();

  // Gives an action a custom key; an action that had that key before takes this one's old one.
  const assignKey = (action: TimelineAction, key: string) => {
    const keys = { ...c.keys };
    const other = (Object.keys(keys) as TimelineAction[]).find((a) => a !== action && keys[a] === key);
    if (other) keys[other] = keys[action];
    keys[action] = key;
    setControls({ keys });
    setListening(null);
  };
  const assignButton = (action: ButtonAction, button: number) => {
    const buttons = { ...c.buttons };
    const other = (Object.keys(buttons) as ButtonAction[]).find((a) => a !== action && buttons[a] === button);
    if (other) buttons[other] = buttons[action];
    buttons[action] = button;
    setControls({ buttons });
    setListening(null);
  };

  // Waiting for a key.
  useEffect(() => {
    if (listening?.kind !== 'key' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') setListening(null);
      else if (!['shift', 'control', 'alt', 'meta'].includes(keyOf(e))) assignKey(listening.action, keyOf(e));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  // Waiting for a controller button: the first one newly pressed.
  useEffect(() => {
    if (listening?.kind !== 'button') return;
    let before = firstGamepad()?.buttons.map((b) => b.pressed) ?? [];
    let frame = requestAnimationFrame(function poll() {
      const now = firstGamepad()?.buttons.map((b) => b.pressed) ?? [];
      const b = now.findIndex((p, i) => p && !before[i]);
      before = now;
      if (b >= 0) assignButton(listening.action, b);
      else frame = requestAnimationFrame(poll);
    });
    return () => cancelAnimationFrame(frame);
  });

  if (!HAS_COMPUTER_CONTROLS) {
    return (
      <ScrollView style={st.screen} contentContainerStyle={st.content}>
        <Text style={st.muted}>{t('These controls are for the computer version. On a phone or tablet, slide the timeline with your finger, or tap a time unit to zoom in.')}</Text>
      </ScrollView>
    );
  }

  const clickOptions: { value: ClickAction; label: string }[] = [
    { value: 'place', label: t('Move the marker there') },
    { value: 'zoom', label: t('Zoom in') },
    { value: 'none', label: t('Nothing') },
  ];

  // A table of bindings: each function, what does it now, and a custom key or button. Tap the
  // Custom cell, then press the new key or button: from then on it does that function.
  const table = (kind: 'key' | 'button') => {
    const actions = kind === 'key' ? TIMELINE_ACTIONS : CONTROLLER_ACTIONS;
    return (
      <View style={st.card} accessibilityRole="list">
        <View style={[st.row, { minHeight: 0, paddingVertical: 8 }]}>
          <Text style={[st.rowSub, styles.fn, { fontWeight: '700' }]}>{t('Function')}</Text>
          <Text style={[st.rowSub, styles.cell, { fontWeight: '700' }]}>{t('Current')}</Text>
          <Text style={[st.rowSub, styles.cell, { fontWeight: '700' }]}>{t('Custom')}</Text>
        </View>
        {actions.map((a) => {
          const now = kind === 'key' ? c.keys[a.id as TimelineAction] : c.buttons[a.id];
          const fallback = kind === 'key' ? DEFAULT_CONTROLS.keys[a.id as TimelineAction] : DEFAULT_CONTROLS.buttons[a.id];
          const name = (v: string | number) => t(kind === 'key' ? keyName(v as string) : buttonName(v as number));
          const custom = now !== fallback;
          const waiting = listening?.kind === kind && listening.action === a.id;
          const setDefault = () => (kind === 'key' ? assignKey(a.id as TimelineAction, fallback as string) : assignButton(a.id, fallback as number));
          return (
            <View key={a.id}>
              <View style={st.divider} />
              <View style={st.row}>
                <View style={[st.rowText, styles.fn]}>
                  <Text style={st.rowTitle}>{t(a.label)}</Text>
                  <Text style={st.rowSub}>{t(a.detail)}</Text>
                </View>
                <Text style={[st.text, styles.cell]}>{name(now)}</Text>
                <View style={[styles.cell, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                  <Pressable
                    onPress={() => setListening(waiting ? null : kind === 'key' ? { kind, action: a.id as TimelineAction } : { kind, action: a.id })}
                    accessibilityRole="button"
                    accessibilityLabel={t('Set a custom {kind} for {action}', { kind: kind === 'key' ? t('key') : t('button'), action: t(a.label) })}
                    style={({ pressed }) => [st.chip, (waiting || custom) && st.chipOn, pressed && st.pressed, { flex: 1, alignItems: 'center', paddingHorizontal: 8 }]}>
                    <Text style={[st.chipText, (waiting || custom) && st.chipTextOn]} numberOfLines={1}>
                      {waiting ? (kind === 'key' ? t('Press a key…') : t('Press a button…')) : custom ? name(now) : t('Set')}
                    </Text>
                  </Pressable>
                  {custom && !waiting && (
                    <Pressable
                      onPress={setDefault}
                      accessibilityRole="button"
                      accessibilityLabel={t('Go back to the usual {kind} for {action}', { kind: kind === 'key' ? t('key') : t('button'), action: t(a.label) })}
                      hitSlop={8}
                      style={({ pressed }) => [pressed && st.pressed]}>
                      <Text style={st.rowSub}>✕</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <ScrollView style={st.screen} contentContainerStyle={st.content}>
      <Text style={st.muted}>{t('How your mouse, keyboard and a controller move the timeline on the globe screen.')}</Text>

      <Text style={st.heading}>{t('Mouse')}</Text>
      <View style={[st.card, { padding: 14, gap: 10 }]}>
        <Text style={st.rowTitle}>{t('Click on the timeline')}</Text>
        <Choice<ClickAction> options={clickOptions} value={c.click} onChange={(click) => setControls({ click })} />
        <Text style={st.rowTitle}>{t('Double-click on the timeline')}</Text>
        <Choice<ClickAction> options={clickOptions} value={c.doubleClick} onChange={(doubleClick) => setControls({ doubleClick })} />
        <Text style={st.rowTitle}>{t('Mouse wheel over the timeline')}</Text>
        <Choice<WheelAction>
          options={[
            { value: 'move', label: t('Move through time') },
            { value: 'zoom', label: t('Zoom in and out') },
            { value: 'none', label: t('Nothing') },
          ]}
          value={c.wheel}
          onChange={(wheel) => setControls({ wheel })}
        />
      </View>
      <View style={st.card}>
        <Toggle label={t('Drag to pull the timeline')} detail={t('Hold the mouse button down on the timeline and move the mouse to pull it along.')} value={c.drag} onChange={(drag) => setControls({ drag })} />
        <View style={st.divider} />
        <Toggle label={t('Reverse dragging')} detail={t('Drag right to move later in time, instead of pulling the timeline along.')} value={c.invertDrag} onChange={(invertDrag) => setControls({ invertDrag })} />
        <View style={st.divider} />
        <Toggle label={t('Reverse the wheel')} detail={t('Turn the wheel the other way to move later, or to zoom in.')} value={c.invertWheel} onChange={(invertWheel) => setControls({ invertWheel })} />
      </View>

      <Text style={st.heading}>{t('Speed')}</Text>
      <View style={[st.card, { padding: 14, gap: 10 }]}>
        <Text style={st.rowSub}>{t('How fast held keys, controller buttons, the stick and the mouse wheel move through time.')}</Text>
        <Choice<Speed>
          options={[
            { value: 'slow', label: t('Slow') },
            { value: 'normal', label: t('Normal') },
            { value: 'fast', label: t('Fast') },
          ]}
          value={c.speed}
          onChange={(speed) => setControls({ speed })}
        />
      </View>

      <Text style={st.heading}>{t('Keyboard')}</Text>
      <Text style={st.muted}>{t('To change a key, tap its Custom box and press the key you want (Esc to cancel). ✕ goes back to the usual key. Keys do nothing while you’re typing in a search box.')}</Text>
      {table('key')}

      <Text style={st.heading}>{t('Controller')}</Text>
      <Text style={st.muted}>
        {pad ? t('Connected: {name}', { name: pad }) : t('No controller found. Plug one in or connect it, then press any button on it.')}
      </Text>
      <View style={st.card}>
        <Toggle label={t('Left stick moves a cursor')} detail={t('Move it over anything and press Select to click it, as with a mouse. Hold Select to drag.')} value={c.cursor} onChange={(cursor) => setControls({ cursor })} />
        <View style={st.divider} />
        <Toggle label={t('Right stick sideways moves through time')} detail={t('On the globe screen. Push further to move faster.')} value={c.stickTime} onChange={(stickTime) => setControls({ stickTime })} />
        <View style={[st.row, { flexDirection: 'column', alignItems: 'stretch', gap: 8 }]}>
          <Text style={st.rowTitle}>{t('Right stick up and down on the globe screen')}</Text>
          <Choice<StickZoom>
            options={[
              { value: 'globe', label: t('Zoom the globe') },
              { value: 'timeline', label: t('Zoom the timeline') },
              { value: 'none', label: t('Nothing') },
            ]}
            value={c.stickZoom}
            onChange={(stickZoom) => setControls({ stickZoom })}
          />
          <Text style={st.rowSub}>{t('On other screens it scrolls the page.')}</Text>
        </View>
      </View>
      <Text style={st.muted}>{t('To change a button, tap its Custom box and press the button you want on the controller.')}</Text>
      {table('button')}

      <Pressable
        onPress={() => {
          setListening(null);
          setControls(DEFAULT_CONTROLS);
        }}
        accessibilityRole="button"
        style={({ pressed }) => [st.button, pressed && st.pressed, { marginTop: 8 }]}>
        <Text style={st.buttonText}>{t('Reset all controls')}</Text>
      </Pressable>
    </ScrollView>
  );
}

// The connected controller's name, kept up to date (null when there is none).
function useGamepad(): string | null {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    if (!HAS_COMPUTER_CONTROLS || typeof window === 'undefined') return;
    const update = () => setName(firstGamepad()?.id.replace(/\s*\(.*\)\s*$/, '') || null);
    update();
    // Browsers only report a controller once a button is pressed: check now and then too.
    const id = setInterval(update, 1000);
    window.addEventListener('gamepadconnected', update);
    window.addEventListener('gamepaddisconnected', update);
    return () => {
      clearInterval(id);
      window.removeEventListener('gamepadconnected', update);
      window.removeEventListener('gamepaddisconnected', update);
    };
  }, []);
  return name;
}

const styles = StyleSheet.create({
  // The Function column takes the room left by the Current and Custom columns.
  fn: { flex: 1 },
  cell: { width: 130 },
});
