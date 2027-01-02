/**
 * Web Slip Folder Watcher (File System Access API + IndexedDB handle persistence + FileSystemObserver/polling).
 * Inspired by DogSearch: compares filenames first, opens only unseen image files in batches of 32.
 */

const IDB_NAME = 'maewkwak_folder_db';
const IDB_STORE = 'handles';
const HANDLE_KEY = 'slip_dir';
const SEEN_KEY = 'maewkwak_seen_slips_v1';
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|heic)$/i;

type DirHandle = FileSystemDirectoryHandle & {
  queryPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
  requestPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
  values?: () => AsyncIterable<FileSystemHandle>;
};

export function isFolderWatcherSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFolderHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function loadFolderHandle(): Promise<DirHandle | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await openDb();
    const res = await new Promise<DirHandle | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(HANDLE_KEY);
      req.onsuccess = () => resolve((req.result as DirHandle) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function clearSavedFolderHandle(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(HANDLE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(SEEN_KEY);
  } catch {
    // ignore
  }
}

function getSeenSet(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {
    // ignore
  }
  return new Set();
}

function saveSeenSet(set: Set<string>): void {
  try {
    const arr = Array.from(set).slice(-5000);
    localStorage.setItem(SEEN_KEY, JSON.stringify(arr));
  } catch {
    // ignore
  }
}

export async function pickSlipFolder(): Promise<DirHandle | null> {
  if (!isFolderWatcherSupported()) return null;
  const picker = (window as unknown as { showDirectoryPicker: (o?: unknown) => Promise<DirHandle> }).showDirectoryPicker;
  const handle = await picker({ mode: 'read' });
  await saveFolderHandle(handle);

  // Mark existing files as seen on initial link so we only auto-import NEW slips (matching DogSearch)
  const seen = getSeenSet();
  if (handle.values) {
    for await (const entry of handle.values()) {
      if (entry.kind === 'file' && IMAGE_EXT_RE.test(entry.name)) {
        seen.add(entry.name);
      }
    }
  }
  saveSeenSet(seen);
  return handle;
}

export async function scanFolderForNewSlips(handle: DirHandle, importAll = false): Promise<{ files: File[]; totalImages: number }> {
  if (handle.queryPermission) {
    const perm = await handle.queryPermission({ mode: 'read' });
    if (perm !== 'granted') {
      if (handle.requestPermission) {
        const req = await handle.requestPermission({ mode: 'read' });
        if (req !== 'granted') return { files: [], totalImages: 0 };
      } else {
        return { files: [], totalImages: 0 };
      }
    }
  }

  const seen = getSeenSet();
  const newFiles: File[] = [];
  let totalImages = 0;

  if (handle.values) {
    for await (const entry of handle.values()) {
      if (entry.kind !== 'file' || !IMAGE_EXT_RE.test(entry.name)) continue;
      totalImages++;
      if (!importAll && seen.has(entry.name)) continue;
      seen.add(entry.name);
      if (newFiles.length < 32) {
        try {
          const f = await (entry as FileSystemFileHandle).getFile();
          newFiles.push(f);
        } catch {
          // ignore unreadable file
        }
      }
    }
  }

  if (newFiles.length > 0) saveSeenSet(seen);
  return { files: newFiles, totalImages };
}

/**
 * Consume slip images stored by Service Worker POST /share-target
 */
export async function consumePwaSharedSlips(): Promise<File[]> {
  if (typeof caches === 'undefined') return [];
  try {
    const cache = await caches.open('maewkwak-share-v1');
    const manifestRes = await cache.match('/__shared_manifest');
    if (!manifestRes) return [];
    const keys = (await manifestRes.json()) as string[];
    const files: File[] = [];
    for (const key of keys) {
      const res = await cache.match(key);
      if (!res) continue;
      const blob = await res.blob();
      const name = decodeURIComponent(res.headers.get('X-Slip-Name') || 'shared_slip.jpg');
      files.push(new File([blob], name, { type: blob.type || 'image/jpeg' }));
      await cache.delete(key);
    }
    await cache.delete('/__shared_manifest');
    return files;
  } catch {
    return [];
  }
}
