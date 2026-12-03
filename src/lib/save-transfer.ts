// Moving a save between two devices, over the same direct link as friend games
// (lib/battle/link.ts). One device generates a join code and hosts; the other joins with it. The
// host then chooses to send its save or to receive the other's, and the joined device is asked to
// agree before anything is sent or overwritten. The profile goes first; if it's taken, the sender's
// species photos follow one at a time. Everything travels straight between the two devices in
// small pieces (some phones limit the size of one message), and the receiver confirms each batch
// before more is sent, so neither device is flooded. Nothing is stored on the way.

import { type Link, type LinkState, openLink } from '@/lib/battle/link';
import { levelOf, tallyOf } from '@/lib/points';
import type { Profile } from '@/lib/profile';
import type { UserPhoto } from '@/lib/user-photos';

// Eight digits, so a code is hard to guess while it's open; each is used once.
export const newJoinCode = () => String(Math.floor(10_000_000 + Math.random() * 90_000_000));

// The link, kept apart from battle codes on the signalling server.
export const openTransfer = (role: 'host' | 'guest', code: string, onState: (s: LinkState) => void, onMessage: (m: Record<string, unknown>) => void) =>
  openLink(role, `save-${code}`, onState, onMessage);

// What a save holds, shown before it's sent or taken.
export type Summary = { name: string; level: number; levelTitle: string; pages: number; titles: number; cards: number; champions: number; photos: number };
export const summarise = (p: Profile, photos: number): Summary => {
  const level = levelOf(tallyOf(p.visited));
  return { name: p.name.trim(), level: level.level, levelTitle: level.title, pages: p.visited.length, titles: p.titles.length, cards: p.collection.length, champions: p.champions.length, photos };
};
export const isSummary = (x: unknown): x is Summary => !!x && typeof x === 'object' && typeof (x as Summary).name === 'string' && typeof (x as Summary).level === 'number';

const PIECE = 16_000;
// Pieces sent before waiting for the receiver to confirm them.
const BATCH = 32;
const split = (text: string) => {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += PIECE) out.push(text.slice(i, i + PIECE));
  return out.length ? out : [''];
};

// A photo to send: its species, the photo, and whether it's the one shown at the top of the page.
export type OutgoingPhoto = { speciesId: string; photo: UserPhoto; main: boolean };
export type PhotoData = { base64: string; mime: string };

// The sending side of a transfer, on an open link. start() sends the profile; once the other
// device takes it, the photos follow. handle() is given every message from the other device.
export function saveSender(
  link: Link,
  o: {
    profile: Profile;
    photos: OutgoingPhoto[];
    // The photo used as the profile picture, if it's one of the species photos.
    avatarPhotoId?: string;
    read: (photo: UserPhoto) => Promise<PhotoData>;
    // The other device took the save (true) or turned it down (false).
    onReply: (taken: boolean) => void;
    onPhotos: (sent: number, total: number) => void;
    onFinished: () => void;
  },
) {
  let waiting: ((m: Record<string, unknown>) => boolean) | null = null;
  let wake: (() => void) | null = null;
  let gone = false;
  // Resolves when a message matching `test` arrives (or the link closes).
  const until = (test: (m: Record<string, unknown>) => boolean) =>
    new Promise<void>((resolve) => {
      waiting = test;
      wake = resolve;
    });

  const sendPhotos = async () => {
    for (const [k, p] of o.photos.entries()) {
      if (gone) return;
      let data: PhotoData;
      try {
        data = await o.read(p.photo);
      } catch {
        link.send({ t: 'photo-skip', k });
        continue;
      }
      const pieces = split(data.base64);
      link.send({ t: 'photo-start', k, pieces: pieces.length, speciesId: p.speciesId, photo: { ...p.photo, uri: '' }, main: p.main, mime: data.mime });
      for (let i = 0; i < pieces.length; i++) {
        link.send({ t: 'photo-piece', k, i, d: pieces[i] });
        if ((i + 1) % BATCH === 0 && i + 1 < pieces.length) await until((m) => m.t === 'photo-ack' && m.k === k && m.got === i + 1);
        if (gone) return;
      }
      await until((m) => m.t === 'photo-saved' && m.k === k);
      if (gone) return;
      o.onPhotos(k + 1, o.photos.length);
    }
    link.send({ t: 'photos-done' });
    o.onFinished();
  };

  return {
    start: () => {
      const pieces = split(JSON.stringify(o.profile));
      link.send({ t: 'save-start', pieces: pieces.length, photos: o.photos.length, avatarPhotoId: o.avatarPhotoId ?? null, version: 1 });
      pieces.forEach((d, i) => link.send({ t: 'save-piece', i, d }));
    },
    handle: (m: Record<string, unknown>) => {
      if (m.t === 'save-taken') {
        o.onReply(true);
        if (o.photos.length) sendPhotos();
        else o.onFinished();
      } else if (m.t === 'save-refused') o.onReply(false);
      else if (waiting?.(m)) {
        waiting = null;
        wake?.();
      }
    },
    // The link closed: stop sending.
    stop: () => {
      gone = true;
      wake?.();
    },
  };
}

// The receiving side of a transfer, on an open link: collects the profile, and once take() is
// called, saves each photo as it arrives. handle() is given every message from the other device.
export function saveReceiver(
  link: Link,
  o: {
    onProgress: (fraction: number) => void;
    // The whole profile (still to be checked with importedProfile), how many photos will follow if
    // it's taken, and which of them is the profile picture.
    onSave: (data: unknown, photos: number, avatarPhotoId: string | null) => void;
    // Saves one photo; gives its address here, or null if there was no room for it.
    savePhoto: (speciesId: string, photo: UserPhoto, main: boolean, data: PhotoData) => Promise<string | null>;
    onPhoto: (done: number, total: number, uri: string | null, photoId: string) => void;
    onPhotosDone: () => void;
  },
) {
  let parts: string[] = [];
  let expected = 0;
  let got = 0;
  let photoTotal = 0;
  let photosDone = 0;
  let avatarPhotoId: string | null = null;
  let photo: { k: number; speciesId: string; photo: UserPhoto; main: boolean; mime: string; parts: string[]; got: number } | null = null;

  return {
    handle: (m: Record<string, unknown>) => {
      if (m.t === 'save-start' && typeof m.pieces === 'number' && m.pieces > 0 && m.pieces < 5000) {
        expected = m.pieces;
        parts = new Array(expected);
        got = 0;
        photoTotal = typeof m.photos === 'number' ? m.photos : 0;
        avatarPhotoId = typeof m.avatarPhotoId === 'string' ? m.avatarPhotoId : null;
        o.onProgress(0);
      } else if (m.t === 'save-piece' && typeof m.i === 'number' && typeof m.d === 'string' && m.i >= 0 && m.i < expected && parts[m.i] === undefined) {
        parts[m.i] = m.d;
        got++;
        o.onProgress(got / expected);
        if (got === expected) {
          let data: unknown = null;
          try {
            data = JSON.parse(parts.join(''));
          } catch {
            // Unreadable: reported as such.
          }
          o.onSave(data, photoTotal, avatarPhotoId);
        }
      } else if (
        m.t === 'photo-start' &&
        typeof m.k === 'number' &&
        typeof m.pieces === 'number' &&
        m.pieces > 0 &&
        m.pieces < 10_000 &&
        typeof m.speciesId === 'string' &&
        m.photo &&
        typeof m.photo === 'object'
      ) {
        photo = { k: m.k, speciesId: m.speciesId, photo: m.photo as UserPhoto, main: m.main === true, mime: m.mime === 'image/png' ? 'image/png' : 'image/jpeg', parts: new Array(m.pieces), got: 0 };
      } else if (m.t === 'photo-piece' && photo && m.k === photo.k && typeof m.i === 'number' && typeof m.d === 'string' && m.i >= 0 && m.i < photo.parts.length && photo.parts[m.i] === undefined) {
        const p = photo;
        p.parts[m.i] = m.d;
        p.got++;
        if (p.got % BATCH === 0 && p.got < p.parts.length) link.send({ t: 'photo-ack', k: p.k, got: p.got });
        if (p.got === p.parts.length) {
          photo = null;
          o.savePhoto(p.speciesId, p.photo, p.main, { base64: p.parts.join(''), mime: p.mime })
            .catch(() => null)
            .then((uri) => {
              photosDone++;
              o.onPhoto(photosDone, photoTotal, uri, p.photo.id);
              link.send({ t: 'photo-saved', k: p.k });
            });
        }
      } else if (m.t === 'photo-skip' && typeof m.k === 'number') {
        photosDone++;
        o.onPhoto(photosDone, photoTotal, null, '');
      } else if (m.t === 'photos-done') o.onPhotosDone();
    },
    take: () => {
      link.send({ t: 'save-taken' });
      if (photoTotal === 0) o.onPhotosDone();
    },
    refuse: () => link.send({ t: 'save-refused' }),
  };
}
