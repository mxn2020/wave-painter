export const SAVE_VERSION = 1;

export interface SaveData {
  version: number;
  best: number;
}

const KEY = "wave-painter";

export function loadSave(): SaveData {
  const found = read();
  if (!found) {
    return empty();
  }
  return found;
}

function empty(): SaveData {
  return { version: SAVE_VERSION, best: 0 };
}

function read(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return migrate(data);
  } catch {
    return null;
  }
}

export function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (typeof data.best !== "number" || !Number.isFinite(data.best)) {
    return null;
  }
  return { version: SAVE_VERSION, best: Math.max(0, Math.floor(data.best)) };
}

export function saveBest(best: number): void {
  const payload: SaveData = {
    version: SAVE_VERSION,
    best: Math.max(0, Math.floor(best)),
  };
  localStorage.setItem(KEY, JSON.stringify(payload));
}
