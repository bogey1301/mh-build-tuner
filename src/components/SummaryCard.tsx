import type { ExpectedValueResult } from '../core/types'
import { formatText, useI18n } from '../i18n'

interface SummaryCardProps {
  readonly result: ExpectedValueResult
  readonly activeSkillCount: number
  readonly usesSharpness: boolean
}

/**
 * 現在のビルドの1ヒット総合期待値（物理＋属性）と内訳を表示するサマリーカード。
 */
export function SummaryCard({
  result,
  activeSkillCount,
  usesSharpness,
}: SummaryCardProps) {
  const { t } = useI18n()
  const affinityBarWidth = Math.min(100, Math.max(0, result.effectiveAffinity))
  const rawShare =
    result.expectedValue > 0
      ? (result.rawExpectedDamage / result.expectedValue) * 100
      : 100
  const elementShare =
    result.expectedValue > 0
      ? (result.elementExpectedDamage / result.expectedValue) * 100
      : 0

  return (
    <section className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 p-5 shadow-lg shadow-black/20">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium tracking-wide text-amber-300/90">
            {t.summaryTitle}
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums text-slate-50">
            {result.expectedValue.toFixed(1)}
          </p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium tabular-nums text-slate-300">
          {formatText(t.activeSkillsBadge, { count: activeSkillCount })}
        </span>
      </div>

      {/* 物理 / 属性 内訳バー（信号機カラーを避けた分類色: 物理=シルバー / 属性=バイオレット） */}
      <div className="mt-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px] tabular-nums">
          <span className="font-medium text-slate-200">
            {t.rawLabel} {result.rawExpectedDamage.toFixed(1)}（
            {rawShare.toFixed(0)}%）
          </span>
          <span className="font-medium text-violet-300">
            {t.elementLabel} {result.elementExpectedDamage.toFixed(1)}（
            {elementShare.toFixed(0)}%）
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-slate-200 transition-all duration-150"
            style={{ width: `${rawShare}%` }}
          />
          <div
            className="h-full bg-violet-400 transition-all duration-150"
            style={{ width: `${elementShare}%` }}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <p className="text-[11px] text-slate-400">{t.avgAttackLabel}</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-slate-100">
            {result.effectiveAttack.toFixed(1)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <p className="text-[11px] text-violet-300/90">{t.avgElementLabel}</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-violet-200">
            {result.effectiveElement.toFixed(0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <p className="text-[11px] text-slate-400">{t.avgAffinityLabel}</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-slate-100">
            {result.effectiveAffinity.toFixed(1)}%
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-slate-200 transition-all duration-150"
              style={{ width: `${affinityBarWidth}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <p className="text-[11px] text-slate-400">{t.critMultLabel}</p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-100">
            ×{result.criticalMultiplier.toFixed(2)}
            <span className="mx-1 text-slate-600">/</span>
            <span className="text-violet-200">
              ×{result.criticalElementMultiplier.toFixed(2)}
            </span>
          </p>
          <p className="mt-1 text-[10px] tabular-nums text-slate-400">
            {usesSharpness
              ? formatText(t.sharpnessSummary, {
                  raw: result.sharpnessMultiplier.toFixed(2),
                  elem: result.elementSharpnessMultiplier.toFixed(2),
                })
              : formatText(t.distanceSummary, {
                  dist: result.distanceMultiplier.toFixed(2),
                })}
          </p>
        </div>
      </div>

      <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>{t.summaryFooterNote}</span>
        <span className="tabular-nums text-slate-300">
          {t.rawEffectiveLabel} {result.rawEffectiveValue.toFixed(1)}
        </span>
      </p>
    </section>
  )
}
