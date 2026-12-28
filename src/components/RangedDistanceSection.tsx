import {
  getAvailableRangedAmmoProfiles,
  resolveRangedAmmoProfile,
} from '../core/calculator'
import { BUILD_LIMITS, clamp } from '../core/math'
import type { GameDataset, TargetConditions } from '../core/types'
import { formatText, localizeRangedProfile, useI18n } from '../i18n'

interface RangedDistanceSectionProps {
  readonly dataset: GameDataset
  readonly weaponTypeId: string
  readonly target: TargetConditions
  readonly onUpdateTarget: (patch: Partial<TargetConditions>) => void
}

/**
 * 遠距離武器（斬れ味なし）向けの適正距離補正設定セクション。
 * メイン弾種／ビンの選択と維持率（目安ボタン＋5%刻みスライダー）を扱う。
 */
export function RangedDistanceSection({
  dataset,
  weaponTypeId,
  target,
  onUpdateTarget,
}: RangedDistanceSectionProps) {
  const { locale, t } = useI18n()
  const distanceUptimePresets = [
    { id: 'low', label: t.distanceLow, value: 0.6 },
    { id: 'normal', label: t.distanceNormal, value: 0.8 },
    { id: 'high', label: t.distanceHigh, value: 0.95 },
  ] as const

  const criticalDistanceUptime = clamp(
    target.criticalDistanceUptime ?? BUILD_LIMITS.defaultCriticalDistanceUptime,
    BUILD_LIMITS.uptime.min,
    BUILD_LIMITS.uptime.max,
  )
  const criticalDistancePercent = Math.round(criticalDistanceUptime * 100)
  const availableAmmoProfiles = getAvailableRangedAmmoProfiles(
    dataset,
    weaponTypeId,
  ).map((p) => localizeRangedProfile(p, locale))
  const rawCurrentAmmoProfile = resolveRangedAmmoProfile(
    dataset,
    weaponTypeId,
    target.rangedAmmoProfileId,
  )
  const currentAmmoProfile = rawCurrentAmmoProfile
    ? localizeRangedProfile(rawCurrentAmmoProfile, locale)
    : undefined
  const isTooFarPenalty = rawCurrentAmmoProfile?.penaltyTypeLabel === '遠すぎ'
  const outOfRangeMultiplier = clamp(
    currentAmmoProfile?.outOfRangeMultiplier ?? 1,
    0,
    1,
  )
  const hasCloseRangePenalty = outOfRangeMultiplier < 1
  const effectiveDistanceMultiplier =
    criticalDistanceUptime * 1 +
    (1 - criticalDistanceUptime) * outOfRangeMultiplier

  return (
    <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-200">
          {t.rangedTitle}
        </span>
        <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-300">
          {t.effectiveDistanceMultiplier}: ×
          {effectiveDistanceMultiplier.toFixed(2)}
        </span>
      </div>

      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <label
          htmlFor="ranged-ammo-profile"
          className="w-32 shrink-0 text-[11px] text-slate-300"
        >
          {t.mainAmmoLabel}
        </label>
        <select
          id="ranged-ammo-profile"
          value={currentAmmoProfile?.id ?? ''}
          onChange={(e) =>
            onUpdateTarget({ rangedAmmoProfileId: e.target.value })
          }
          className="min-w-36 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:border-amber-400 focus:outline-none"
        >
          {availableAmmoProfiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.label}
            </option>
          ))}
        </select>
      </div>

      {currentAmmoProfile && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 tabular-nums text-slate-200">
            {t.criticalDistanceBadge}:{' '}
            <span className="font-semibold text-slate-50">×1.0</span>
          </span>
          <span className="text-slate-600">/</span>
          <span
            className={`rounded-md border px-2 py-0.5 tabular-nums ${
              isTooFarPenalty
                ? 'border-orange-500/40 bg-orange-500/15 text-orange-200'
                : 'border-slate-600/80 bg-slate-800/90 text-slate-200'
            }`}
          >
            {formatText(t.outOfRangeBadge, {
              penalty: currentAmmoProfile.penaltyTypeLabel,
            })}
            :{' '}
            <span className="font-semibold">
              ×{currentAmmoProfile.outOfRangeMultiplier.toFixed(1)}
            </span>
          </span>
        </div>
      )}

      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] text-slate-400">
          {t.distancePresetLabel}
        </span>
        {distanceUptimePresets.map((preset) => {
          const isSelected =
            hasCloseRangePenalty &&
            Math.abs(criticalDistanceUptime - preset.value) < 0.005
          return (
            <button
              key={preset.id}
              type="button"
              disabled={!hasCloseRangePenalty}
              onClick={() =>
                onUpdateTarget({ criticalDistanceUptime: preset.value })
              }
              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {preset.label}（{Math.round(preset.value * 100)}%）
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-3">
        <label
          htmlFor="critical-distance-uptime"
          className="w-32 shrink-0 text-[11px] text-slate-300"
        >
          {t.distanceUptimeLabel}
        </label>
        <input
          id="critical-distance-uptime"
          type="range"
          min={0}
          max={100}
          step={5}
          disabled={!hasCloseRangePenalty}
          value={hasCloseRangePenalty ? criticalDistancePercent : 100}
          onChange={(e) =>
            onUpdateTarget({
              criticalDistanceUptime: Number(e.target.value) / 100,
            })
          }
          className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        />
        <span
          className={`w-10 shrink-0 text-right text-xs font-semibold tabular-nums ${
            hasCloseRangePenalty ? 'text-slate-100' : 'text-slate-500'
          }`}
        >
          {hasCloseRangePenalty ? `${criticalDistancePercent}%` : '—'}
        </span>
      </div>

      <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
        {currentAmmoProfile?.note}
        <br />
        {t.distanceFootnote}
      </p>
    </div>
  )
}
