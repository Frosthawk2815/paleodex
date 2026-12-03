// Boss music: a song a player who has beaten the shadow chooses from their own phone. It is kept
// only on that phone, in the app's documents folder (like their species photos). In friend games it
// is sent straight to the opponent's phone over the game's direct link, played from a temporary copy
// and deleted when that player leaves the match. Animal Almanac never uploads, stores or checks it
// anywhere else; the player confirms they have the right to share it before choosing one.

import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import type { Link } from '@/lib/battle/link';

export type BossMusic = { uri: string; name: string; mime: string; size: number; agreedAt: number };

export const BOSS_MAX_BYTES = 10 * 1024 * 1024;
export const bossMusicAvailable = Platform.OS !== 'web';

const EXT_MIME: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg' };
const MIME_EXT: Record<string, string> = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/ogg': 'ogg' };
const extOf = (mime: string) => MIME_EXT[mime] ?? 'mp3';

const ownFolder = () => {
  const dir = new Directory(Paths.document, 'boss-music');
  if (!dir.exists) dir.create({ idempotent: true });
  return dir;
};

// Asks the player to choose a song and keeps a copy (with when they confirmed they may share it). Returns the song, null if they cancelled, or a
// message saying what went wrong.
export async function chooseBossMusic(old: BossMusic | null | undefined): Promise<BossMusic | null | string> {
  if (!bossMusicAvailable) return 'Boss music can only be added in the phone app.';
  try {
    const result = await getDocumentAsync({ type: ['audio/*'], copyToCacheDirectory: true, multiple: false });
    if (result.canceled) return null;
    const asset = result.assets[0];
    if (!asset) return null;
    const fromName = asset.name.split('.').pop()?.toLowerCase() ?? '';
    const mime = asset.mimeType && MIME_EXT[asset.mimeType] ? asset.mimeType : EXT_MIME[fromName];
    if (!mime) return 'That file isn’t a song Animal Almanac can play. Choose an mp3, m4a, aac, wav or ogg file.';
    const picked = new File(asset.uri);
    const size = asset.size ?? picked.size ?? 0;
    if (size > BOSS_MAX_BYTES) return `That song is ${(size / 1024 / 1024).toFixed(1)} MB. Boss music can be up to 10 MB, so choose a shorter or smaller file.`;
    const dest = new File(ownFolder(), `boss-${Date.now()}.${extOf(mime)}`);
    await picked.copy(dest);
    try {
      if (picked.exists) picked.delete();
    } catch {
      // The picker's temporary copy; the system clears it anyway.
    }
    removeBossMusic(old);
    return { uri: dest.uri, name: asset.name, mime, size, agreedAt: Date.now() };
  } catch {
    return 'The song couldn’t be opened or saved. Check there is space on your phone and try another file.';
  }
}

export function removeBossMusic(m: BossMusic | null | undefined) {
  if (!m || !bossMusicAvailable) return;
  try {
    const f = new File(m.uri);
    if (f.exists) f.delete();
  } catch {
    // Already gone.
  }
}

// True if the saved song's file is still on the phone.
export function bossMusicPresent(m: BossMusic | null | undefined): m is BossMusic {
  if (!m || !bossMusicAvailable) return false;
  try {
    return new File(m.uri).exists;
  } catch {
    return false;
  }
}

// ---- Sending it to the opponent ----

// Base64 characters per message: small enough for every WebRTC data channel.
const CHUNK = 16000;
const MAX_CHUNKS = Math.ceil((BOSS_MAX_BYTES * 4) / 3 / CHUNK) + 2;
// Keep the link's queue this short, so game moves aren't stuck behind the song.
const QUEUE_LIMIT = 64 * 1024;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Sends the song in pieces, a little at a time so the game carries on meanwhile. Stops if
// `stopped()` turns true (the match was left).
export async function sendBossMusic(link: Link, m: BossMusic, stopped: () => boolean) {
  let data: string;
  try {
    data = await new File(m.uri).base64();
  } catch {
    return;
  }
  const n = Math.ceil(data.length / CHUNK);
  if (n > MAX_CHUNKS) return;
  for (let i = 0; i < n; i++) {
    if (stopped()) return;
    // Wait for the link to catch up (or, where it can't say, just pace the pieces).
    if (link.buffered) {
      while (link.buffered() > QUEUE_LIMIT) {
        if (stopped()) return;
        await wait(20);
      }
    } else await wait(15);
    link.send({ t: 'bw-boss', i, n, mime: m.mime, d: data.slice(i * CHUNK, (i + 1) * CHUNK) });
  }
}

// Collects the opponent's song as it arrives. When the last piece is in, `add` returns a URI the
// player can play; `discard` deletes it (call it when leaving the match).
export function bossReceiver() {
  let parts: string[] = [];
  let got = 0;
  let total = 0;
  let mime = '';
  let done: string | null = null;
  let discarded = false;

  const finish = async (): Promise<string | null> => {
    const data = parts.join('');
    parts = [];
    if (Platform.OS === 'web') {
      const bin = atob(data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes], { type: mime }));
    }
    const f = new File(Paths.cache, `opponent-boss-${Date.now()}.${extOf(mime)}`);
    await f.write(data, { encoding: 'base64' });
    return f.uri;
  };

  return {
    async add(m: Record<string, unknown>): Promise<string | null> {
      if (done || discarded) return null;
      const i = m.i, n = m.n, d = m.d, type = m.mime;
      if (typeof i !== 'number' || typeof n !== 'number' || typeof d !== 'string' || typeof type !== 'string') return null;
      if (!Number.isInteger(i) || !Number.isInteger(n) || n < 1 || n > MAX_CHUNKS || i < 0 || i >= n || d.length > CHUNK || !/^[A-Za-z0-9+/=]*$/.test(d)) return null;
      if (!MIME_EXT[type]) return null;
      if (total === 0) {
        total = n;
        mime = type;
        parts = new Array(n);
      }
      if (n !== total || parts[i] !== undefined) return null;
      parts[i] = d;
      got += 1;
      if (got < total) return null;
      try {
        done = await finish();
      } catch {
        done = null;
      }
      if (discarded && done) this.discard();
      return discarded ? null : done;
    },
    discard() {
      discarded = true;
      parts = [];
      if (!done) return;
      const uri = done;
      done = null;
      if (Platform.OS === 'web') URL.revokeObjectURL(uri);
      else
        try {
          const f = new File(uri);
          if (f.exists) f.delete();
        } catch {
          // Already gone.
        }
    },
  };
}

// Any opponent's song left over from a match the app was closed during is deleted at start-up.
if (bossMusicAvailable) {
  try {
    for (const item of new Directory(Paths.cache).list()) if (item instanceof File && item.name.startsWith('opponent-boss-')) item.delete();
  } catch {
    // Nothing to clear.
  }
}
