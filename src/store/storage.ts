import Storage from 'expo-sqlite/kv-store';

export function readItem(key: string): string | null {
  try {
    return Storage.getItemSync(key);
  } catch {
    return null;
  }
}

export function writeItem(key: string, value: string) {
  try {
    Storage.setItemSync(key, value);
  } catch {
    // storage unavailable – progress stays in memory for this session
  }
}
