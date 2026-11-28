import { describe, it, expect } from 'vitest'
import { HOW_TO_USE_KEY, readHidden, writeHidden } from './howToUsePref.js'

function memoryStorage() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _map: m,
  }
}
const throwing = {
  getItem() { throw new Error('blocked') },
  setItem() { throw new Error('blocked') },
  removeItem() { throw new Error('blocked') },
}

describe('How to use strip preference', () => {
  it('is shown by default', () => {
    expect(readHidden(memoryStorage())).toBe(false)
  })
  it('remembers hide and show', () => {
    const s = memoryStorage()
    writeHidden(s, true)
    expect(s._map.get(HOW_TO_USE_KEY)).toBe('1')
    expect(readHidden(s)).toBe(true)
    writeHidden(s, false)
    expect(s._map.has(HOW_TO_USE_KEY)).toBe(false)
    expect(readHidden(s)).toBe(false)
  })
  it('falls back to shown when storage is blocked or missing', () => {
    expect(readHidden(throwing)).toBe(false)
    expect(() => writeHidden(throwing, true)).not.toThrow()
    expect(readHidden(undefined)).toBe(false)
    expect(() => writeHidden(undefined, true)).not.toThrow()
  })
})
