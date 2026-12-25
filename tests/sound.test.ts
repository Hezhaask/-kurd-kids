import { describe, expect, it } from 'vitest'
import { EFFECTS, isIPad, toWav, type Note } from '../src/lib/sound'

describe('sound effects on iPad', () => {
  it('draws every effect as an audible WAV without clipping', () => {
    for (const [name, notes] of Object.entries(EFFECTS) as [string, Note[]][]) {
      const v = new DataView(toWav(notes))
      expect(v.getUint32(40, true), name).toBe(v.byteLength - 44)
      let peak = 0
      for (let i = 44; i < v.byteLength; i += 2) peak = Math.max(peak, Math.abs(v.getInt16(i, true)))
      expect(peak, name).toBeGreaterThan(900)
      expect(peak, name).toBeLessThan(32000)
    }
  })
  it('knows an iPad that calls itself a Mac, and leaves other devices alone', () => {
    const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'
    expect(isIPad({ userAgent: mac, maxTouchPoints: 5 })).toBe(true)
    expect(isIPad({ userAgent: mac, maxTouchPoints: 0 })).toBe(false)
    expect(isIPad({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', maxTouchPoints: 5 })).toBe(false)
    expect(isIPad({ userAgent: 'Mozilla/5.0 (Linux; Android 15)', maxTouchPoints: 5 })).toBe(false)
  })
})
