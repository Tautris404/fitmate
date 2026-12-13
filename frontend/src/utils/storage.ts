export function readStorage(key: string): unknown {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? null : JSON.parse(value);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function removeFromStorage(key: string) {
  try { window.localStorage.removeItem(key); } catch {}
}
