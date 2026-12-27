import { BUILD_LIMITS, clamp } from '../core/math'
import type {
  AttackBuffPreset,
  TargetConditions,
  WeaponTypeDefinition,
} from '../core/types'
import { NumberInput } from './NumberInput'

/**
 * 初心者向けに代表モーション値（MV）を抽象化したプリセット一覧。
 */
const MOTION_VALUE_PRESETS = [
  { id: 'light', label: '手数重視', weapons: '双剣・片手・弓等', value: 20 },
  { id: 'balanced', label: 'バランス', weapons: '太刀・ランス等', value: 35 },
  { id: 'heavy', label: '重撃寄り', weapons: 'ハンマー・チャアク等', value: 55 },
  { id: 'ultra_heavy', label: '一撃重視', weapons: '大剣等', value: 85 },
] as const

/**
 * 物理・属性肉質の個別3段階プリセット。
 */
const RAW_HITZONE_PRESETS = [
  { id: 'hard', label: '硬め', note: '非弱点寄り', value: 35 },
  { id: 'normal', label: '標準', note: '弱点ライン', value: 45 },
  { id: 'soft', label: '柔らかめ', note: '弱点部位', value: 60 },
] as const

const ELEMENT_HITZONE_PRESETS = [
  { id: 'low', label: '通りにくい', value: 10 },
  { id: 'mid', label: 'ふつう', value: 20 },
  { id: 'high', label: '通りやすい', value: 30 },
] as const

/**
 * 物理・属性肉質をまとめて設定できる代表パターン。
 * 個別3段階プリセットの値と揃えて、選択状態の連動を分かりやすくしている。
 */
const HITZONE_ARCHETYPES = [
  {
    id: 'balanced',
    label: '標準的な弱点',
    note: '物理・属性バランス',
    rawHitzone: 45,
    elementHitzone: 20,
  },
  {
    id: 'element_weak',
    label: '属性が通りやすい',
    note: '属性武器が映える相手',
    rawHitzone: 45,
    elementHitzone: 30,
  },
  {
    id: 'raw_weak',
    label: '物理寄り・属性渋め',
    note: '物理優先になりやすい',
    rawHitzone: 60,
    elementHitzone: 10,
  },
  {
    id: 'hard',
    label: '硬め・非弱点寄り',
    note: '弾かれにくい硬い部位',
    rawHitzone: 35,
    elementHitzone: 20,
  },
] as const

interface TargetConditionsSectionProps {
  readonly target: TargetConditions
  readonly currentWeaponType?: WeaponTypeDefinition
  readonly isElementless: boolean
  readonly attackBuffPresets: readonly AttackBuffPreset[]
  readonly onUpdateTarget: (patch: Partial<TargetConditions>) => void
}

/**
 * 攻撃スタイル（モーション値）・肉質条件および
 * 上級者向け詳細設定（傷口ボーナス・一時バフ）を扱うセクション。
 */
export function TargetConditionsSection({
  target,
  currentWeaponType,
  isElementless,
  attackBuffPresets,
  onUpdateTarget,
}: TargetConditionsSectionProps) {
  const woundUptime = clamp(
    target.woundUptime ?? 0,
    BUILD_LIMITS.uptime.min,
    BUILD_LIMITS.uptime.max,
  )
  const woundPercent = Math.round(woundUptime * 100)
  const bonusAttackFlat = Math.max(0, target.bonusAttackFlat ?? 0)
  const totalBuffPresetBonus = attackBuffPresets.reduce(
    (sum, chip) => sum + chip.bonus,
    0,
  )

  const isCustomHitzone =
    !RAW_HITZONE_PRESETS.some((p) => p.value === target.rawHitzone) ||
    (!ELEMENT_HITZONE_PRESETS.some((p) => p.value === target.elementHitzone) &&
      !isElementless)

  const matchedMotionPreset = MOTION_VALUE_PRESETS.find(
    (preset) => preset.value === target.motionValue,
  )
  const matchedRawPreset = RAW_HITZONE_PRESETS.find(
    (preset) => preset.value === target.rawHitzone,
  )
  const matchedElementPreset = ELEMENT_HITZONE_PRESETS.find(
    (preset) => preset.value === target.elementHitzone,
  )
  const summaryMotionLabel =
    matchedMotionPreset?.label ?? `MV ${target.motionValue}`
  const summaryRawLabel = matchedRawPreset?.label ?? `${target.rawHitzone}`
  const summaryElementLabel =
    matchedElementPreset?.label ?? `${target.elementHitzone}`

  return (
    <>
      <details className="group/conditions mt-4 rounded-xl border border-slate-800/80 bg-slate-950/50 p-3.5">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-200 transition hover:text-slate-50">
          <span>
            <span className="inline-block transition group-open/conditions:rotate-90">
              ▸
            </span>{' '}
            攻撃スタイル・肉質条件
          </span>
          <span className="rounded bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            {summaryMotionLabel} · 物理:{summaryRawLabel}
            {!isElementless ? ` / 属性:${summaryElementLabel}` : ''}
          </span>
        </summary>

        <div className="mt-3 border-t border-slate-800/80 pt-3">
          <p className="mb-2.5 text-[11px] text-slate-400">
            物理と属性のダメージ比率を決める目安
          </p>

        {/* 抽象化された攻撃スタイル（代表モーション値）選択 */}
        <div className="mb-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-300">
              攻撃スタイル（武器種切替で自動選択）
            </span>
            <div className="flex items-center gap-2">
              {!MOTION_VALUE_PRESETS.some(
                (preset) => preset.value === target.motionValue,
              ) && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] tabular-nums text-amber-300">
                  カスタム（MV {target.motionValue}）
                </span>
              )}
              {currentWeaponType?.defaultMotionValue !== undefined &&
                target.motionValue !== currentWeaponType.defaultMotionValue && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTarget({
                        motionValue: currentWeaponType.defaultMotionValue,
                      })
                    }
                    className="text-[10px] font-medium text-amber-300 underline decoration-amber-400/50 underline-offset-2 transition hover:text-amber-200"
                  >
                    {currentWeaponType.label}の既定に戻す
                  </button>
                )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {MOTION_VALUE_PRESETS.map((preset) => {
              const isSelected = preset.value === target.motionValue
              const isDefaultForWeapon =
                preset.value === currentWeaponType?.defaultMotionValue
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={`代表モーション値（MV）目安: ${preset.value}`}
                  onClick={() => onUpdateTarget({ motionValue: preset.value })}
                  className={`rounded-lg border px-2.5 py-2 text-left transition ${
                    isSelected
                      ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700/80 bg-slate-900 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold">{preset.label}</span>
                    {isDefaultForWeapon && (
                      <span className="rounded bg-slate-800/90 px-1 py-0.5 text-[9px] font-medium text-slate-300">
                        既定
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {preset.weapons}
                  </div>
                </button>
              )
            })}
          </div>

          <details className="group mt-2">
            <summary className="cursor-pointer list-none text-[11px] text-slate-400 transition hover:text-slate-200">
              <span className="inline-block transition group-open:rotate-90">
                ▸
              </span>{' '}
              モーション値を数値で微調整（現在 MV {target.motionValue}）
            </summary>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2">
              <label
                htmlFor="motion-value"
                className="shrink-0 text-[11px] font-medium text-slate-300"
              >
                代表モーション値（MV）
              </label>
              <NumberInput
                id="motion-value"
                min={BUILD_LIMITS.motionValue.min}
                max={BUILD_LIMITS.motionValue.max}
                step={1}
                value={target.motionValue}
                onCommit={(nextValue) =>
                  onUpdateTarget({ motionValue: nextValue })
                }
                className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-100 focus:border-amber-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">
                低いほど属性寄り、高いほど物理寄り
              </span>
            </div>
          </details>
        </div>

        {/* 肉質の抽象化（代表パターン＋個別3段階ボタン＋折りたたみ数値微調整） */}
        <div className="space-y-3 border-t border-slate-800/80 pt-3">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-300">
                想定相手の代表パターン
              </span>
              {isCustomHitzone && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] tabular-nums text-amber-300">
                  カスタム（物理 {target.rawHitzone} / 属性{' '}
                  {target.elementHitzone}）
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {HITZONE_ARCHETYPES.map((archetype) => {
                const isSelected =
                  archetype.rawHitzone === target.rawHitzone &&
                  archetype.elementHitzone === target.elementHitzone
                return (
                  <button
                    key={archetype.id}
                    type="button"
                    title={`物理肉質 ${archetype.rawHitzone} / 属性肉質 ${archetype.elementHitzone}`}
                    onClick={() =>
                      onUpdateTarget({
                        rawHitzone: archetype.rawHitzone,
                        elementHitzone: archetype.elementHitzone,
                      })
                    }
                    className={`rounded-lg border px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700/80 bg-slate-900 text-slate-200 hover:border-slate-600 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {archetype.label}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-400">
                      {archetype.note}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 物理・属性 個別3段階ボタン */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[11px] font-medium text-slate-300">
                物理肉質
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {RAW_HITZONE_PRESETS.map((preset) => {
                  const isSelected = preset.value === target.rawHitzone
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={`物理肉質 ${preset.value}（${preset.note}）`}
                      onClick={() =>
                        onUpdateTarget({ rawHitzone: preset.value })
                      }
                      className={`rounded-lg border px-2 py-1.5 text-center transition ${
                        isSelected
                          ? 'border-slate-300/80 bg-slate-200/15 text-slate-100'
                          : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        {preset.label}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className={isElementless ? 'opacity-50' : ''}>
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium text-violet-300">
                  属性肉質
                </span>
                {isElementless && (
                  <span className="text-[10px] text-slate-400">
                    無属性のため未使用
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ELEMENT_HITZONE_PRESETS.map((preset) => {
                  const isSelected = preset.value === target.elementHitzone
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isElementless}
                      title={`属性肉質 ${preset.value}`}
                      onClick={() =>
                        onUpdateTarget({ elementHitzone: preset.value })
                      }
                      className={`rounded-lg border px-2 py-1.5 text-center transition disabled:cursor-not-allowed ${
                        isSelected && !isElementless
                          ? 'border-violet-400/80 bg-violet-500/20 text-violet-200'
                          : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800 disabled:hover:border-slate-700/80 disabled:hover:bg-slate-900'
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        {preset.label}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* 上級者向け: 肉質数値の微調整 */}
          <details className="group">
            <summary className="cursor-pointer list-none text-[11px] text-slate-400 transition hover:text-slate-200">
              <span className="inline-block transition group-open:rotate-90">
                ▸
              </span>{' '}
              肉質を数値で微調整（現在 物理 {target.rawHitzone} / 属性{' '}
              {target.elementHitzone}）
            </summary>
            <div className="mt-2 grid gap-3 rounded-lg border border-slate-800/80 bg-slate-900/70 p-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="raw-hitzone"
                  className="mb-1 block text-[11px] font-medium text-slate-300"
                >
                  物理肉質（{BUILD_LIMITS.rawHitzone.min}〜
                  {BUILD_LIMITS.rawHitzone.max}）
                </label>
                <NumberInput
                  id="raw-hitzone"
                  min={BUILD_LIMITS.rawHitzone.min}
                  max={BUILD_LIMITS.rawHitzone.max}
                  step={5}
                  value={target.rawHitzone}
                  onCommit={(nextValue) =>
                    onUpdateTarget({ rawHitzone: nextValue })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-100 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="element-hitzone"
                  className="mb-1 block text-[11px] font-medium text-violet-300"
                >
                  属性肉質（{BUILD_LIMITS.elementHitzone.min}〜
                  {BUILD_LIMITS.elementHitzone.max}）
                </label>
                <NumberInput
                  id="element-hitzone"
                  min={BUILD_LIMITS.elementHitzone.min}
                  max={BUILD_LIMITS.elementHitzone.max}
                  step={5}
                  value={target.elementHitzone}
                  onCommit={(nextValue) =>
                    onUpdateTarget({ elementHitzone: nextValue })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-violet-200 focus:border-violet-400 focus:outline-none"
                />
              </div>
            </div>
          </details>
        </div>
        </div>
      </details>

      {/* 上級者向け詳細設定（既定は折りたたみ） */}
      <details className="group mt-4 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-300 transition hover:text-slate-100">
          <span>
            <span className="inline-block transition group-open:rotate-90">
              ▸
            </span>{' '}
            上級者向け詳細設定（傷口ボーナス・一時バフ）
          </span>
          {(woundPercent > 0 || bonusAttackFlat > 0) && (
            <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-amber-300">
              適用中:
              {woundPercent > 0 ? ` 傷口${woundPercent}%` : ''}
              {bonusAttackFlat > 0 ? ` バフ+${bonusAttackFlat}` : ''}
            </span>
          )}
        </summary>

        <div className="mt-3 space-y-4 border-t border-slate-800/80 pt-3">
          {/* 弱点特効・傷口攻撃率 */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-200">
                傷口攻撃率（弱点特効の追加会心 +3〜+20%）
              </span>
              <span className="text-[10px] text-slate-400">
                弱点特効発動時のうち傷口を殴る割合
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                aria-label="傷口攻撃率"
                type="range"
                min={0}
                max={100}
                step={5}
                value={woundPercent}
                onChange={(e) =>
                  onUpdateTarget({ woundUptime: Number(e.target.value) / 100 })
                }
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400"
              />
              <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-100">
                {woundPercent}%
              </span>
            </div>
          </div>

          {/* 一時バフ加算（基礎攻撃力） */}
          <div className="border-t border-slate-800/80 pt-3">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="bonus-attack-flat"
                className="text-[11px] font-medium text-slate-200"
              >
                一時バフ加算合計（基礎攻撃力）
              </label>
              <span className="text-[10px] text-slate-400">
                食事・狩猟笛旋律等も含めて直接入力可
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <NumberInput
                id="bonus-attack-flat"
                min={BUILD_LIMITS.bonusAttackFlat.min}
                max={BUILD_LIMITS.bonusAttackFlat.max}
                step={1}
                value={bonusAttackFlat}
                onCommit={(nextValue) =>
                  onUpdateTarget({ bonusAttackFlat: nextValue })
                }
                className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-100 focus:border-amber-400 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {attackBuffPresets.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() =>
                      onUpdateTarget({
                        bonusAttackFlat: Math.min(
                          BUILD_LIMITS.bonusAttackFlat.max,
                          bonusAttackFlat + chip.bonus,
                        ),
                      })
                    }
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-medium tabular-nums text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
                  >
                    +{chip.bonus} {chip.label}
                  </button>
                ))}
                {totalBuffPresetBonus > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTarget({ bonusAttackFlat: totalBuffPresetBonus })
                    }
                    className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold tabular-nums text-amber-300 transition hover:bg-amber-500/20"
                  >
                    全部のせ +{totalBuffPresetBonus}
                  </button>
                )}
                {bonusAttackFlat > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateTarget({ bonusAttackFlat: 0 })}
                    className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-medium text-slate-400 transition hover:border-slate-500 hover:text-slate-200"
                  >
                    クリア
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </details>
    </>
  )
}
