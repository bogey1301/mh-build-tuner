import { useState } from 'react'
import { resolveWeaponType } from '../core/calculator'
import { BUILD_LIMITS } from '../core/math'
import type {
  BuildPreset,
  GameDataset,
  TargetConditions,
  WeaponStats,
} from '../core/types'
import { NumberInput } from './NumberInput'
import { RangedDistanceSection } from './RangedDistanceSection'
import { TargetConditionsSection } from './TargetConditionsSection'
import {
  localizePreset,
  localizeSharpnessLabel,
  localizeWeaponTypeLabel,
  useI18n,
} from '../i18n'

interface WeaponFormProps {
  readonly dataset: GameDataset
  readonly weapon: WeaponStats
  readonly target: TargetConditions
  readonly presets: readonly BuildPreset[]
  readonly activePresetId: string | null
  readonly onUpdateWeapon: (patch: Partial<WeaponStats>) => void
  readonly onUpdateTarget: (patch: Partial<TargetConditions>) => void
  readonly onApplyPreset: (preset: BuildPreset) => void
}

/**
 * 斬れ味IDに応じたゲージ風カラークラスを返す。
 */
function getSharpnessDotClass(sharpnessId: string): string {
  switch (sharpnessId) {
    case 'white':
      return 'bg-slate-100 ring-1 ring-slate-300/60'
    case 'blue':
      return 'bg-sky-400'
    case 'green':
      return 'bg-emerald-400'
    case 'yellow':
      return 'bg-yellow-300'
    case 'orange':
      return 'bg-orange-400'
    case 'red':
      return 'bg-rose-500'
    default:
      return 'bg-slate-400'
  }
}

/**
 * 武器種・武器ステータス（攻撃・会心・属性・斬れ味／適正距離）および
 * 想定条件（攻撃スタイル・肉質・上級者向け詳細）を束ねるパネル。
 */
export function WeaponForm({
  dataset,
  weapon,
  target,
  presets,
  activePresetId,
  onUpdateWeapon,
  onUpdateTarget,
  onApplyPreset,
}: WeaponFormProps) {
  const { locale, t } = useI18n()
  const [lastElement, setLastElement] = useState(() =>
    weapon.baseElement > 0 ? weapon.baseElement : 300,
  )
  const [useDisplayedAttack, setUseDisplayedAttack] = useState(false)

  const isElementless = weapon.baseElement <= 0
  const currentWeaponType = resolveWeaponType(dataset, weapon.weaponTypeId)
  const attackBloat = currentWeaponType?.attackBloatMultiplier ?? 1
  const usesSharpness = currentWeaponType?.usesSharpness !== false

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      <h2 className="mb-3.5 text-sm font-semibold text-slate-100">
        {t.weaponStatusTitle}
      </h2>

      {/* サンプルテンプレート読込（武器種ごと一括切替） */}
      {presets.length > 0 && (
        <div className="mb-3.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2">
          <span className="mr-1 text-[11px] font-medium text-slate-400">
            {t.templatesLabel}
          </span>
          {presets.map((preset) => {
            const localized = localizePreset(preset, locale)
            const isActive = preset.id === activePresetId
            return (
              <button
                key={preset.id}
                type="button"
                title={localized.description}
                onClick={() => onApplyPreset(preset)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                }`}
              >
                {localized.name}
              </button>
            )
          })}
        </div>
      )}

      {/* 武器種セレクター */}
      <div className="mb-3.5 flex items-center gap-2.5">
        <label
          htmlFor="weapon-type"
          className="text-xs font-medium text-slate-300"
        >
          {t.weaponTypeLabel}
        </label>
        <select
          id="weapon-type"
          value={currentWeaponType?.id ?? weapon.weaponTypeId}
          onChange={(e) => onUpdateWeapon({ weaponTypeId: e.target.value })}
          className="rounded-lg border border-amber-500/40 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-amber-200 focus:border-amber-400 focus:outline-none"
        >
          {dataset.weaponTypes.map((weaponType) => (
            <option key={weaponType.id} value={weaponType.id}>
              {localizeWeaponTypeLabel(weaponType, locale, weaponType.label)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-3">
        <div>
          <div className="mb-1.5 flex min-h-[22px] items-center justify-between gap-2">
            <label
              htmlFor="base-attack"
              className="block text-xs font-medium text-slate-300"
            >
              {useDisplayedAttack ? t.displayedAttackLabel : t.baseAttackLabel}
            </label>
            {attackBloat > 1 && (
              <button
                type="button"
                aria-pressed={useDisplayedAttack}
                onClick={() => setUseDisplayedAttack((prev) => !prev)}
                className={`rounded border px-1.5 py-0.5 text-[10px] font-medium transition ${
                  useDisplayedAttack
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                }`}
              >
                {useDisplayedAttack
                  ? t.usingDisplayedAttack
                  : t.convertFromDisplayed}
              </button>
            )}
          </div>
          {useDisplayedAttack && attackBloat > 1 ? (
            <>
              <NumberInput
                id="base-attack"
                min={BUILD_LIMITS.baseAttack.min}
                max={Math.round(BUILD_LIMITS.baseAttack.max * attackBloat)}
                step={10}
                value={Math.round(weapon.baseAttack * attackBloat)}
                onCommit={(nextDisplayed) =>
                  onUpdateWeapon({
                    baseAttack: Math.round(nextDisplayed / attackBloat),
                  })
                }
                className="w-full rounded-lg border border-amber-500/50 bg-slate-950 px-3 py-2 text-sm font-semibold tabular-nums text-amber-200 focus:border-amber-400 focus:outline-none"
              />
              <p className="mt-1 text-[10px] tabular-nums text-slate-400">
                → {t.baseAttackLabel} {weapon.baseAttack}（÷
                {attackBloat.toFixed(1)}）
              </p>
            </>
          ) : (
            <>
              <NumberInput
                id="base-attack"
                min={BUILD_LIMITS.baseAttack.min}
                max={BUILD_LIMITS.baseAttack.max}
                step={5}
                value={weapon.baseAttack}
                onCommit={(nextValue) =>
                  onUpdateWeapon({ baseAttack: nextValue })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold tabular-nums text-slate-100 focus:border-amber-400 focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-slate-500">{t.noBloatNote}</p>
            </>
          )}
        </div>

        <div>
          <label
            htmlFor="base-affinity"
            className="mb-1.5 flex min-h-[22px] items-center text-xs font-medium text-slate-300"
          >
            {t.baseAffinityLabel}
          </label>
          <NumberInput
            id="base-affinity"
            min={BUILD_LIMITS.baseAffinity.min}
            max={BUILD_LIMITS.baseAffinity.max}
            step={5}
            value={weapon.baseAffinity}
            onCommit={(nextValue) =>
              onUpdateWeapon({ baseAffinity: nextValue })
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold tabular-nums text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <span
            className={`mb-1.5 flex min-h-[22px] items-center text-xs font-medium ${
              isElementless ? 'text-slate-300' : 'text-violet-300'
            }`}
          >
            {t.elementTypeLabel}
          </span>
          <div
            role="group"
            aria-label={t.elementTypeLabel}
            className="grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1"
          >
            <button
              type="button"
              aria-pressed={isElementless}
              onClick={() => {
                if (!isElementless) {
                  setLastElement(weapon.baseElement)
                  onUpdateWeapon({ baseElement: 0 })
                }
              }}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                isElementless
                  ? 'bg-slate-700 text-slate-50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.elementlessButton}
            </button>
            <button
              type="button"
              aria-pressed={!isElementless}
              onClick={() => {
                if (isElementless) {
                  onUpdateWeapon({
                    baseElement: lastElement > 0 ? lastElement : 300,
                  })
                }
              }}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                !isElementless
                  ? 'bg-violet-500/30 text-violet-100 shadow-sm ring-1 ring-violet-400/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.elementalButton}
            </button>
          </div>

          {!isElementless ? (
            <div className="mt-2">
              <label
                htmlFor="base-element"
                className="mb-1 block text-[11px] font-medium text-violet-300"
              >
                {t.elementValueLabel}
              </label>
              <NumberInput
                id="base-element"
                min={BUILD_LIMITS.baseElement.min}
                max={BUILD_LIMITS.baseElement.max}
                step={10}
                deferZeroCommit
                value={weapon.baseElement}
                onCommit={(nextValue) => {
                  if (nextValue > 0) {
                    setLastElement(nextValue)
                  }
                  onUpdateWeapon({ baseElement: nextValue })
                }}
                className="w-full rounded-lg border border-violet-500/40 bg-slate-950 px-3 py-1.5 text-sm font-semibold tabular-nums text-violet-200 focus:border-violet-400 focus:outline-none"
              />
            </div>
          ) : (
            <div className="mt-2" aria-hidden="true">
              <span className="mb-1 block text-[11px] font-medium text-slate-500">
                {t.elementValueLabel}
              </span>
              <div className="flex h-[34px] items-center rounded-lg border border-dashed border-slate-800 bg-slate-950/40 px-3 text-xs text-slate-500">
                {t.elementNotNeeded}
              </div>
            </div>
          )}
        </div>
      </div>

      {usesSharpness ? (
        <div className="mt-4">
          <span className="mb-1.5 block text-xs font-medium text-slate-300">
            {t.sharpnessLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {dataset.sharpnessLevels.map((sharpness) => {
              const isSelected = sharpness.id === weapon.sharpnessId
              return (
                <button
                  key={sharpness.id}
                  type="button"
                  title={`${t.rawLabel} ×${sharpness.rawMultiplier} / ${t.elementLabel} ×${sharpness.elementMultiplier}`}
                  onClick={() => onUpdateWeapon({ sharpnessId: sharpness.id })}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700/80 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:bg-slate-800/80'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${getSharpnessDotClass(sharpness.id)}`}
                  />
                  <span>{localizeSharpnessLabel(sharpness, locale)}</span>
                  <span className="tabular-nums text-slate-400">
                    ×{sharpness.rawMultiplier.toFixed(2)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <RangedDistanceSection
          dataset={dataset}
          weaponTypeId={currentWeaponType?.id ?? weapon.weaponTypeId}
          target={target}
          onUpdateTarget={onUpdateTarget}
        />
      )}

      <TargetConditionsSection
        target={target}
        currentWeaponType={currentWeaponType}
        isElementless={isElementless}
        attackBuffPresets={dataset.attackBuffPresets}
        onUpdateTarget={onUpdateTarget}
      />
    </section>
  )
}
