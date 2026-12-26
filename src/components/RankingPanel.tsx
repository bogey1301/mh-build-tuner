import { useState } from 'react'
import type { AdditionRankItem, SubtractionRankItem } from '../core/types'

type RankingTab = 'subtraction' | 'addition'

interface RankingPanelProps {
  readonly subtractionItems: readonly SubtractionRankItem[]
  readonly additionItems: readonly AdditionRankItem[]
  readonly onChangeSkillLevel: (skillId: string, nextLevel: number) => void
}

interface RankingItemRowProps {
  readonly rank: number
  readonly skillName: string
  readonly currentLevel: number
  readonly nextLevel: number
  readonly isHighlighted: boolean
  readonly badgeText: string
  readonly badgeClass: string
  readonly deltaText: string
  readonly nextExpectedValue: number
  readonly barWidth: number
  readonly barClass: string
  readonly actionLabel: string
  readonly actionHoverClass: string
  readonly onAction: () => void
}

/**
 * 低下率（%）に応じたバッジ配色を返す（引き算ランキング）。
 * 信号機カラー「緑（ほぼなし）→ 黄（小）→ 橙（中）→ 赤（大）」で影響度を表す。
 */
function getLossBadgeClass(lossRatePercent: number): string {
  if (lossRatePercent <= 0.2) {
    return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
  }
  if (lossRatePercent <= 1.2) {
    return 'border-amber-500/40 bg-amber-500/15 text-amber-300'
  }
  if (lossRatePercent <= 2.5) {
    return 'border-orange-500/40 bg-orange-500/15 text-orange-300'
  }
  return 'border-rose-500/50 bg-rose-500/20 text-rose-300'
}

function getLossBarClass(lossRatePercent: number): string {
  if (lossRatePercent <= 0.2) {
    return 'bg-emerald-400'
  }
  if (lossRatePercent <= 1.2) {
    return 'bg-amber-400'
  }
  if (lossRatePercent <= 2.5) {
    return 'bg-orange-400'
  }
  return 'bg-rose-500'
}

/**
 * 上昇率（%）に応じたバッジ配色を返す（足し算ランキング）。
 * 伸びが大きいほどエメラルド／シアン、効果が薄いほど落ち着いたスレートにする。
 */
function getGainBadgeClass(gainRatePercent: number): string {
  if (gainRatePercent >= 2.5) {
    return 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
  }
  if (gainRatePercent >= 1.2) {
    return 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
  }
  if (gainRatePercent > 0.2) {
    return 'border-slate-600/80 bg-slate-800/80 text-slate-200'
  }
  return 'border-slate-700/80 bg-slate-900 text-slate-400'
}

function getGainBarClass(gainRatePercent: number): string {
  if (gainRatePercent >= 2.5) {
    return 'bg-emerald-400'
  }
  if (gainRatePercent >= 1.2) {
    return 'bg-cyan-400'
  }
  if (gainRatePercent > 0.2) {
    return 'bg-slate-400'
  }
  return 'bg-slate-600'
}

/**
 * 引き算・足し算の双方で共有するランキング1行分のカード描画。
 */
function RankingItemRow({
  rank,
  skillName,
  currentLevel,
  nextLevel,
  isHighlighted,
  badgeText,
  badgeClass,
  deltaText,
  nextExpectedValue,
  barWidth,
  barClass,
  actionLabel,
  actionHoverClass,
  onAction,
}: RankingItemRowProps) {
  return (
    <li
      className={`rounded-xl border p-3 transition ${
        isHighlighted
          ? 'border-emerald-500/40 bg-emerald-950/20'
          : 'border-slate-800 bg-slate-950/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
              isHighlighted
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {rank}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-slate-100">
                {skillName}
              </span>
              <span className="text-[11px] tabular-nums text-slate-400">
                Lv{currentLevel} → {nextLevel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="text-right">
            <span
              className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeClass}`}
            >
              {badgeText}
            </span>
            <p className="mt-0.5 text-[10px] tabular-nums text-slate-400">
              {deltaText}（→{nextExpectedValue.toFixed(1)}）
            </p>
          </div>
          <button
            type="button"
            onClick={onAction}
            className={`rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 transition ${actionHoverClass}`}
          >
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
        <div
          className={`h-full rounded-full transition-all duration-150 ${barClass}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </li>
  )
}

/**
 * 「引き算（1Lv下げた損失が少ない順）」と「足し算（1Lv上げた伸びが大きい順）」を
 * タブで切り替えられるランキングパネル。
 */
export function RankingPanel({
  subtractionItems,
  additionItems,
  onChangeSkillLevel,
}: RankingPanelProps) {
  const [activeTab, setActiveTab] = useState<RankingTab>('subtraction')

  const maxLossRate = subtractionItems.reduce(
    (max, item) => Math.max(max, item.lossRatePercent),
    0,
  )
  const maxGainRate = additionItems.reduce(
    (max, item) => Math.max(max, item.gainRatePercent),
    0,
  )

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      {/* タブ切替ヘッダー */}
      <div
        role="tablist"
        aria-label="ランキング表示切替"
        className="mb-3.5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'subtraction'}
          onClick={() => setActiveTab('subtraction')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
            activeTab === 'subtraction'
              ? 'bg-slate-800 text-slate-50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>削るおすすめ順</span>
          <span className="rounded-full bg-slate-900/80 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-300">
            {subtractionItems.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'addition'}
          onClick={() => setActiveTab('addition')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
            activeTab === 'addition'
              ? 'bg-slate-800 text-slate-50 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>足すおすすめ順</span>
          <span className="rounded-full bg-slate-900/80 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-300">
            {additionItems.length}
          </span>
        </button>
      </div>

      {activeTab === 'subtraction' ? (
        <div>
          <div className="mb-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p className="text-xs text-slate-400">
                上のスキルほど、1Lv削った際の火力損失が小さい（生存・快適枠への入れ替え候補）
              </p>
              <span className="shrink-0 text-[11px] text-slate-400">
                1Lvダウン時の損失
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                ほぼなし（〜0.2%）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                小（〜1.2%）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                中（〜2.5%）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                大（2.5%超）
              </span>
            </div>
          </div>

          {subtractionItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-8 text-center text-xs text-slate-400">
              発動中のスキルがありません。左のパネルでスキルレベルを上げるとランキングが表示されます。
            </div>
          ) : (
            <ol className="space-y-2">
              {subtractionItems.map((item, index) => (
                <RankingItemRow
                  key={item.skillId}
                  rank={index + 1}
                  skillName={item.skillName}
                  currentLevel={item.currentLevel}
                  nextLevel={item.nextLevel}
                  isHighlighted={index === 0}
                  badgeText={`-${item.lossRatePercent.toFixed(2)}%`}
                  badgeClass={getLossBadgeClass(item.lossRatePercent)}
                  deltaText={item.damageDelta.toFixed(1)}
                  nextExpectedValue={item.nextExpectedValue}
                  barWidth={
                    maxLossRate > 0
                      ? Math.max(2, (item.lossRatePercent / maxLossRate) * 100)
                      : 0
                  }
                  barClass={getLossBarClass(item.lossRatePercent)}
                  actionLabel="1Lv下げる"
                  actionHoverClass="hover:border-amber-400/60 hover:text-amber-200"
                  onAction={() =>
                    onChangeSkillLevel(item.skillId, item.nextLevel)
                  }
                />
              ))}
            </ol>
          )}
        </div>
      ) : (
        <div>
          <div className="mb-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p className="text-xs text-slate-400">
                上のスキルほど、1Lv足した際の火力上昇が大きい（未発動スキルも設定発動率で試算）
              </p>
              <span className="shrink-0 text-[11px] text-slate-400">
                1Lvアップ時の伸び
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                大（+2.5%以上）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                中（+1.2%以上）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                小（+0.2%超）
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                ほぼなし（+0.2%以下）
              </span>
            </div>
          </div>

          {additionItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-8 text-center text-xs text-slate-400">
              すべてのスキルが最大レベルに達しています。
            </div>
          ) : (
            <ol className="space-y-2">
              {additionItems.map((item, index) => (
                <RankingItemRow
                  key={item.skillId}
                  rank={index + 1}
                  skillName={item.skillName}
                  currentLevel={item.currentLevel}
                  nextLevel={item.nextLevel}
                  isHighlighted={index === 0 && item.gainRatePercent > 0}
                  badgeText={`+${item.gainRatePercent.toFixed(2)}%`}
                  badgeClass={getGainBadgeClass(item.gainRatePercent)}
                  deltaText={`+${item.damageDelta.toFixed(1)}`}
                  nextExpectedValue={item.nextExpectedValue}
                  barWidth={
                    maxGainRate > 0
                      ? Math.max(
                          item.gainRatePercent > 0 ? 2 : 0,
                          (item.gainRatePercent / maxGainRate) * 100,
                        )
                      : 0
                  }
                  barClass={getGainBarClass(item.gainRatePercent)}
                  actionLabel="1Lv上げる"
                  actionHoverClass="hover:border-emerald-400/60 hover:text-emerald-200"
                  onAction={() =>
                    onChangeSkillLevel(item.skillId, item.nextLevel)
                  }
                />
              ))}
            </ol>
          )}
        </div>
      )}
    </section>
  )
}
