import type { MouseEvent } from 'react'
import type { GameDataset, GameId } from '../core/types'
import { AVAILABLE_GAMES } from '../data'
import {
  type Locale,
  getPathnameForLocale,
  localizeGameName,
  useI18n,
} from '../i18n'

/**
 * Header コンポーネントが受け取る Props（引数オブジェクトの型）。
 */
interface HeaderProps {
  readonly currentGame: GameDataset
  readonly onChangeGame: (gameId: GameId) => void
}

/**
 * 画面上部のヘッダー。
 * タイトル、対象作品セレクター、表示言語切替（JA / EN）を配置する。
 */
export function Header({ currentGame, onChangeGame }: HeaderProps) {
  const { locale, t, setLocale } = useI18n()

  const handleLocaleClick = (
    event: MouseEvent<HTMLAnchorElement>,
    nextLocale: Locale,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    setLocale(nextLocale)
  }

  return (
    <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-50">
                {t.appTitle}
              </h1>
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                {t.appBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">{t.appSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 言語切替（JA / EN） */}
          <nav
            aria-label={t.languageLabel}
            className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5"
          >
            <a
              href={getPathnameForLocale('ja')}
              hrefLang="ja"
              aria-current={locale === 'ja' ? 'page' : undefined}
              onClick={(e) => handleLocaleClick(e, 'ja')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                locale === 'ja'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              JA
            </a>
            <a
              href={getPathnameForLocale('en')}
              hrefLang="en"
              aria-current={locale === 'en' ? 'page' : undefined}
              onClick={(e) => handleLocaleClick(e, 'en')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                locale === 'en'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EN
            </a>
          </nav>

          {/* 作品切替（将来のライズ・ワールド追加に対応） */}
          <label className="sr-only" htmlFor="game-selector">
            {t.gameSelectorLabel}
          </label>
          <select
            id="game-selector"
            value={currentGame.id}
            onChange={(e) => onChangeGame(e.target.value as GameId)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-amber-400 focus:outline-none"
          >
            {AVAILABLE_GAMES.map((game) => (
              <option key={game.id} value={game.id}>
                {localizeGameName(game, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  )
}
