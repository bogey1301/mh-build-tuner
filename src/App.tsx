import { Header } from './components/Header'
import { RankingPanel } from './components/RankingPanel'
import { SkillPanel } from './components/SkillPanel'
import { SummaryCard } from './components/SummaryCard'
import { WeaponForm } from './components/WeaponForm'
import { resolveWeaponType } from './core/calculator'
import { useBuildTuner } from './hooks/useBuildTuner'

/**
 * アプリ全体のルートコンポーネント（1画面完結のビルド調整レイアウト）。
 * 状態管理と計算は useBuildTuner に委譲し、各コンポーネントへ Props として渡す。
 */
function App() {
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
            <p className="font-semibold text-slate-300">計算の前提・免責</p>
            <p className="text-slate-500">
              入力内容はブラウザの localStorage に自動保存されます
            </p>
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-400">
            <li>
              条件付きスキル同士は独立に発動するとみなし、ON/OFF の全組み合わせを確率加重平均しています（会心率 100% 超過ロスは物理・属性双方へ反映）。
            </li>
            <li>
              弱点特効は既定で有効部位（肉質 45 以上）の会心率のみを反映し、傷口ボーナス（+3〜+20%）と一時バフ（護符・鬼人薬G・種・粉塵等）は「上級者向け詳細設定」から任意で加算できます。
            </li>
            <li>
              連撃は 5 回継続ヒット時の数値を使用し、属性値の上限（キャップ）は未考慮です。
            </li>
            <li>
              遠距離武器（ライトボウガン・ヘビィボウガン・弓）では斬れ味補正を 1.00 固定とし、散弾・接撃ビンは遠すぎ（白照準）、その他は近すぎ（白照準）の物理減衰のみ適用します（射程外 OUT OF RANGE・弾／ビン固有倍率は対象外）。
            </li>
          </ul>
          <p className="mt-2.5 border-t border-slate-800/70 pt-2 text-[10px] text-slate-500">
            非公式ファンメイドツールです。「モンスターハンター」「モンハン」は株式会社カプコンの登録商標です。公式非公開の計算式・補正値・武器種グループ分け・一時バフ加算値・距離補正の扱い等は、一般的な公開・検証情報をもとに独自整理した目安・近似仕様であり、アップデート等で実仕様と異なる場合があります（確認中: Steam 版 Ver. 1.043.00.00 時点）。
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
            <p className="inline-flex items-center gap-1.5">
              <span>制作・管理：bogey1301</span>
              <a
                href="https://x.com/bogey1301"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="bogey1301 の X プロフィールを開く"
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
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
