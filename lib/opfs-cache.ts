/**
 * OPFS (Origin Private File System) cache.
 *
 * Clips and the last exported video are cached in the browser's private
 * origin storage so repeat exports start instantly and the finished file
 * survives a tab reload. Everything degrades gracefully: when OPFS is
 * unavailable (older Safari/Firefox), callers fall back to plain fetch
 * and in-memory blobs. Nothing is uploaded anywhere.
 */

type OpfsRoot = {
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<OpfsDir>;
};
type OpfsDir = {
  getFileHandle(name: string, options?: { create?: boolean }): Promise<OpfsFileHandle>;
  removeEntry(name: string): Promise<void>;
};
type OpfsFileHandle = {
  getFile(): Promise<File>;
  createWritable(): Promise<{
    write(data: Blob | ArrayBuffer | Uint8Array): Promise<void>;
    close(): Promise<void>;
  }>;
};

async function opfsDir(name: string): Promise<OpfsDir | null> {
  try {
    const storage = (globalThis.navigator as unknown as { storage?: { getDirectory?: () => Promise<OpfsRoot> } })?.storage;
    if (!storage?.getDirectory) return null;
    const root = await storage.getDirectory();
    return await root.getDirectoryHandle(name, { create: true });
  } catch {
    return null;
  }
}

export function opfsSupported(): boolean {
  try {
    return Boolean(
      (globalThis.navigator as unknown as { storage?: { getDirectory?: unknown } })?.storage?.getDirectory
    );
  } catch {
    return false;
  }
}

/** Fetch a clip, serving from OPFS when cached and caching on first fetch. */
export async function fetchClipCached(url: string): Promise<{ blob: Blob; fromCache: boolean }> {
  const name = url.split("/").pop() || "clip.mp4";
  const dir = await opfsDir("inviki-clips");
  if (dir) {
    try {
      const handle = await dir.getFileHandle(name);
      const file = await handle.getFile();
      if (file.size > 0) return { blob: file, fromCache: true };
    } catch {
      /* not cached yet */
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Clip failed to load: ${url} (${res.status})`);
  const blob = await res.blob();
  if (dir) {
    try {
      const handle = await dir.getFileHandle(name, { create: true });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch {
      /* cache write is best-effort */
    }
  }
  return { blob, fromCache: false };
}

/** Persist the finished export so it survives reloads. Returns false when OPFS is unavailable. */
export async function saveExportToOpfs(blob: Blob, extension: string): Promise<boolean> {
  const dir = await opfsDir("inviki-exports");
  if (!dir) return false;
  try {
    const handle = await dir.getFileHandle(`inviki-video.${extension}`, { create: true });
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

/** Read back the last exported video, if one was saved. */
export async function loadLastExportFromOpfs(): Promise<File | null> {
  const dir = await opfsDir("inviki-exports");
  if (!dir) return null;
  for (const ext of ["mp4", "webm"]) {
    try {
      const handle = await dir.getFileHandle(`inviki-video.${ext}`);
      const file = await handle.getFile();
      if (file.size > 0) return file;
    } catch {
      /* try next extension */
    }
  }
  return null;
}
