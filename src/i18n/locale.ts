import type { Locale } from './types'

/**
 * URL パスから表示言語を判定する。
 * /en または /en/ 配下は英語、それ以外（/ を含む）は日本語とする。
 */
export function getLocaleFromPathname(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ja'
}

/**
 * 表示言語に対応する正規 URL パスを返す。
 */
export function getPathnameForLocale(locale: Locale): string {
  return locale === 'en' ? '/en/' : '/'
}
