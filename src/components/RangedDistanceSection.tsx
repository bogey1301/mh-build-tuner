import {
  getAvailableRangedAmmoProfiles,
  resolveRangedAmmoProfile,
} from '../core/calculator'
import { BUILD_LIMITS, clamp } from '../core/math'
import type { GameDataset, TargetConditions } from '../core/types'

const DISTANCE_UPTIME_PRESETS = [
  { id: 'low', label: '低め', value: 0.6 },
  { id: 'normal', label: '普通', value: 0.8 },
  { id: 'high', label: '高め', value: 0.95 },
] as const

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
  const criticalDistanceUptime = clamp(
    target.criticalDistanceUptime ?? BUILD_LIMITS.defaultCriticalDistanceUptime,
    BUILD_LIMITS.uptime.min,
    BUILD_LIMITS.uptime.max,
  )
  const criticalDistancePercent = Math.round(criticalDistanceUptime * 100)
  const availableAmmoProfiles = getAvailableRangedAmmoProfiles(
    dataset,
    weaponTypeId,
  )
  const currentAmmoProfile = resolveRangedAmmoProfile(
    dataset,
    weaponTypeId,
    target.rangedAmmoProfileId,
  )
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
          適正距離補正（遠距離武器・斬れ味なし）
        </span>
        <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-300">
          実効物理距離倍率: ×{effectiveDistanceMultiplier.toFixed(2)}
        </span>
      </div>

      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <label
          htmlFor="ranged-ammo-profile"
          className="w-28 shrink-0 text-[11px] text-slate-300"
        >
          メイン弾種 / ビン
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
            適正距離（オレンジ照準）:{' '}
            <span className="font-semibold text-slate-50">×1.0</span>
          </span>
          <span className="text-slate-600">/</span>
          <span
            className={`rounded-md border px-2 py-0.5 tabular-nums ${
              currentAmmoProfile.penaltyTypeLabel === '遠すぎ'
                ? 'border-orange-500/40 bg-orange-500/15 text-orange-200'
                : 'border-slate-600/80 bg-slate-800/90 text-slate-200'
            }`}
          >
            適正距離外（白照準・{currentAmmoProfile.penaltyTypeLabel}）:{' '}
            <span className="font-semibold">
              ×{currentAmmoProfile.outOfRangeMultiplier.toFixed(1)}
            </span>
          </span>
        </div>
      )}

      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] text-slate-400">維持率の目安:</span>
        {DISTANCE_UPTIME_PRESETS.map((preset) => {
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
          className="w-28 shrink-0 text-[11px] text-slate-300"
        >
          適正距離維持率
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
        ※ 射程外（OUT OF RANGE＝0）・弾／ビン固有の威力倍率は対象外です。
      </p>
    </div>
  )
}
