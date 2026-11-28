// Remembers whether the visitor hid the "How to use" strip.
// Stored only in this browser (localStorage); never sent anywhere.
// Every access is guarded: storage can be blocked (private mode, strict settings).
export const HOW_TO_USE_KEY = 'ade.howToUse.hidden'

export function readHidden(storage) {
  try {
    return storage?.getItem(HOW_TO_USE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeHidden(storage, hidden) {
  try {
    if (hidden) storage?.setItem(HOW_TO_USE_KEY, '1')
    else storage?.removeItem(HOW_TO_USE_KEY)
  } catch {
    // Ignore: the strip just reappears on the next visit.
  }
}

export function browserStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined
  } catch {
    return undefined
  }
}
