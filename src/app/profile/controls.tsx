import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useProfileStyles } from '@/components/profile-ui';
import { Choice, Toggle } from '@/components/settings-ui';
import {
  buttonName,
  type ClickAction,
  DEFAULT_CONTROLS,
  firstGamepad,
  HAS_COMPUTER_CONTROLS,
  keyName,
  keyOf,
  type Speed,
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
  const [listening, setListening] = useState<{ kind: 'key' | 'button'; action: TimelineAction } | null>(null);
  const pad = useGamepad();

  // Gives `action` the new key or button; an action that had it before takes this one's old one.
  const assign = <K extends 'keys' | 'buttons'>(kind: K, action: TimelineAction, value: (typeof c)[K][TimelineAction]) => {
    const map = { ...c[kind] } as Record<TimelineAction, typeof value>;
    const other = (Object.keys(map) as TimelineAction[]).find((a) => a !== action && map[a] === value);
    if (other) map[other] = map[action];
    map[action] = value;
    setControls({ [kind]: map });
    setListening(null);
  };

  // Waiting for a key.
  useEffect(() => {
    if (listening?.kind !== 'key' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') setListening(null);
      else if (!['shift', 'control', 'alt', 'meta'].includes(keyOf(e))) assign('keys', listening.action, keyOf(e));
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
      if (b >= 0) assign('buttons', listening.action, b);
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

  const bindingRow = (kind: 'key' | 'button', a: (typeof TIMELINE_ACTIONS)[number], i: number) => {
    const waiting = listening?.kind === kind && listening.action === a.id;
    const name = kind === 'key' ? keyName(c.keys[a.id]) : buttonName(c.buttons[a.id]);
    return (
      <View key={a.id}>
        {i > 0 && <View style={st.divider} />}
        <View style={st.row}>
          <View style={st.rowText}>
            <Text style={st.rowTitle}>{t(a.label)}</Text>
            <Text style={st.rowSub}>{t(a.detail)}</Text>
          </View>
          <Pressable
            onPress={() => setListening(waiting ? null : { kind, action: a.id })}
            accessibilityRole="button"
            accessibilityLabel={t('Change the {kind} for {action}, now {name}', { kind: kind === 'key' ? t('key') : t('button'), action: t(a.label), name: t(name) })}
            style={({ pressed }) => [st.chip, waiting && st.chipOn, pressed && st.pressed, { minWidth: 110, alignItems: 'center' }]}>
            <Text style={[st.chipText, waiting && st.chipTextOn]}>{waiting ? (kind === 'key' ? t('Press a key…') : t('Press a button…')) : t(name)}</Text>
          </Pressable>
          <Pressable
            onPress={() => (kind === 'key' ? assign('keys', a.id, '') : assign('buttons', a.id, -1))}
            accessibilityRole="button"
            accessibilityLabel={t('Clear the {kind} for {action}', { kind: kind === 'key' ? t('key') : t('button'), action: t(a.label) })}
            hitSlop={6}
            style={({ pressed }) => [pressed && st.pressed]}>
            <Text style={st.rowSub}>✕</Text>
          </Pressable>
        </View>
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
      <Text style={st.muted}>{t('Tap a key to change it, then press the new key (Esc to cancel). Keys do nothing while you’re typing in a search box.')}</Text>
      <View style={st.card}>{TIMELINE_ACTIONS.map((a, i) => bindingRow('key', a, i))}</View>

      <Text style={st.heading}>{t('Controller')}</Text>
      <Text style={st.muted}>
        {pad
          ? t('Connected: {name}', { name: pad })
          : t('No controller found. Plug one in or connect it, then press any button on it.')}
      </Text>
      <View style={st.card}>
        <Toggle label={t('Left stick moves through time')} detail={t('Push further to move faster.')} value={c.stick} onChange={(stick) => setControls({ stick })} />
        <View style={st.divider} />
        {TIMELINE_ACTIONS.map((a, i) => bindingRow('button', a, i))}
      </View>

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
