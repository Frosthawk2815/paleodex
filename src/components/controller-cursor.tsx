// A cursor for playing with a controller on a computer (the desktop version and the browser): the
// left stick moves it, the select button (A, or ✕ on PlayStation) clicks where it is, like the left
// mouse button (hold it to drag), and the back button (B, or ○) goes back a screen. The right stick
// scrolls the page under the cursor; on the globe screen it moves through time and zooms instead
// (components/time-bar.tsx). Buttons and speeds are in Settings › Controls.

import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { CURSOR_SPEED, firstGamepad, globeScreen, HAS_COMPUTER_CONTROLS, stickAmount, useControls } from '@/lib/controls';

// Hidden after this long without the left stick or the select button being used.
const HIDE_AFTER_MS = 6000;
// Pixels a second the right stick scrolls a page, pushed all the way.
const SCROLL_SPEED = 1400;

export function ControllerCursor() {
  const { controls } = useControls();
  const latest = useRef(controls);
  useEffect(() => {
    latest.current = controls;
  });

  useEffect(() => {
    if (!HAS_COMPUTER_CONTROLS || typeof document === 'undefined') return;
    // The cursor: an arrow drawn on top of everything, which never gets in the way of clicks.
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2 L3 21 L8.5 16 L12 24 L15.5 22.5 L12 15 L19.5 15 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(el.style, { position: 'fixed', left: '0', top: '0', zIndex: '2147483647', pointerEvents: 'none', display: 'none', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' });
    document.body.appendChild(el);

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let shown = false;
    let lastUsed = 0;
    let wasPressed: boolean[] = [];
    let holding = false;
    let last = 0;
    let frame = 0;

    const place = () => {
      el.style.transform = `translate(${x - 3}px, ${y - 2}px)`;
    };
    const show = (now: number) => {
      lastUsed = now;
      if (!shown) {
        shown = true;
        el.style.display = 'block';
      }
    };
    // Mouse events at the cursor, as a real mouse would send them.
    const send = (type: string, target?: Element | null) => {
      const at = target ?? document.elementFromPoint(x, y);
      if (!at) return null;
      const init = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: type.endsWith('up') || type === 'click' ? 0 : 1, view: window };
      if (type.startsWith('pointer')) at.dispatchEvent(new PointerEvent(type, { ...init, pointerId: 99, pointerType: 'mouse', isPrimary: true }));
      else at.dispatchEvent(new MouseEvent(type, init));
      return at;
    };
    let pressedOn: Element | null = null;
    const press = () => {
      pressedOn = send('pointerdown');
      send('mousedown', pressedOn);
      // Text boxes take the keyboard, as when clicked.
      const box = pressedOn?.closest('input, textarea') as HTMLElement | null;
      box?.focus();
    };
    const release = () => {
      const over = document.elementFromPoint(x, y);
      send('pointerup', over);
      send('mouseup', over);
      // A click, if it was let go over what it was pressed on (as with a mouse).
      if (over && pressedOn && (over === pressedOn || pressedOn.contains(over) || over.contains(pressedOn))) send('click', over);
      pressedOn = null;
    };
    // The nearest part of the page under the cursor that scrolls up and down.
    const scrollerAt = () => {
      for (let n = document.elementFromPoint(x, y) as HTMLElement | null; n; n = n.parentElement) {
        const o = getComputedStyle(n).overflowY;
        if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
      }
      return document.scrollingElement as HTMLElement | null;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const pad = firstGamepad();
      const c = latest.current;
      if (!pad || !c.cursor) {
        if (shown) {
          shown = false;
          el.style.display = 'none';
        }
        if (holding) {
          holding = false;
          release();
        }
        return;
      }
      const pressed = pad.buttons.map((b) => b.pressed);
      const down = (b: number) => b >= 0 && !!pressed[b] && !wasPressed[b];

      // Left stick: move the cursor.
      const dx = stickAmount(pad.axes[0] ?? 0);
      const dy = stickAmount(pad.axes[1] ?? 0);
      if ((dx || dy) && dt) {
        x = Math.max(0, Math.min(window.innerWidth - 1, x + dx * CURSOR_SPEED[c.speed] * dt));
        y = Math.max(0, Math.min(window.innerHeight - 1, y + dy * CURSOR_SPEED[c.speed] * dt));
        place();
        show(now);
        // Dragging, or hovering.
        send(holding ? 'pointermove' : 'pointerover');
        if (holding) send('mousemove');
      }

      // Select: press and let go, like the left mouse button.
      const sel = c.buttons.select;
      if (down(sel)) {
        place();
        show(now);
        holding = true;
        press();
      } else if (holding && !pressed[sel]) {
        holding = false;
        release();
      }

      // Back a screen.
      if (down(c.buttons.back) && router.canGoBack()) router.back();

      // Right stick up and down scrolls, except on the globe screen (where it zooms).
      const sy = stickAmount(pad.axes[3] ?? 0);
      if (sy && dt && !globeScreen.showing) scrollerAt()?.scrollBy({ top: sy * SCROLL_SPEED * dt });

      wasPressed = pressed;
      if (shown && now - lastUsed > HIDE_AFTER_MS) {
        shown = false;
        el.style.display = 'none';
      }
    };
    place();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.remove();
    };
  }, []);

  return null;
}
