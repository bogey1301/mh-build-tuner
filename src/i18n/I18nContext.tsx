import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { I18nContext, type I18nContextValue } from './context'
import { getLocaleFromPathname, getPathnameForLocale } from './locale'
import { UI_TEXT } from './translations'
import type { Locale } from './types'

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'ja'
  }
  return getLocaleFromPathname(window.location.pathname)
}

export function I18nProvider({ children }: { readonly children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  useEffect(() => {
    const handlePopState = () => {
      setLocaleState(getLocaleFromPathname(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = UI_TEXT[locale].pageTitle
  }, [locale])

  const setLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) {
        return
      }
      const nextPath = getPathnameForLocale(nextLocale)
      if (
        typeof window !== 'undefined' &&
        window.location.pathname !== nextPath
      ) {
        window.history.pushState(
          null,
          '',
          `${nextPath}${window.location.search}${window.location.hash}`,
        )
      }
      setLocaleState(nextLocale)
    },
    [locale],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: UI_TEXT[locale],
      setLocale,
    }),
    [locale, setLocale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
