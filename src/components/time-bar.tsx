import { type ComponentRef, type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useFocusEffect } from 'expo-router';

import { textOn } from '@/data/periods';
import { CAUSE_COLORS, ExtinctionIcon } from '@/components/extinction-icon';
import { EVENT_LEAD_MA, EXTINCTIONS, type Extinction } from '@/lib/extinctions';
import { ALL_TIME, ancestors, type Level, stepLevel, stepUnits, type Unit, unitAt, UNITS_BY_LEVEL } from '@/lib/time';
import { useT } from '@/lib/i18n';
import { type ControlSettings, CROSS_SECONDS, firstGamepad, globeScreen, HAS_COMPUTER_CONTROLS, keyOf, stickAmount, type TimelineAction, useControls, WHEEL_SHARE } from '@/lib/controls';

const ALL_TIME_PX_PER_MY = 6;
const ROWS: { level: Level; height: number; fontSize: number }[] = [
  { level: 'era', height: 18, fontSize: 11 },
  { level: 'period', height: 26, fontSize: 12 },
  { level: 'series', height: 20, fontSize: 11 },
  { level: 'stage', height: 18, fontSize: 10 },
];
const ROW_GAP = 2;
const TRACK_HEIGHT = ROWS.reduce((h, r) => h + r.height + ROW_GAP, 0);

// Picks a tick spacing (1, 2 or 5 × a power of ten) so ticks sit about `targetPx` apart.
function tickStep(pxPerMy: number, targetPx = 90): number {
  const raw = targetPx / pxPerMy;
  const pow = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5, 10]) if (m * pow >= raw) return m * pow;
  return 10 * pow;
}

function tickLabel(ma: number): string {
  if (ma === 0) return 'Today';
  const trim = (n: number) => String(Number(n.toPrecision(6)));
  if (ma >= 1) return `${trim(ma)} Ma`;
  if (ma >= 0.001) return `${trim(ma * 1000)} ka`;
  return `${Math.round(ma * 1_000_000)} yr`;
}

// Lets the screen drive the timeline (e.g. from search).
export type TimeBarHandle = {
  zoomTo: (u: Unit) => void;
  jumpToExtinction: (e: Extinction) => void;
  // Moves to a time, zooming to the stage that contains it.
  goToTime: (t: number) => void;
  // Moves to the middle of a period, series or stage, zoomed in on it.
  goToSpan: (level: Level, startMa: number, endMa: number) => void;
};

type Props = {
  ref?: Ref<TimeBarHandle>;
  onChange: (timeMa: number) => void;
  // Called when a marker for an extinction with a site (e.g. Chicxulub) is tapped.
  onSite: (e: Extinction) => void;
  // Jump instead of animating when moving along the timeline.
  reduceMotion?: boolean;
  // The user's birth date (in Ma), marked on the strip when there is room.
  birthMa?: number;
};

// A horizontal strip of geological time, oldest on the left; whatever sits under the centre
// marker is the selected time. Tapping an era, period, series or stage zooms the strip to just
// that unit. The arrows step to the next or previous unit one level down, and the middle
// button zooms back out to all of time without moving the marker.
// On computers (lib/controls.ts, changeable in Settings › Controls): click the bar to move the
// marker there, double-click to zoom in, hold the mouse button and drag to pull the bar along, and
// use the mouse wheel, keyboard keys or a controller.
export function TimeBar({ ref, onChange, onSite, reduceMotion, birthMa }: Props) {
  const t = useT();
  const scroll = useRef<ScrollViewInstance>(null);
  const [viewWidth, setViewWidth] = useState(0);
  const [focus, setFocus] = useState<Unit>(ALL_TIME);
  const time = useRef(0);
  // The scroll offset we last moved to ourselves; scroll events there keep the exact time.
  const ownOffset = useRef<number | null>(null);
  // Until when our own animated scroll is running; its in-between scroll events are ignored.
  const animatingUntil = useRef(0);
  // Where to put the marker once the strip has re-laid out for a new zoom.
  const pending = useRef<number | null>(0);

  const pxPerMy = focus === ALL_TIME ? ALL_TIME_PX_PER_MY : viewWidth / (focus.startMa - focus.endMa);
  const trackWidth = (focus.startMa - focus.endMa) * pxPerMy;
  const x = useCallback((ma: number) => (focus.startMa - ma) * pxPerMy, [focus, pxPerMy]);

  const scrollToTime = useCallback(
    (t: number, animated: boolean) => {
      ownOffset.current = x(t);
      if (animated) animatingUntil.current = Date.now() + 1000;
      scroll.current?.scrollTo({ x: x(t), animated });
    },
    [x],
  );

  // After a zoom change, move to the pending time once the new layout is in place.
  useEffect(() => {
    if (pending.current === null || viewWidth === 0) return;
    const t = pending.current;
    const id = requestAnimationFrame(() => {
      scrollToTime(t, false);
      requestAnimationFrame(() => {
        pending.current = null;
        time.current = t;
        onChange(t);
      });
    });
    return () => cancelAnimationFrame(id);
  }, [focus, viewWidth, scrollToTime, onChange]);

  // When the strip's width changes (a page opening beside the globe, or the window resized), keep
  // the marker on the same time.
  const lastWidth = useRef(0);
  useEffect(() => {
    if (viewWidth === 0 || lastWidth.current === viewWidth) return;
    const first = lastWidth.current === 0;
    lastWidth.current = viewWidth;
    if (first || pending.current !== null) return;
    const id = requestAnimationFrame(() => scrollToTime(time.current, false));
    return () => cancelAnimationFrame(id);
  }, [viewWidth, scrollToTime]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (pending.current !== null) return; // ignore scroll events while re-zooming
      const offset = e.nativeEvent.contentOffset.x;
      // At coarse zoom a pixel can be ~170,000 years; don't let rounding move a time we set exactly.
      if (ownOffset.current !== null && Math.abs(offset - ownOffset.current) < 1.5) return;
      // Ignore the in-between positions of our own animated scroll.
      if (ownOffset.current !== null && Date.now() < animatingUntil.current) return;
      ownOffset.current = null;
      const t = Math.min(focus.startMa, Math.max(focus.endMa, focus.startMa - offset / pxPerMy));
      time.current = t;
      onChange(t);
    },
    [focus, pxPerMy, onChange],
  );

  // Show `t`, zooming to `nextFocus` first if that changes the view.
  const go = (t: number, nextFocus: Unit) => {
    if (nextFocus === focus) {
      time.current = t;
      scrollToTime(t, !reduceMotion);
      // Report the new time now: a short scroll may not send a scroll event we act on.
      onChange(t);
    } else {
      pending.current = t;
      setFocus(nextFocus);
    }
  };

  const zoomInto = (u: Unit) => {
    const inside = time.current <= u.startMa && time.current >= u.endMa;
    go(inside ? time.current : u.startMa - (u.startMa - u.endMa) * 0.001, u);
  };

  // Step to the next (+1) or previous (-1) unit one level below the current zoom.
  const step = (dir: 1 | -1) => {
    const level = stepLevel(focus);
    const units = stepUnits(level);
    const t = time.current;
    const current = unitAt(level, t) ?? (dir > 0 ? units[0] : units[units.length - 1]);
    const i = units.indexOf(current);
    const nearStart = current.startMa - t < (current.startMa - current.endMa) * 0.01;
    // Back goes to the start of the current unit first, then to the previous one.
    const target = dir > 0 ? units[i + 1] : nearStart ? units[i - 1] : current;
    if (!target) return;
    const tt = target.startMa - (target.startMa - target.endMa) * 0.001;
    // Keep the zoom at the same depth: move it to the unit around the target.
    let nextFocus = focus;
    if (focus !== ALL_TIME && (tt > focus.startMa || tt < focus.endMa)) {
      nextFocus = target.level === focus.level ? target : (target.parent ?? focus);
    }
    go(tt, nextFocus);
  };

  const resetZoom = () => go(time.current, ALL_TIME);
  // Zoom into the unit under the marker, one level down, or out one level.
  const zoomInOnce = () => {
    const child = focus.children.find((c) => time.current <= c.startMa && time.current >= c.endMa);
    if (child) go(time.current, child);
  };
  const zoomOutOnce = () => {
    if (focus !== ALL_TIME) go(time.current, focus.parent ?? ALL_TIME);
  };
  // Move the marker to a time straight away, staying at this zoom.
  const moveTo = (t: number) => {
    const tt = Math.min(focus.startMa, Math.max(focus.endMa, t));
    if (tt === time.current) return;
    time.current = tt;
    scrollToTime(tt, false);
    onChange(tt);
  };
  // Move the strip by `px` (positive: later in time).
  const moveBy = (px: number) => moveTo(time.current - px / pxPerMy);

  // Mouse, keyboard and controller (computers only).
  const { controls } = useControls();
  const wrap = useRef<ComponentRef<typeof View>>(null);
  // Until when the timeline's own buttons ignore presses (a mouse click or drag was handled here).
  const mouseHandled = useRef(0);
  const live = useRef<Live | null>(null);
  useEffect(() => {
    live.current = {
      controls,
      viewWidth,
      pxPerMy,
      focus,
      now: () => time.current,
      moveTo,
      moveBy,
      place: (tt: number) => go(Math.min(focus.startMa, Math.max(focus.endMa, tt)), focus),
      zoomAt: (level: Level, tt: number) => {
        const u = unitAt(level, tt);
        if (u) zoomInto(u);
      },
      act: (a: TimelineAction) => {
        if (a === 'previous') step(-1);
        else if (a === 'next') step(1);
        else if (a === 'zoomIn') zoomInOnce();
        else if (a === 'zoomOut') zoomOutOnce();
        else if (a === 'zoomAll') resetZoom();
      },
    };
  });
  useMouse(wrap, live, mouseHandled);
  useKeysAndController(live);
  const pressBlock = (u: Unit) => {
    if (!handledByMouse(mouseHandled)) zoomInto(u);
  };

  // Land just before the boundary, still in the period the extinction ended.
  const jumpToExtinction = (e: Extinction) => {
    const t = e.ma + EVENT_LEAD_MA;
    const inside = t <= focus.startMa && t >= focus.endMa;
    go(t, inside ? focus : (unitAt(focus.level, t) ?? ALL_TIME));
    if (e.site) onSite(e);
  };

  useImperativeHandle(ref, () => ({
    zoomTo: zoomInto,
    jumpToExtinction,
    goToTime: (t: number) => go(t, unitAt('stage', t) ?? ALL_TIME),
    goToSpan: (level: Level, startMa: number, endMa: number) => {
      const mid = (startMa + endMa) / 2;
      const u = UNITS_BY_LEVEL[level].find((x) => Math.abs(x.startMa - startMa) < 1e-6 && Math.abs(x.endMa - endMa) < 1e-6) ?? unitAt(level, mid);
      go(mid, u ?? ALL_TIME);
    },
  }));

  const visible = (u: Unit) => u.startMa > focus.endMa && u.endMa < focus.startMa;

  const step0 = tickStep(pxPerMy);
  const ticks: number[] = [];
  for (let t = Math.ceil(focus.endMa / step0) * step0; t <= focus.startMa + 1e-9; t += step0) ticks.push(Number(t.toPrecision(12)));
  const markers = EXTINCTIONS.filter((e) => e.ma <= focus.startMa && e.ma >= focus.endMa);
  const crumbs = ancestors(focus);
  // The birth marker shows only when it sits clear of the 'Today' label.
  const showBirth = birthMa !== undefined && birthMa <= focus.startMa && birthMa >= focus.endMa && x(0) - x(birthMa) > 44;

  return (
    <View onLayout={(e: LayoutChangeEvent) => setViewWidth(e.nativeEvent.layout.width)}>
      <View style={styles.controls}>
        <ArrowButton direction="left" label={t('Previous')} onPress={() => step(-1)} />
        <ArrowButton direction="reset" label={t('Zoom timeline out to all of time')} onPress={resetZoom} disabled={focus === ALL_TIME} />
        <View style={styles.crumbs}>
          <Text style={styles.crumbText} numberOfLines={1} ellipsizeMode="head">
            {crumbs.map((c, i) => (
              <Text key={c.key}>
                {i > 0 && <Text style={styles.crumbSep}> › </Text>}
                <Text
                  onPress={() => go(time.current, c)}
                  style={c === focus ? styles.crumbCurrent : styles.crumbLink}
                  accessibilityRole="button"
                  accessibilityLabel={t('Zoom timeline to {name}', { name: t(c.name) })}>
                  {t(c.name)}
                </Text>
              </Text>
            ))}
          </Text>
        </View>
        <ArrowButton direction="right" label={t('Next')} onPress={() => step(1)} />
      </View>

      <View ref={wrap} style={[styles.barWrap, HAS_COMPUTER_CONTROLS && controls.drag && ({ cursor: 'grab', userSelect: 'none' } as object)]}>
        {viewWidth > 0 && (
          <ScrollView
            ref={scroll}
            horizontal
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{ width: trackWidth + viewWidth, paddingHorizontal: viewWidth / 2 }}>
            <View style={{ width: trackWidth, height: TRACK_HEIGHT + 30 }}>
              {ROWS.map((row) => (
                <View key={row.level} style={{ height: row.height, marginBottom: ROW_GAP }}>
                  {UNITS_BY_LEVEL[row.level].filter(visible).map((u) => {
                    const left = x(Math.min(u.startMa, focus.startMa));
                    const w = x(Math.max(u.endMa, focus.endMa)) - left;
                    const name = t(u.name);
                    const fits = w > name.length * row.fontSize * 0.62 + 8;
                    return (
                      <Pressable
                        key={u.key}
                        onPress={() => pressBlock(u)}
                        accessibilityRole="button"
                        accessibilityLabel={t('Zoom timeline to the {name}', { name: t(u.name) })}
                        style={[styles.block, { left, width: Math.max(w, 0.5), backgroundColor: u.color }]}>
                        {fits && (
                          <Text style={[styles.blockText, { fontSize: row.fontSize, color: textOn(u.color) }]} numberOfLines={1}>
                            {row.level === 'era' ? name.toUpperCase() : name}
                          </Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}

              <View style={styles.tickRow}>
                {ticks.map((tick) => (
                  <Text key={tick} style={[styles.tick, { left: x(tick) - 35 }]}>
                    {tick === 0 ? t('Today') : tickLabel(tick)}
                  </Text>
                ))}
                {showBirth && (
                  <Pressable
                    onPress={() => !handledByMouse(mouseHandled) && go(birthMa!, focus)}
                    accessibilityRole="button"
                    accessibilityLabel={t('Jump to the year you were born')}
                    hitSlop={6}
                    style={[styles.eventMarker, { left: x(birthMa!) - 30 }]}>
                    <Text style={styles.birthText}>{t('★ You')}</Text>
                  </Pressable>
                )}
                {markers.map((e) => (
                  <Pressable
                    key={e.id}
                    onPress={() => !handledByMouse(mouseHandled) && jumpToExtinction(e)}
                    accessibilityRole="button"
                    accessibilityLabel={t('Jump to the {name}: {cause}', { name: t(e.name), cause: t(e.causeText) })}
                    hitSlop={6}
                    style={[styles.eventMarker, { left: x(e.ma) - 30 }]}>
                    <ExtinctionIcon cause={e.cause} />
                    <Text style={[styles.eventText, { color: CAUSE_COLORS[e.cause] }]}>{e.short}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        )}
        <View pointerEvents="none" style={[styles.marker, { left: viewWidth / 2 - 1, height: TRACK_HEIGHT }]} />
      </View>
    </View>
  );
}

// What the mouse, keyboard and controller handlers need from the timeline, kept up to date on
// every render (so the handlers can be set up once).
type Live = {
  controls: ControlSettings;
  viewWidth: number;
  pxPerMy: number;
  focus: Unit;
  // The time under the marker.
  now: () => number;
  moveTo: (t: number) => void;
  moveBy: (px: number) => void;
  act: (a: TimelineAction) => void;
  // Move the marker to a time (animated), staying at this zoom.
  place: (t: number) => void;
  // Zoom into the unit at a level and time.
  zoomAt: (level: Level, t: number) => void;
};
type LiveRef = { current: Live | null };

// True just after the mouse handler dealt with a click or drag, so the timeline's own buttons
// under the mouse ignore it.
const handledByMouse = (r: { current: number }) => Date.now() < r.current;

// Pixels the mouse must move with the button held before it counts as a drag, not a click.
const DRAG_START_PX = 4;

// The mouse on the timeline (computers): click, double-click, drag and wheel.
function useMouse(wrap: { current: unknown }, live: LiveRef, mouseHandled: { current: number }) {
  useEffect(() => {
    if (!HAS_COMPUTER_CONTROLS) return;
    // On the web, a View's ref is its page element.
    const el = wrap.current as unknown as HTMLElement | null;
    if (!el || typeof el.addEventListener !== 'function') return;

    // The time under the mouse, and which row of time units it's over (if any).
    const timeAt = (clientX: number) => {
      const l = live.current!;
      const rect = el.getBoundingClientRect();
      // Right of the marker is later (fewer millions of years ago).
      return l.now() - (clientX - (rect.left + rect.width / 2)) / l.pxPerMy;
    };
    const rowAt = (clientY: number): Level | null => {
      let y = clientY - el.getBoundingClientRect().top;
      for (const row of ROWS) {
        if (y < row.height + ROW_GAP) return row.level;
        y -= row.height + ROW_GAP;
      }
      return null;
    };
    const run = (action: 'place' | 'zoom' | 'none', e: MouseEvent) => {
      const l = live.current;
      const row = rowAt(e.clientY);
      if (!l || action === 'none' || !row) return;
      const t = timeAt(e.clientX);
      if (action === 'place') l.place(t);
      else l.zoomAt(row, t);
    };

    let press: { x: number; startOffset: number; dragging: boolean } | null = null;
    const onDown = (e: PointerEvent) => {
      const l = live.current;
      if (!l || e.pointerType !== 'mouse' || e.button !== 0) return;
      press = { x: e.clientX, startOffset: 0, dragging: false };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp, true);
    };
    const onMove = (e: PointerEvent) => {
      const l = live.current;
      if (!l || !press) return;
      const dx = e.clientX - press.x;
      if (!press.dragging) {
        if (!l.controls.drag || Math.abs(dx) < DRAG_START_PX) return;
        press.dragging = true;
        press.x = e.clientX;
        el.style.cursor = 'grabbing';
        return;
      }
      // Grab and pull: the bar follows the mouse (drag left to go later), unless turned round.
      const moved = e.clientX - press.x;
      press.x = e.clientX;
      l.moveBy(l.controls.invertDrag ? moved : -moved);
      e.preventDefault();
    };
    const onUp = (e: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      const l = live.current;
      const p = press;
      press = null;
      el.style.cursor = l?.controls.drag ? 'grab' : '';
      if (!l || !p) return;
      if (p.dragging) {
        // A drag isn't a click: the units and markers under the mouse ignore it.
        mouseHandled.current = Date.now() + 300;
        return;
      }
      // A click on the rows of time units is handled here; the markers below keep their own.
      if (rowAt(e.clientY) && l.controls.click !== 'zoom') {
        mouseHandled.current = Date.now() + 300;
        run(l.controls.click, e);
      }
    };
    const onDouble = (e: MouseEvent) => {
      const l = live.current;
      if (!l || !rowAt(e.clientY)) return;
      // The first click of the two zoomed already if clicking zooms.
      if (l.controls.click === 'zoom' && l.controls.doubleClick === 'zoom') return;
      mouseHandled.current = Date.now() + 300;
      run(l.controls.doubleClick, e);
    };
    let lastZoom = 0;
    const onWheel = (e: WheelEvent) => {
      const l = live.current;
      if (!l || l.controls.wheel === 'none') return;
      e.preventDefault();
      // Wheel notches are about 100 pixels; lines and pages are converted to match.
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 * 3 : 1;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = (sideways ? e.deltaX : e.deltaY) * unit * (l.controls.invertWheel ? -1 : 1);
      if (l.controls.wheel === 'move' || sideways) {
        // Down (or right) moves later.
        l.moveBy((delta / 100) * WHEEL_SHARE[l.controls.speed] * l.viewWidth);
      } else if (Date.now() - lastZoom > 250 && Math.abs(delta) >= 4) {
        lastZoom = Date.now();
        l.act(delta < 0 ? 'zoomIn' : 'zoomOut');
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('dblclick', onDouble);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('dblclick', onDouble);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
    };
  }, [wrap, live, mouseHandled]);
}

// True when typing in a text box (keys then type, not move the timeline).
const typing = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
};

// Keyboard keys and a controller (computers), while the screen with the timeline is showing. The
// left stick and the select and back buttons work the cursor (components/controller-cursor.tsx).
function useKeysAndController(live: LiveRef) {
  useFocusEffect(
    useCallback(() => {
      if (!HAS_COMPUTER_CONTROLS || typeof window === 'undefined') return;
      // Keys held down for moving through time.
      const held = new Set<'earlier' | 'later'>();
      const actionFor = (key: string) => {
        const keys = live.current?.controls.keys;
        return keys ? (Object.keys(keys) as TimelineAction[]).find((a) => keys[a] === key) : undefined;
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
        const a = actionFor(keyOf(e));
        if (!a) return;
        e.preventDefault();
        if (a === 'earlier' || a === 'later') held.add(a);
        else if (!e.repeat) live.current?.act(a);
      };
      const onKeyUp = (e: KeyboardEvent) => {
        const a = actionFor(keyOf(e));
        if (a === 'earlier' || a === 'later') held.delete(a);
      };
      // Letting go of everything when the window loses focus, so nothing keeps moving.
      const onBlur = () => held.clear();

      // One loop moves the timeline while keys, buttons or the stick are held, and watches for
      // controller button presses.
      let wasPressed: boolean[] = [];
      let lastStickZoom = 0;
      globeScreen.showing = true;
      let last = 0;
      let frame = 0;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const l = live.current;
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        if (!l) return;
        // -1 (earlier) to 1 (later).
        let v = (held.has('later') ? 1 : 0) - (held.has('earlier') ? 1 : 0);
        const pad = firstGamepad();
        if (pad) {
          const b = l.controls.buttons;
          const pressed = pad.buttons.map((x) => x.pressed);
          if (pressed[b.later]) v += 1;
          if (pressed[b.earlier]) v -= 1;
          for (const a of ['previous', 'next', 'zoomIn', 'zoomOut', 'zoomAll'] as const) {
            if (b[a] >= 0 && pressed[b[a]] && !wasPressed[b[a]]) l.act(a);
          }
          wasPressed = pressed;
          // Right stick: sideways moves through time; up zooms in, down zooms out.
          if (l.controls.stickTime) v += stickAmount(pad.axes[2] ?? 0);
          const up = -stickAmount(pad.axes[3] ?? 0);
          if (up && l.controls.stickZoom === 'globe' && dt) globeScreen.zoom?.(Math.exp(up * dt * 2.5));
          if (l.controls.stickZoom === 'timeline') {
            // The timeline zooms a level at a time: one step per push, repeating while held.
            if (Math.abs(up) > 0.4 && now - lastStickZoom > 450) {
              lastStickZoom = now;
              l.act(up > 0 ? 'zoomIn' : 'zoomOut');
            } else if (Math.abs(up) <= 0.1) lastStickZoom = 0;
          }
        }
        v = Math.max(-1, Math.min(1, v));
        if (v && dt) l.moveBy((v * l.viewWidth * dt) / CROSS_SECONDS[l.controls.speed]);
      };
      frame = requestAnimationFrame(tick);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', onBlur);
      return () => {
        cancelAnimationFrame(frame);
        globeScreen.showing = false;
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
      };
    }, [live]),
  );
}

function ArrowButton({
  direction,
  label,
  onPress,
  disabled,
}: {
  direction: 'left' | 'right' | 'reset';
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  // Simple strokes drawn in a 24×24 box: chevrons, or a double-headed arrow pointing down.
  const d =
    direction === 'left'
      ? 'M15 5 L8 12 L15 19'
      : direction === 'right'
        ? 'M9 5 L16 12 L9 19'
        : 'M12 3 L12 21 M7 9 L12 14 L17 9 M7 15 L12 20 L17 15';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={({ pressed }) => [styles.arrow, pressed && styles.arrowPressed, disabled && styles.arrowDisabled]}>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d={d} stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 6,
  },
  arrow: {
    width: 36,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  arrowPressed: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  arrowDisabled: {
    opacity: 0.35,
  },
  crumbs: {
    flex: 1,
    alignItems: 'center',
  },
  crumbText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  crumbSep: {
    color: 'rgba(255,255,255,0.35)',
  },
  crumbLink: {
    color: '#9CC8FF',
  },
  crumbCurrent: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  barWrap: {
    height: TRACK_HEIGHT + 32,
  },
  block: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(0,0,0,0.35)',
    overflow: 'hidden',
  },
  blockText: {
    fontWeight: '700',
    paddingHorizontal: 2,
  },
  tickRow: {
    height: 30,
  },
  tick: {
    position: 'absolute',
    width: 70,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  eventMarker: {
    position: 'absolute',
    top: 14,
    width: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  eventText: {
    fontSize: 11,
    fontWeight: '700',
  },
  birthText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFD54F',
  },
  marker: {
    position: 'absolute',
    top: 0,
    width: 2,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
});
