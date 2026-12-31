import { useState } from 'react'
import { ChangelogModal } from './components/ChangelogModal'
import { Header } from './components/Header'
import { RankingPanel } from './components/RankingPanel'
import { SkillPanel } from './components/SkillPanel'
import { SummaryCard } from './components/SummaryCard'
import { WeaponForm } from './components/WeaponForm'
import { resolveWeaponType } from './core/calculator'
import { APP_UPDATED_AT, APP_VERSION, CHANGELOG } from './data/changelog'
import { useBuildTuner } from './hooks/useBuildTuner'
import { formatText, useI18n } from './i18n'

/**
 * アプリ全体のルートコンポーネント（1画面完結のビルド調整レイアウト）。
 * 状態管理と計算は useBuildTuner に委譲し、各コンポーネントへ Props として渡す。
 */
function App() {
  const { t } = useI18n()
  const [isChangelogOpen, setIsChangelogOpen] = useState(false)
  const {
    dataset,
    build,
    activePresetId,
    result,
    ranking,
    additionRanking,
    updateWeapon,
    updateTarget,
    setSkillLevel,
    setSkillUptime,
    applyPreset,
    resetSkills,
    canUndoReset,
    undoResetSkills,
    setGameId,
  } = useBuildTuner()

  const currentWeaponType = resolveWeaponType(
    dataset,
    build.weapon.weaponTypeId,
  )

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header
        currentGame={dataset}
        onChangeGame={setGameId}
      />

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-12 lg:items-start">
        {/* 左カラム: 入力・調整パネル */}
        <div className="space-y-5 lg:col-span-7">
          <WeaponForm
            dataset={dataset}
            weapon={build.weapon}
            target={build.target}
            presets={dataset.presets}
            activePresetId={activePresetId}
            onUpdateWeapon={updateWeapon}
            onUpdateTarget={updateTarget}
            onApplyPreset={applyPreset}
          />
          <SkillPanel
            skills={dataset.skills}
            skillStates={build.skills}
            weaponType={currentWeaponType}
            isElementless={build.weapon.baseElement <= 0}
            onChangeLevel={setSkillLevel}
            onChangeUptime={setSkillUptime}
            onResetSkills={resetSkills}
            canUndoReset={canUndoReset}
            onUndoResetSkills={undoResetSkills}
          />
        </div>

        {/* 右カラム: 期待値サマリー＆引き算ランキング（デスクトップは追従固定） */}
        <aside className="space-y-5 lg:sticky lg:top-5 lg:col-span-5">
          <SummaryCard
            result={result}
            activeSkillCount={ranking.length}
            usesSharpness={currentWeaponType?.usesSharpness !== false}
          />
          <RankingPanel
            subtractionItems={ranking}
            additionItems={additionRanking}
            onChangeSkillLevel={setSkillLevel}
          />
        </aside>
      </main>

      <footer className="mt-6 border-t border-slate-800/80 bg-slate-950/80">
        <div className="mx-auto max-w-7xl px-4 py-4 text-[11px] leading-relaxed text-slate-400 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-slate-300">{t.footerHeading}</p>
            <p className="text-slate-500">{t.footerStorageNote}</p>
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-400">
            <li>{t.footerBullet1}</li>
            <li>{t.footerBullet2}</li>
            <li>{t.footerBullet3}</li>
            <li>{t.footerBullet4}</li>
          </ul>
          <p className="mt-2.5 border-t border-slate-800/70 pt-2 text-[10px] text-slate-500">
            {t.footerDisclaimer}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
            <p className="inline-flex items-center gap-1.5">
              <span>{t.footerAuthorPrefix}</span>
              <a
                href="https://x.com/bogey1301"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footerXLinkAria}
                title="X (@bogey1301)"
                className="inline-flex items-center rounded p-0.5 text-slate-400 transition hover:text-amber-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-3 w-3 fill-current"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </p>
            <button
              type="button"
              onClick={() => setIsChangelogOpen(true)}
              aria-label={formatText(t.changelogLinkAria, {
                version: APP_VERSION,
              })}
              title={formatText(t.changelogUpdatedNote, {
                date: APP_UPDATED_AT,
              })}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/80 px-2 py-0.5 text-[10px] tabular-nums text-slate-400 transition hover:border-amber-500/50 hover:text-amber-200"
            >
              <span className="font-semibold text-slate-300">
                v{APP_VERSION}
              </span>
              <span className="text-slate-600">·</span>
              <span>{t.changelogLink}</span>
            </button>
          </div>
        </div>
      </footer>

      <ChangelogModal
        isOpen={isChangelogOpen}
        entries={CHANGELOG}
        onClose={() => setIsChangelogOpen(false)}
      />
    </div>
  )
}

export default App
