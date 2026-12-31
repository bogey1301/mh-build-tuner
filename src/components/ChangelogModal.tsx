import { useEffect } from 'react'
import type { ChangelogEntry } from '../data/changelog'
import { formatText, useI18n } from '../i18n'

interface ChangelogModalProps {
  readonly isOpen: boolean
  readonly entries: readonly ChangelogEntry[]
  readonly onClose: () => void
}

/**
 * アプリの更新履歴を表示するシンプルなモーダル。
 * Escape キーまたは背景クリックで閉じる。
 */
export function ChangelogModal({
  isOpen,
  entries,
  onClose,
}: ChangelogModalProps) {
  const { locale, t } = useI18n()

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  const latestDate = entries[0]?.date ?? ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-black/60"
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div>
            <h2
              id="changelog-modal-title"
              className="text-sm font-semibold text-slate-100"
            >
              {t.changelogTitle}
            </h2>
            {latestDate && (
              <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">
                {formatText(t.changelogUpdatedNote, { date: latestDate })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.changelogClose}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
          >
            {t.changelogClose}
          </button>
        </div>

        {/* 履歴一覧 */}
        <div className="overflow-y-auto px-5 py-4">
          <ol className="space-y-4">
            {entries.map((entry, index) => (
              <li
                key={entry.version}
                className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tabular-nums text-slate-100">
                      v{entry.version}
                    </span>
                    {index === 0 && (
                      <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        {t.changelogLatestBadge}
                      </span>
                    )}
                  </div>
                  <time
                    dateTime={entry.date}
                    className="text-[11px] tabular-nums text-slate-400"
                  >
                    {entry.date}
                  </time>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-300">
                  {entry.changes[locale].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
