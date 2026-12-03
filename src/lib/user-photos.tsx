// The user's own photos of species (their pet, a museum skeleton...), kept on this device. On phones
// each photo is copied into the app's documents folder so it survives the picker's temporary files
// being cleared; the browser has no such folder, so there photos are kept as data in local storage,
// which has far less room (except in the desktop version, which keeps them in files: lib/storage.ts).

import { Directory, File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { isDesktop, storage } from '@/lib/storage';

export type UserPhoto = { id: string; uri: string; width?: number; height?: number; addedAt: number };
// A species' photos, newest first, and the one shown at the top of its page (if any).
export type SpeciesPhotos = { photos: UserPhoto[]; mainId?: string };

const STORAGE_KEY = 'paleodex.userPhotos.v1';
const isWeb = Platform.OS === 'web';

type UserPhotosContext = {
  photosOf: (speciesId: string) => SpeciesPhotos;
  // Asks the user to choose a photo from their device and adds it, showing it at the top of the
  // species page; returns a message if something went wrong.
  addPhotos: (speciesId: string) => Promise<string | null>;
  removePhoto: (speciesId: string, photoId: string) => void;
  // Show a photo at the top of the species page in place of the stock picture (or stop, with undefined).
  setMain: (speciesId: string, photoId: string | undefined) => void;
  // Every photo the user has added, with its species, newest first.
  allPhotos: (UserPhoto & { speciesId: string })[];
  // Save transfer (lib/save-transfer.ts): a photo as base64 data, and adding one sent from another
  // device (skipped if it's already here). Gives the photo's address here, or null if it couldn't
  // be saved (on the web, when there's no room left).
  photoData: (uri: string) => Promise<{ base64: string; mime: string }>;
  importPhoto: (speciesId: string, photo: UserPhoto, main: boolean, data: { base64: string; mime: string }) => Promise<string | null>;
};

// Room for photos in the browser's storage, which is small (about 5 MB for everything).
const WEB_PHOTO_BUDGET = 3_500_000;

// On the web, a photo from another device is shrunk to fit the browser's storage: at most 1024
// pixels across, as a JPEG.
function shrinkForWeb(dataUri: string): Promise<{ uri: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('no canvas'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve({ uri: canvas.toDataURL('image/jpeg', 0.7), width: canvas.width, height: canvas.height });
    };
    img.onerror = () => reject(new Error('unreadable'));
    img.src = dataUri;
  });
}

const EMPTY: SpeciesPhotos = { photos: [] };
const Context = createContext<UserPhotosContext | null>(null);

const folder = () => {
  const dir = new Directory(Paths.document, 'user-photos');
  if (!dir.exists) dir.create({ idempotent: true });
  return dir;
};

export function UserPhotosProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Record<string, SpeciesPhotos>>({});
  const loaded = useRef(false);

  useEffect(() => {
    storage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setStore(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(store)).catch(() => {});
  }, [store]);

  const photosOf = useCallback((speciesId: string) => store[speciesId] ?? EMPTY, [store]);

  const addPhotos = useCallback(async (speciesId: string) => {
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: isWeb && !isDesktop ? 0.5 : 0.7,
        base64: isWeb,
      });
      if (result.canceled) return null;
      const added: UserPhoto[] = [];
      for (const [i, asset] of result.assets.entries()) {
        const id = `${Date.now()}-${i}`;
        let uri = asset.uri;
        if (isWeb) {
          if (!asset.base64) continue;
          uri = `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
        } else {
          const ext = asset.mimeType === 'image/png' ? 'png' : 'jpg';
          const dest = new File(folder(), `${speciesId}-${id}.${ext}`);
          await new File(asset.uri).copy(dest);
          uri = dest.uri;
        }
        added.push({ id, uri, width: asset.width, height: asset.height, addedAt: Date.now() });
      }
      if (added.length === 0) return 'Those photos couldn’t be read. Try different ones.';
      setStore((s) => {
        const cur = s[speciesId] ?? EMPTY;
        return { ...s, [speciesId]: { photos: [...added.reverse(), ...cur.photos], mainId: added[0]!.id } };
      });
      return null;
    } catch {
      return 'Your photos couldn’t be opened or saved. Check that Animal Almanac is allowed to use your photos, and that there is space on your device.';
    }
  }, []);

  const removePhoto = useCallback(
    (speciesId: string, photoId: string) => {
      const photo = store[speciesId]?.photos.find((p) => p.id === photoId);
      if (photo && !isWeb) {
        try {
          const f = new File(photo.uri);
          if (f.exists) f.delete();
        } catch {
          // The file may already be gone; the entry is removed either way.
        }
      }
      setStore((s) => {
        const cur = s[speciesId];
        if (!cur) return s;
        const photos = cur.photos.filter((p) => p.id !== photoId);
        const copy = { ...s };
        if (photos.length) copy[speciesId] = { photos, mainId: cur.mainId === photoId ? undefined : cur.mainId };
        else delete copy[speciesId];
        return copy;
      });
    },
    [store],
  );

  const setMain = useCallback((speciesId: string, photoId: string | undefined) => {
    setStore((s) => (s[speciesId] ? { ...s, [speciesId]: { ...s[speciesId], mainId: photoId } } : s));
  }, []);

  const photoData = useCallback(async (uri: string) => {
    if (uri.startsWith('data:')) {
      const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(uri);
      return { base64: m?.[3] ?? '', mime: m?.[1] ?? 'image/jpeg' };
    }
    return { base64: await new File(uri).base64(), mime: uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg' };
  }, []);

  // The store as it is right now, for importing several photos one after another.
  const latest = useRef(store);
  useEffect(() => {
    latest.current = store;
  }, [store]);
  const importPhoto = useCallback(async (speciesId: string, photo: UserPhoto, main: boolean, data: { base64: string; mime: string }) => {
    const here = latest.current[speciesId]?.photos.find((p) => p.id === photo.id);
    if (here) return here.uri;
    let uri: string;
    let { width, height } = photo;
    if (isWeb && isDesktop) {
      uri = `data:${data.mime};base64,${data.base64}`;
    } else if (isWeb) {
      const small = await shrinkForWeb(`data:${data.mime};base64,${data.base64}`);
      const used = Object.values(latest.current).reduce((n, sp) => n + sp.photos.reduce((m, p) => m + p.uri.length, 0), 0);
      if (used + small.uri.length > WEB_PHOTO_BUDGET) return null;
      ({ uri, width, height } = small);
    } else {
      const dest = new File(folder(), `${speciesId}-${photo.id}.${data.mime === 'image/png' ? 'png' : 'jpg'}`);
      if (dest.exists) dest.delete();
      await dest.write(data.base64, { encoding: 'base64' });
      uri = dest.uri;
    }
    const added: UserPhoto = { id: photo.id, uri, width, height, addedAt: photo.addedAt };
    const next = (s: Record<string, SpeciesPhotos>) => {
      const cur = s[speciesId] ?? EMPTY;
      if (cur.photos.some((p) => p.id === photo.id)) return s;
      const photos = [...cur.photos, added].sort((a, b) => b.addedAt - a.addedAt);
      return { ...s, [speciesId]: { photos, mainId: main ? photo.id : cur.mainId } };
    };
    latest.current = next(latest.current);
    setStore(next);
    return uri;
  }, []);

  const allPhotos = useMemo(
    () =>
      Object.entries(store)
        .flatMap(([speciesId, sp]) => sp.photos.map((p) => ({ ...p, speciesId })))
        .sort((a, b) => b.addedAt - a.addedAt),
    [store],
  );
  const value = useMemo(() => ({ photosOf, addPhotos, removePhoto, setMain, allPhotos, photoData, importPhoto }), [photosOf, addPhotos, removePhoto, setMain, allPhotos, photoData, importPhoto]);
  return <Context value={value}>{children}</Context>;
}

export function useUserPhotos(): UserPhotosContext {
  const ctx = use(Context);
  if (!ctx) throw new Error('useUserPhotos must be used inside UserPhotosProvider');
  return ctx;
}

// The photo the user chose to show at the top of a species page, if any.
export function useMainUserPhoto(speciesId: string): UserPhoto | undefined {
  const { photos, mainId } = useUserPhotos().photosOf(speciesId);
  return mainId ? photos.find((p) => p.id === mainId) : undefined;
}

// A function giving the photo the user chose to show for a species (its "main" photo), if any.
// Everywhere a species picture appears, this replaces Animal Almanac's picture, as on species pages.
export function useOwnPicture(): (speciesId: string) => string | undefined {
  const { photosOf } = useUserPhotos();
  return useCallback(
    (speciesId: string) => {
      const { photos, mainId } = photosOf(speciesId);
      return mainId ? photos.find((p) => p.id === mainId)?.uri : undefined;
    },
    [photosOf],
  );
}
