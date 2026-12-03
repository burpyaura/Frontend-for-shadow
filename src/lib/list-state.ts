const KEY_PREFIX = "shadowplay:list:";

export function listStorageKey(storageKey: string) {
  return `${KEY_PREFIX}${storageKey}`;
}

export function clearListStates(pathPrefix: string) {
  try {
    const prefix = `${KEY_PREFIX}${pathPrefix}`;
    const keys: string[] = [];
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index);
      if (key?.startsWith(prefix)) keys.push(key);
    }
    for (const key of keys) sessionStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}
