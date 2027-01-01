import { describe, expect, it } from 'vitest'
import { getLocaleFromPathname, getPathnameForLocale } from './locale'

describe('URL ベースの言語判定ヘルパー', () => {
  it('/en および /en/ 配下は英語として判定する', () => {
    expect(getLocaleFromPathname('/en')).toBe('en')
    expect(getLocaleFromPathname('/en/')).toBe('en')
    expect(getLocaleFromPathname('/en/index.html')).toBe('en')
  })

  it('/ やその他パスは日本語として判定する', () => {
    expect(getLocaleFromPathname('/')).toBe('ja')
    expect(getLocaleFromPathname('')).toBe('ja')
    expect(getLocaleFromPathname('/index.html')).toBe('ja')
    expect(getLocaleFromPathname('/ja/')).toBe('ja')
    expect(getLocaleFromPathname('/english/')).toBe('ja')
  })

  it('各言語に対応する正規 URL パスを返す', () => {
    expect(getPathnameForLocale('ja')).toBe('/')
    expect(getPathnameForLocale('en')).toBe('/en/')
  })
})
