import { describe, expect, it } from 'vitest'
import pkg from '../../package.json'
import { APP_UPDATED_AT, APP_VERSION, CHANGELOG } from './changelog'

describe('changelog 整合性', () => {
  it('先頭エントリのバージョンが package.json の version と一致する', () => {
    expect(CHANGELOG.length).toBeGreaterThan(0)
    expect(APP_VERSION).toBe(CHANGELOG[0].version)
    expect(APP_UPDATED_AT).toBe(CHANGELOG[0].date)
    expect(APP_VERSION).toBe(pkg.version)
  })

  it('全エントリのバージョンが一意で、日英の変更点が空でない', () => {
    const versions = CHANGELOG.map((entry) => entry.version)
    expect(new Set(versions).size).toBe(versions.length)

    for (const entry of CHANGELOG) {
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/)
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(entry.changes.ja.length).toBeGreaterThan(0)
      expect(entry.changes.en.length).toBe(entry.changes.ja.length)
      for (const item of entry.changes.ja) {
        expect(item.trim().length).toBeGreaterThan(0)
      }
      for (const item of entry.changes.en) {
        expect(item.trim().length).toBeGreaterThan(0)
      }
    }
  })
})
