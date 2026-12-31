import { useState } from 'react'
import type {
  AdditionRankItem,
  SkillCategory,
  SubtractionRankItem,
} from '../core/types'
import { formatText, localizeSkillName, useI18n } from '../i18n'

type RankingTab = 'subtraction' | 'addition'

/** ランキングの初期表示件数（残りは「すべて表示」で展開） */
const DEFAULT_VISIBLE_COUNT = 8

interface RankingPanelProps {
  readonly subtractionItems: readonly SubtractionRankItem[]
  readonly additionItems: readonly AdditionRankItem[]
  readonly onChangeSkillLevel: (skillId: string, nextLevel: number) => void
}

interface RankingItemRowProps {
  readonly rank: number
  readonly skillName: string
  readonly category?: SkillCategory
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
  category,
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
  const { t } = useI18n()
  return (
    <li
      className={`rounded-xl border px-3 py-2 transition ${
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
              {category === 'series' && (
                <span className="shrink-0 rounded border border-violet-500/40 bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-violet-300">
                  {t.categorySeriesBadge}
                </span>
              )}
              {category === 'group' && (
                <span className="shrink-0 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                  {t.categoryGroupBadge}
                </span>
              )}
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

      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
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
  const { locale, t } = useI18n()
  const [activeTab, setActiveTab] = useState<RankingTab>('subtraction')
  const [showAllByTab, setShowAllByTab] = useState<
    Readonly<Record<RankingTab, boolean>>
  >({
    subtraction: false,
    addition: false,
  })

  const maxLossRate = subtractionItems.reduce(
    (max, item) => Math.max(max, item.lossRatePercent),
    0,
  )
  const maxGainRate = additionItems.reduce(
    (max, item) => Math.max(max, item.gainRatePercent),
    0,
  )

  const toggleShowAll = (tab: RankingTab) => {
    setShowAllByTab((prev) => ({
      ...prev,
      [tab]: !prev[tab],
    }))
  }

  const visibleSubtractionItems = showAllByTab.subtraction
    ? subtractionItems
    : subtractionItems.slice(0, DEFAULT_VISIBLE_COUNT)
  const hiddenSubtractionCount =
    subtractionItems.length - visibleSubtractionItems.length

  const visibleAdditionItems = showAllByTab.addition
    ? additionItems
    : additionItems.slice(0, DEFAULT_VISIBLE_COUNT)
  const hiddenAdditionCount =
    additionItems.length - visibleAdditionItems.length

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      {/* タブ切替ヘッダー */}
      <div
        role="tablist"
        aria-label={t.rankingAria}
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
          <span>{t.tabCut}</span>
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
          <span>{t.tabAdd}</span>
          <span className="rounded-full bg-slate-900/80 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-300">
            {additionItems.length}
          </span>
        </button>
      </div>

      {activeTab === 'subtraction' ? (
        <div>
          <div className="mb-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p className="text-xs text-slate-400">{t.cutLead}</p>
              <span className="shrink-0 text-[11px] text-slate-400">
                {t.cutRightLabel}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {t.cutLegendNone}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {t.cutLegendSmall}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                {t.cutLegendMid}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                {t.cutLegendLarge}
              </span>
            </div>
          </div>

          {subtractionItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-8 text-center text-xs text-slate-400">
              {t.cutEmpty}
            </div>
          ) : (
            <>
              <ol className="space-y-1.5">
                {visibleSubtractionItems.map((item, index) => (
                  <RankingItemRow
                    key={item.skillId}
                    rank={index + 1}
                    skillName={localizeSkillName(
                      item.skillId,
                      item.skillName,
                      locale,
                    )}
                    category={item.category}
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
                    actionLabel={t.cutAction}
                    actionHoverClass="hover:border-amber-400/60 hover:text-amber-200"
                    onAction={() =>
                      onChangeSkillLevel(item.skillId, item.nextLevel)
                    }
                  />
                ))}
              </ol>
              {subtractionItems.length > DEFAULT_VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => toggleShowAll('subtraction')}
                  className="mt-2.5 w-full rounded-lg border border-slate-800 bg-slate-950/70 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800/70 hover:text-slate-100"
                >
                  {showAllByTab.subtraction
                    ? formatText(t.rankingShowTop, {
                        count: DEFAULT_VISIBLE_COUNT,
                      })
                    : formatText(t.rankingShowAll, {
                        count: hiddenSubtractionCount,
                      })}
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div>
          <div className="mb-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p className="text-xs text-slate-400">{t.addLead}</p>
              <span className="shrink-0 text-[11px] text-slate-400">
                {t.addRightLabel}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {t.addLegendLarge}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                {t.addLegendMid}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                {t.addLegendSmall}
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-600" />
                {t.addLegendNone}
              </span>
            </div>
          </div>

          {additionItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-8 text-center text-xs text-slate-400">
              {t.addEmpty}
            </div>
          ) : (
            <>
              <ol className="space-y-1.5">
                {visibleAdditionItems.map((item, index) => (
                  <RankingItemRow
                    key={item.skillId}
                    rank={index + 1}
                    skillName={localizeSkillName(
                      item.skillId,
                      item.skillName,
                      locale,
                    )}
                    category={item.category}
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
                    actionLabel={t.addAction}
                    actionHoverClass="hover:border-emerald-400/60 hover:text-emerald-200"
                    onAction={() =>
                      onChangeSkillLevel(item.skillId, item.nextLevel)
                    }
                  />
                ))}
              </ol>
              {additionItems.length > DEFAULT_VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => toggleShowAll('addition')}
                  className="mt-2.5 w-full rounded-lg border border-slate-800 bg-slate-950/70 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800/70 hover:text-slate-100"
                >
                  {showAllByTab.addition
                    ? formatText(t.rankingShowTop, {
                        count: DEFAULT_VISIBLE_COUNT,
                      })
                    : formatText(t.rankingShowAll, {
                        count: hiddenAdditionCount,
                      })}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
