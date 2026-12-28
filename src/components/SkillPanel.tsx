import { useState } from 'react'
import {
  isElementOnlySkill,
  isSkillAvailableForWeaponType,
  isSkillEffectiveForBuild,
  resolveSkillEffect,
} from '../core/calculator'
import type {
  BuildConfig,
  SkillDefinition,
  SkillState,
  WeaponTypeDefinition,
} from '../core/types'
import {
  formatText,
  localizeSkill,
  localizeWeaponTypeLabel,
  useI18n,
} from '../i18n'
import type { UiText } from '../i18n/translations'

interface SkillPanelProps {
  readonly skills: readonly SkillDefinition[]
  readonly skillStates: BuildConfig['skills']
  readonly weaponType?: WeaponTypeDefinition
  readonly isElementless: boolean
  readonly onChangeLevel: (skillId: string, level: number) => void
  readonly onChangeUptime: (skillId: string, uptime: number) => void
  readonly onResetSkills: () => void
  readonly canUndoReset: boolean
  readonly onUndoResetSkills: () => void
}

interface SkillRowProps {
  readonly skill: SkillDefinition
  readonly state: SkillState
  readonly weaponType?: WeaponTypeDefinition
  readonly isElementless: boolean
  readonly onChangeLevel: (skillId: string, level: number) => void
  readonly onChangeUptime: (skillId: string, uptime: number) => void
}

/**
 * スキル効果の短いサマリー文字列を組み立てる（例: 攻+20 / 会+15%）。
 */
function formatCurrentEffect(
  skill: SkillDefinition,
  level: number,
  t: UiText,
  weaponType?: WeaponTypeDefinition,
): string | null {
  const effect = resolveSkillEffect(skill, level, weaponType)
  if (!effect) {
    return null
  }
  const parts: string[] = []
  if (effect.attackPercent) {
    parts.push(`${t.effectAtk}×${(1 + effect.attackPercent / 100).toFixed(2)}`)
  }
  if (effect.attackFlat) {
    parts.push(`${t.effectAtk}+${effect.attackFlat}`)
  }
  if (effect.affinity) {
    parts.push(`${t.effectAff}+${effect.affinity}%`)
  }
  if (effect.criticalMultiplierBonus) {
    parts.push(`${t.effectRawCrit}+${effect.criticalMultiplierBonus.toFixed(2)}`)
  }
  if (effect.elementPercent) {
    parts.push(
      `${t.effectElem}×${(1 + effect.elementPercent / 100).toFixed(2)}`,
    )
  }
  if (effect.elementFlat) {
    parts.push(`${t.effectElem}+${effect.elementFlat}`)
  }
  if (effect.criticalElementBonus) {
    parts.push(`${t.effectElemCrit}+${effect.criticalElementBonus.toFixed(2)}`)
  }
  return parts.join(' / ')
}

/**
 * 武器種グループによって値が変化するスキルの最大Lv効果サマリーを返す。
 */
function formatMaxEffectSummary(
  skill: SkillDefinition,
  t: UiText,
  weaponType?: WeaponTypeDefinition,
): string {
  const effect = resolveSkillEffect(skill, skill.maxLevel, weaponType)
  if (!effect) {
    return '-'
  }
  const parts: string[] = []
  if (effect.criticalElementBonus !== undefined) {
    parts.push(`×${(1 + effect.criticalElementBonus).toFixed(2)}`)
  }
  if (effect.elementPercent !== undefined) {
    parts.push(`×${(1 + effect.elementPercent / 100).toFixed(2)}`)
  }
  if (effect.attackFlat !== undefined) {
    parts.push(`${t.effectAtk}+${effect.attackFlat}`)
  }
  if (effect.elementFlat !== undefined) {
    parts.push(`${t.effectElem}+${effect.elementFlat}`)
  }
  return parts.join('・')
}

/**
 * 1スキル分の操作行（レベル調整＋条件付きなら発動率の根拠説明・スライダー）。
 */
function SkillRow({
  skill,
  state,
  weaponType,
  isElementless,
  onChangeLevel,
  onChangeUptime,
}: SkillRowProps) {
  const { locale, t } = useI18n()
  const localizedSkill = localizeSkill(skill, locale)
  const weaponLabel = localizeWeaponTypeLabel(
    weaponType,
    locale,
    t.currentWeaponFallback,
  )
  const isActive = state.level > 0
  const isWeaponAvailable = isSkillAvailableForWeaponType(skill, weaponType)
  const isElementUnavailable =
    isElementless && isElementOnlySkill(skill, weaponType)
  const isAvailable = isWeaponAvailable && !isElementUnavailable
  const uptimePercent = Math.round(state.uptime * 100)
  const effectText = formatCurrentEffect(skill, state.level, t, weaponType)

  return (
    <div
      className={`rounded-xl border p-3 transition ${
        !isAvailable
          ? 'border-slate-800/60 bg-slate-950/30 opacity-55 hover:opacity-85'
          : isActive
            ? 'border-slate-700 bg-slate-950/90'
            : 'border-slate-800/70 bg-slate-950/40 opacity-75 hover:opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-semibold ${
                isActive && isAvailable ? 'text-slate-100' : 'text-slate-300'
              }`}
            >
              {localizedSkill.name}
            </span>
            {!isWeaponAvailable && (
              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                {formatText(t.unavailableForWeapon, { weapon: weaponLabel })}
              </span>
            )}
            {isElementUnavailable && (
              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                {t.unavailableForElementless}
              </span>
            )}
            {effectText && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-amber-300">
                {effectText}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
            {localizedSkill.description}
          </p>
          {skill.effectsByGroup && weaponType && (
            <p className="mt-1 inline-flex flex-wrap items-center gap-1 rounded border border-slate-800 bg-slate-900/80 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-300">
              <span>
                {formatText(t.maxLvGroupBonus, {
                  weapon: weaponLabel,
                  lv: skill.maxLevel,
                })}
              </span>
              <span className="font-semibold text-amber-300">
                {formatMaxEffectSummary(skill, t, weaponType)}
              </span>
            </p>
          )}
        </div>

        {/* レベルステッパー（− / Lv表示 / ＋） */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={state.level <= 0}
            aria-label={formatText(t.decreaseLevelAria, {
              skill: localizedSkill.name,
            })}
            onClick={() => onChangeLevel(skill.id, state.level - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
          >
            −
          </button>
          <span
            className={`w-14 text-center text-xs font-semibold tabular-nums ${
              isActive ? 'text-amber-300' : 'text-slate-500'
            }`}
          >
            Lv{state.level}/{skill.maxLevel}
          </span>
          <button
            type="button"
            disabled={state.level >= skill.maxLevel}
            aria-label={formatText(t.increaseLevelAria, {
              skill: localizedSkill.name,
            })}
            onClick={() => onChangeLevel(skill.id, state.level + 1)}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-sm font-bold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
          >
            ＋
          </button>
        </div>
      </div>

      {/* 条件付きスキルのみ発動率スライダーと低い／高いの説明書きを表示 */}
      {skill.isConditional && (
        <div className="mt-2.5 space-y-1">
          <div className="flex items-center gap-3">
            <label
              htmlFor={`uptime-${skill.id}`}
              className="w-12 shrink-0 text-[11px] text-slate-400"
            >
              {t.uptimeLabel}
            </label>
            <input
              id={`uptime-${skill.id}`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={uptimePercent}
              onChange={(e) =>
                onChangeUptime(skill.id, Number(e.target.value) / 100)
              }
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400"
            />
            <span
              className={`w-10 shrink-0 text-right text-xs font-semibold tabular-nums ${
                isActive ? 'text-slate-100' : 'text-slate-500'
              }`}
            >
              {uptimePercent}%
            </span>
          </div>
          {localizedSkill.uptimeHint && (
            <p className="text-[10px] leading-snug text-slate-500 sm:pl-15">
              {localizedSkill.uptimeHint}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * 常時発動スキル・条件付きスキルを整理して操作できるパネル。
 */
export function SkillPanel({
  skills,
  skillStates,
  weaponType,
  isElementless,
  onChangeLevel,
  onChangeUptime,
  onResetSkills,
  canUndoReset,
  onUndoResetSkills,
}: SkillPanelProps) {
  const { t } = useI18n()
  const [showActiveOnly, setShowActiveOnly] = useState(false)
  const [hideUnavailable, setHideUnavailable] = useState(false)

  const getState = (skill: SkillDefinition): SkillState =>
    skillStates[skill.id] ?? { level: 0, uptime: skill.defaultUptime }

  const isSkillAvailable = (skill: SkillDefinition): boolean =>
    isSkillEffectiveForBuild(skill, weaponType, isElementless)

  const activeCount = skills.filter((s) => getState(s).level > 0).length
  const unavailableCount = skills.filter((s) => !isSkillAvailable(s)).length

  const visibleSkills = skills.filter((skill) => {
    if (showActiveOnly && getState(skill).level <= 0) {
      return false
    }
    if (hideUnavailable && !isSkillAvailable(skill)) {
      return false
    }
    return true
  })

  const alwaysSkills = visibleSkills.filter((s) => !s.isConditional)
  const conditionalSkills = visibleSkills.filter((s) => s.isConditional)

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            {t.skillPanelTitle}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {t.skillPanelSubtitle}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {canUndoReset && (
            <button
              type="button"
              onClick={onUndoResetSkills}
              className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25"
            >
              {t.undo}
            </button>
          )}
          <button
            type="button"
            onClick={onResetSkills}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
          >
            {t.resetAllSkills}
          </button>
        </div>
      </div>

      {/* 表示絞り込みトグル */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={showActiveOnly}
          onClick={() => setShowActiveOnly((prev) => !prev)}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
            showActiveOnly
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
          }`}
        >
          <span>{t.filterActiveOnly}</span>
          <span className="rounded bg-slate-900/80 px-1 text-[10px] tabular-nums text-slate-300">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={hideUnavailable}
          onClick={() => setHideUnavailable((prev) => !prev)}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
            hideUnavailable
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
              : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
          }`}
        >
          <span>{t.filterHideUnavailable}</span>
          <span className="rounded bg-slate-900/80 px-1 text-[10px] tabular-nums text-slate-300">
            {unavailableCount}
          </span>
        </button>
      </div>

      {visibleSkills.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-8 text-center text-xs text-slate-400">
          {t.noMatchingSkills}
        </div>
      ) : (
        <>
          {/* 常時発動スキル */}
          {alwaysSkills.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                {t.alwaysSkillsHeading}
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {alwaysSkills.map((skill) => (
                  <SkillRow
                    key={skill.id}
                    skill={skill}
                    state={getState(skill)}
                    weaponType={weaponType}
                    isElementless={isElementless}
                    onChangeLevel={onChangeLevel}
                    onChangeUptime={onChangeUptime}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 条件付きスキル */}
          {conditionalSkills.length > 0 && (
            <div className={alwaysSkills.length > 0 ? 'mt-5' : ''}>
              <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                {t.conditionalSkillsHeading}
              </h3>
              <div className="grid gap-2">
                {conditionalSkills.map((skill) => (
                  <SkillRow
                    key={skill.id}
                    skill={skill}
                    state={getState(skill)}
                    weaponType={weaponType}
                    isElementless={isElementless}
                    onChangeLevel={onChangeLevel}
                    onChangeUptime={onChangeUptime}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
