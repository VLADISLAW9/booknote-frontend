import type { BookResponseDto } from '@/generated/api';

import { MOBILE_BUILD } from '@/src/utils/constants';

// Native builds share a WebView origin even when pointed at different servers.
// eslint-disable-next-line node/prefer-global/process -- Next.js embeds the mobile API origin at build time.
const DATABASE_NAME = MOBILE_BUILD ? `booknote:${process.env.NEXT_PUBLIC_API_URL}` : 'booknote';
export const OWNER_KEY = `${DATABASE_NAME}:offline-owner`;

export interface Library {
  books: BookResponseDto[];
  userId: string;
}

export interface Change {
  after: BookResponseDto | null;
  before: BookResponseDto | null;
  id: string;
  key: string;
  userId: string;
}

export interface StoredLibrary extends Library {
  pending: Change[];
}

export const applyBook = (books: BookResponseDto[], id: string, book: BookResponseDto | null) => {
  if (!book) return books.filter((item) => item.id !== id);
  if (!books.some((item) => item.id === id)) return [book, ...books];
  return books.map((item) => (item.id === id ? book : item));
};

// The snapshot and its outstanding writes move together in one IDB transaction.
const accessLibrary = async (
  userId: string,
  change?: (current?: StoredLibrary) => StoredLibrary | undefined
) => {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('library');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise<StoredLibrary | undefined>((resolve, reject) => {
      const transaction = db.transaction('library', change ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('library');
      const request = store.get(userId);
      let result: StoredLibrary | undefined;
      request.onsuccess = () => {
        try {
          result = request.result;
          if (!change) return;
          result = change(result);
          if (result) store.put(result, userId);
          else store.delete(userId);
        } catch (error) {
          transaction.abort();
          reject(error);
        }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
};

export const readLibrary = async () => {
  const owner = localStorage.getItem(OWNER_KEY);
  if (!owner) return undefined;
  const stored = await accessLibrary(owner);
  return stored?.userId === owner && localStorage.getItem(OWNER_KEY) === owner ? stored : undefined;
};

export const activateLibrary = async (userId: string) => {
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner === userId) return;
  localStorage.setItem(OWNER_KEY, userId);
  if (!owner) return;
  // Keep unsent changes isolated until the previous account signs in again.
  if (MOBILE_BUILD) await import('./nativeBackup').then(({ clearBackups }) => clearBackups());
  await accessLibrary(owner, (previous) =>
    previous?.pending.length ? { ...previous, books: [] } : undefined
  );
};

export const saveSnapshot = async (library: Library, activate: boolean) => {
  if (activate) await activateLibrary(library.userId);
  if (localStorage.getItem(OWNER_KEY) !== library.userId) throw new Error('Сменился аккаунт');
  return accessLibrary(library.userId, (current) => ({
    ...library,
    pending: current?.pending ?? []
  }));
};

export const updateStoredLibrary = async (
  userId: string,
  change: (library: StoredLibrary) => StoredLibrary
) => {
  const result = await accessLibrary(userId, (current) => {
    if (current?.userId !== userId || localStorage.getItem(OWNER_KEY) !== userId)
      throw new Error('Сменился аккаунт');
    return change(current);
  });
  if (!result) throw new Error('Нет локальной библиотеки');
  return result;
};

export const clearLibrary = async () => {
  const owner = localStorage.getItem(OWNER_KEY);
  localStorage.removeItem(OWNER_KEY);
  if (owner) await accessLibrary(owner, () => undefined);
  if (MOBILE_BUILD) await import('./nativeBackup').then(({ clearBackups }) => clearBackups());
};

export const projectBooks = (library: Library, pending: Change[]) =>
  pending.reduce(
    (books, change) =>
      change.userId === library.userId ? applyBook(books, change.id, change.after) : books,
    library.books
  );
