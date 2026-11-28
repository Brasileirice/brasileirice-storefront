/** Armazenamento chave-valor com serialização JSON. */
export interface KeyValueStore {
  get<T>(key: string, fallback: T): T;
  set(key: string, value: unknown): void;
  remove(key: string): void;
}

/** Mude a versão quando o formato dos dados salvos deixar de ser compatível. */
export const STORAGE_PREFIX = 'brasileirice:v1:';

type RawStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const createStore = (raw: () => RawStorage | undefined): KeyValueStore => ({
  get<T>(key: string, fallback: T): T {
    try {
      const value = raw()?.getItem(STORAGE_PREFIX + key);
      return value ? ((JSON.parse(value) as T) ?? fallback) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      raw()?.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      /* Armazenamento cheio ou bloqueado: a loja segue funcionando nesta visita. */
    }
  },
  remove(key) {
    try {
      raw()?.removeItem(STORAGE_PREFIX + key);
    } catch {
      /* Idem. */
    }
  },
});

export const createMemoryStore = (): KeyValueStore => {
  const data = new Map<string, string>();
  return createStore(() => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }));
};

export const browserStore = createStore(() => globalThis.localStorage);
