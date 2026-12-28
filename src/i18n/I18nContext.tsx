import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext, type I18nContextValue } from './context'
import { UI_TEXT } from './translations'
import type { Locale } from './types'

const LOCALE_STORAGE_KEY = 'mh-build-tuner:locale:v1'

function detectInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (saved === 'ja' || saved === 'en') {
      return saved
    }
  } catch {
    // localStorage が使えない環境ではブラウザ言語判定へフォールバック
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en'
  }
  return 'ja'
}

export function I18nProvider({ children }: { readonly children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(detectInitialLocale)

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      // 保存失敗は無視
    }
    document.documentElement.lang = locale
    document.title = UI_TEXT[locale].pageTitle
  }, [locale])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: UI_TEXT[locale],
      setLocale,
    }),
    [locale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
