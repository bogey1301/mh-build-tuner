import { useEffect, useMemo, useState } from 'react'
import {
  calculateExpectedValue,
  createDefaultSkillStates,
  resolveRangedAmmoProfile,
} from '../core/calculator'
import { BUILD_LIMITS, clamp } from '../core/math'
import {
  calculateAdditionRanking,
  calculateSubtractionRanking,
} from '../core/ranking'
import type {
  AdditionRankItem,
  BuildConfig,
  BuildPreset,
  ExpectedValueResult,
  GameDataset,
  GameId,
  SkillDefinition,
  SkillState,
  SubtractionRankItem,
  TargetConditions,
  WeaponStats,
} from '../core/types'
import { getGameDataset } from '../data'
import {
  createFallbackTunerState,
  loadTunerState,
  saveTunerState,
} from './tunerStorage'

/**
 * 画面側（App.tsx や各コンポーネント）に公開する戻り値の型。
 * 状態データと操作関数を1つのオブジェクトにまとめて返す。
 */
export interface UseBuildTunerReturn {
  readonly dataset: GameDataset
  readonly build: BuildConfig
  readonly activePresetId: string | null
  readonly result: ExpectedValueResult
  readonly ranking: readonly SubtractionRankItem[]
  readonly additionRanking: readonly AdditionRankItem[]
  readonly updateWeapon: (patch: Partial<WeaponStats>) => void
  readonly updateTarget: (patch: Partial<TargetConditions>) => void
  readonly setSkillLevel: (skillId: string, level: number) => void
  readonly setSkillUptime: (skillId: string, uptime: number) => void
  readonly applyPreset: (preset: BuildPreset) => void
  readonly resetSkills: () => void
  readonly canUndoReset: boolean
  readonly undoResetSkills: () => void
  readonly setGameId: (gameId: GameId) => void
}

/**
 * ビルド調整ツールの状態管理・再計算・localStorage自動保存を担うカスタムフック。
 * Java でいう Controller / ViewModel に相当し、UI はこのフック経由で操作する。
 */
export function useBuildTuner(): UseBuildTunerReturn {
  // useState に遅延初期化関数を渡すことで、localStorage 読込を初回1回に限定する
  const [initialState] = useState(loadTunerState)
  const [build, setBuild] = useState<BuildConfig>(initialState.build)
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialState.activePresetId,
  )
  // スキル全リセット直前の状態を一時保持し、1回だけ「元に戻す」を可能にする
  const [resetSnapshot, setResetSnapshot] = useState<{
    readonly skills: BuildConfig['skills']
    readonly activePresetId: string | null
  } | null>(null)

  useEffect(() => {
    saveTunerState({ build, activePresetId })
  }, [build, activePresetId])

  const dataset = useMemo(() => getGameDataset(build.gameId), [build.gameId])

  const result = useMemo(
    () => calculateExpectedValue(dataset, build),
    [dataset, build],
  )

  const ranking = useMemo(
    () => calculateSubtractionRanking(dataset, build, result),
    [dataset, build, result],
  )

  const additionRanking = useMemo(
    () => calculateAdditionRanking(dataset, build, result),
    [dataset, build, result],
  )

  /**
   * 武器ステータスの一部項目だけを更新する。
   */
  const updateWeapon = (patch: Partial<WeaponStats>): void => {
    setActivePresetId(null)
    setResetSnapshot(null)
    setBuild((prev) => {
      const nextWeapon = {
        ...prev.weapon,
        ...patch,
      }
      // 武器種を切り替えた際、対応する弾種・ビンプロファイルと既定モーション値へ自動で合わせる
      let nextTarget = prev.target
      if (
        patch.weaponTypeId !== undefined &&
        patch.weaponTypeId !== prev.weapon.weaponTypeId
      ) {
        const nextWeaponType = dataset.weaponTypes.find(
          (w) => w.id === patch.weaponTypeId,
        )
        const nextProfile = resolveRangedAmmoProfile(
          dataset,
          patch.weaponTypeId,
          prev.target.rangedAmmoProfileId,
        )
        nextTarget = {
          ...prev.target,
          ...(nextWeaponType?.defaultMotionValue !== undefined
            ? { motionValue: nextWeaponType.defaultMotionValue }
            : {}),
          ...(nextProfile
            ? {
                rangedAmmoProfileId: nextProfile.id,
                criticalDistanceUptime:
                  prev.target.criticalDistanceUptime ??
                  BUILD_LIMITS.defaultCriticalDistanceUptime,
              }
            : {}),
        }
      }
      return {
        ...prev,
        weapon: nextWeapon,
        target: nextTarget,
      }
    })
  }

  /**
   * 想定モーション値・肉質・詳細条件の一部項目だけを更新する。
   */
  const updateTarget = (patch: Partial<TargetConditions>): void => {
    setActivePresetId(null)
    setBuild((prev) => ({
      ...prev,
      target: {
        ...prev.target,
        ...patch,
      },
    }))
  }

  /**
   * 指定スキルの状態更新ロジックを共通化する内部ヘルパー。
   */
  const updateSkillState = (
    skillId: string,
    updater: (current: SkillState, skillDef: SkillDefinition) => SkillState,
  ): void => {
    const skillDef = dataset.skills.find((s) => s.id === skillId)
    if (!skillDef) {
      return
    }

    setActivePresetId(null)
    setResetSnapshot(null)
    setBuild((prev) => {
      const current = prev.skills[skillId] ?? {
        level: 0,
        uptime: skillDef.defaultUptime,
      }
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [skillId]: updater(current, skillDef),
        },
      }
    })
  }

  /**
   * 指定スキルのレベルを更新する（0 〜 maxLevel にクランプ）。
   */
  const setSkillLevel = (skillId: string, level: number): void => {
    updateSkillState(skillId, (current, skillDef) => ({
      ...current,
      level: clamp(Math.trunc(level), 0, skillDef.maxLevel),
    }))
  }

  /**
   * 指定スキルの発動率を更新する（0.0 〜 1.0 にクランプ）。
   */
  const setSkillUptime = (skillId: string, uptime: number): void => {
    updateSkillState(skillId, (current) => ({
      ...current,
      uptime: clamp(
        uptime,
        BUILD_LIMITS.uptime.min,
        BUILD_LIMITS.uptime.max,
      ),
    }))
  }

  /**
   * プリセット構成を丸ごと適用する。
   */
  const applyPreset = (preset: BuildPreset): void => {
    setResetSnapshot(null)
    setBuild(preset.build)
    setActivePresetId(preset.id)
  }

  /**
   * 武器ステータスは維持したまま、全スキルを Lv0・既定発動率にリセットする。
   */
  const resetSkills = (): void => {
    // すでに全スキル Lv0 の場合は無意味な Undo 履歴を作らない
    const hasActiveSkill = Object.values(build.skills).some((s) => s.level > 0)
    if (hasActiveSkill) {
      setResetSnapshot({
        skills: build.skills,
        activePresetId,
      })
    }
    setActivePresetId(null)
    setBuild((prev) => ({
      ...prev,
      skills: createDefaultSkillStates(dataset.skills),
    }))
  }

  /**
   * 直前の「スキル全リセット」を取り消して元のスキル構成へ戻す。
   */
  const undoResetSkills = (): void => {
    if (!resetSnapshot) {
      return
    }
    setBuild((prev) => ({
      ...prev,
      skills: resetSnapshot.skills,
    }))
    setActivePresetId(resetSnapshot.activePresetId)
    setResetSnapshot(null)
  }

  /**
   * 対象作品を切り替える（その作品の先頭プリセットまたは初期状態へ移行）。
   */
  const setGameId = (gameId: GameId): void => {
    if (gameId === build.gameId) {
      return
    }
    const nextState = createFallbackTunerState(gameId)
    setResetSnapshot(null)
    setBuild(nextState.build)
    setActivePresetId(nextState.activePresetId)
  }

  return {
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
    canUndoReset: resetSnapshot !== null,
    undoResetSkills,
    setGameId,
  }
}
