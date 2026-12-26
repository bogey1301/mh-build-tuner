import {
  createDefaultSkillStates,
  resolveRangedAmmoProfile,
} from '../core/calculator'
import { BUILD_LIMITS, clamp } from '../core/math'
import type {
  BuildConfig,
  GameId,
  SkillState,
  TargetConditions,
  WeaponStats,
} from '../core/types'
import { DEFAULT_GAME_ID, GAME_DATASETS, getGameDataset } from '../data'

export const STORAGE_KEY = 'mh-build-tuner:state:v1'

export interface TunerPersistedState {
  readonly build: BuildConfig
  readonly activePresetId: string | null
}

interface SavedPayloadV1 {
  readonly version: 1
  readonly build: BuildConfig
  readonly activePresetId: string | null
}

/**
 * 有限な数値だけを返し、不正値なら既定値を返す。
 */
function toSafeNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

/**
 * 指定作品の初期状態（先頭プリセット、なければ既定空ビルド）を生成する。
 */
export function createFallbackTunerState(
  gameId: GameId = DEFAULT_GAME_ID,
): TunerPersistedState {
  const dataset = getGameDataset(gameId)
  const firstPreset = dataset.presets[0]
  if (firstPreset) {
    return {
      build: firstPreset.build,
      activePresetId: firstPreset.id,
    }
  }

  const defaultWeaponType = dataset.weaponTypes.find(
    (w) => w.id === dataset.defaultWeaponTypeId,
  )
  return {
    build: {
      gameId,
      weapon: {
        weaponTypeId: dataset.defaultWeaponTypeId,
        baseAttack: 200,
        baseAffinity: 0,
        baseElement: 0,
        sharpnessId: dataset.defaultSharpnessId,
      },
      target: {
        motionValue: defaultWeaponType?.defaultMotionValue ?? 35,
        rawHitzone: 45,
        elementHitzone: 20,
      },
      skills: createDefaultSkillStates(dataset.skills),
    },
    activePresetId: null,
  }
}

/**
 * 保存用 JSON 文字列へシリアライズする（純粋関数）。
 */
export function serializeTunerState(state: TunerPersistedState): string {
  const payload: SavedPayloadV1 = {
    version: 1,
    build: state.build,
    activePresetId: state.activePresetId,
  }
  return JSON.stringify(payload)
}

/**
 * JSON 文字列から保存済み状態を安全に復元・検証する（純粋関数）。
 * 破損データや将来のスキーマ変更、存在しないID、範囲外数値があっても
 * 例外を投げずに安全な範囲へクランプ・フォールバックする。
 */
export function parseSavedTunerState(
  raw: string | null,
  defaultGameId: GameId = DEFAULT_GAME_ID,
): TunerPersistedState {
  const fallback = createFallbackTunerState(defaultGameId)
  if (!raw) {
    return fallback
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return fallback
    }

    const candidate = parsed as Partial<SavedPayloadV1>
    if (candidate.version !== 1 || !candidate.build) {
      return fallback
    }

    const savedBuild = candidate.build as Partial<BuildConfig>
    const gameId =
      typeof savedBuild.gameId === 'string' && savedBuild.gameId in GAME_DATASETS
        ? (savedBuild.gameId as GameId)
        : defaultGameId
    const dataset = getGameDataset(gameId)
    const gameFallback = createFallbackTunerState(gameId)

    const savedWeapon = (savedBuild.weapon ?? {}) as Partial<WeaponStats>
    const validWeaponTypeIds = new Set(dataset.weaponTypes.map((w) => w.id))
    const validSharpnessIds = new Set(dataset.sharpnessLevels.map((s) => s.id))

    const weapon: WeaponStats = {
      weaponTypeId:
        typeof savedWeapon.weaponTypeId === 'string' &&
        validWeaponTypeIds.has(savedWeapon.weaponTypeId)
          ? savedWeapon.weaponTypeId
          : dataset.defaultWeaponTypeId,
      baseAttack: clamp(
        toSafeNumber(
          savedWeapon.baseAttack,
          gameFallback.build.weapon.baseAttack,
        ),
        BUILD_LIMITS.baseAttack.min,
        BUILD_LIMITS.baseAttack.max,
      ),
      baseAffinity: clamp(
        toSafeNumber(
          savedWeapon.baseAffinity,
          gameFallback.build.weapon.baseAffinity,
        ),
        BUILD_LIMITS.baseAffinity.min,
        BUILD_LIMITS.baseAffinity.max,
      ),
      baseElement: clamp(
        toSafeNumber(
          savedWeapon.baseElement,
          gameFallback.build.weapon.baseElement,
        ),
        BUILD_LIMITS.baseElement.min,
        BUILD_LIMITS.baseElement.max,
      ),
      sharpnessId:
        typeof savedWeapon.sharpnessId === 'string' &&
        validSharpnessIds.has(savedWeapon.sharpnessId)
          ? savedWeapon.sharpnessId
          : dataset.defaultSharpnessId,
    }

    const savedTarget = (savedBuild.target ?? {}) as Partial<TargetConditions>
    const resolvedProfile = resolveRangedAmmoProfile(
      dataset,
      weapon.weaponTypeId,
      typeof savedTarget.rangedAmmoProfileId === 'string'
        ? savedTarget.rangedAmmoProfileId
        : undefined,
    )
    const target: TargetConditions = {
      motionValue: clamp(
        toSafeNumber(
          savedTarget.motionValue,
          gameFallback.build.target.motionValue,
        ),
        BUILD_LIMITS.motionValue.min,
        BUILD_LIMITS.motionValue.max,
      ),
      rawHitzone: clamp(
        toSafeNumber(
          savedTarget.rawHitzone,
          gameFallback.build.target.rawHitzone,
        ),
        BUILD_LIMITS.rawHitzone.min,
        BUILD_LIMITS.rawHitzone.max,
      ),
      elementHitzone: clamp(
        toSafeNumber(
          savedTarget.elementHitzone,
          gameFallback.build.target.elementHitzone,
        ),
        BUILD_LIMITS.elementHitzone.min,
        BUILD_LIMITS.elementHitzone.max,
      ),
      criticalDistanceUptime: clamp(
        toSafeNumber(
          savedTarget.criticalDistanceUptime,
          BUILD_LIMITS.defaultCriticalDistanceUptime,
        ),
        BUILD_LIMITS.uptime.min,
        BUILD_LIMITS.uptime.max,
      ),
      rangedAmmoProfileId: resolvedProfile?.id,
      woundUptime: clamp(
        toSafeNumber(savedTarget.woundUptime, 0),
        BUILD_LIMITS.uptime.min,
        BUILD_LIMITS.uptime.max,
      ),
      bonusAttackFlat: clamp(
        toSafeNumber(savedTarget.bonusAttackFlat, 0),
        BUILD_LIMITS.bonusAttackFlat.min,
        BUILD_LIMITS.bonusAttackFlat.max,
      ),
    }

    const savedSkills = (savedBuild.skills ?? {}) as Record<
      string,
      Partial<SkillState> | undefined
    >
    const skills: Record<string, SkillState> = {}
    for (const skillDef of dataset.skills) {
      const savedSkill = savedSkills[skillDef.id]
      skills[skillDef.id] = {
        level: clamp(
          Math.trunc(toSafeNumber(savedSkill?.level, 0)),
          0,
          skillDef.maxLevel,
        ),
        uptime: clamp(
          toSafeNumber(savedSkill?.uptime, skillDef.defaultUptime),
          BUILD_LIMITS.uptime.min,
          BUILD_LIMITS.uptime.max,
        ),
      }
    }

    const activePresetId =
      typeof candidate.activePresetId === 'string' &&
      dataset.presets.some((p) => p.id === candidate.activePresetId)
        ? candidate.activePresetId
        : null

    return {
      build: { gameId, weapon, target, skills },
      activePresetId,
    }
  } catch {
    return fallback
  }
}

/**
 * ブラウザの localStorage から保存済み状態を読み込む。
 */
export function loadTunerState(): TunerPersistedState {
  if (typeof window === 'undefined') {
    return createFallbackTunerState()
  }
  try {
    return parseSavedTunerState(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return createFallbackTunerState()
  }
}

/**
 * ブラウザの localStorage へ現在の状態を保存する。
 */
export function saveTunerState(state: TunerPersistedState): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeTunerState(state))
  } catch {
    // プライバシーモードや容量上限で保存できない場合は黙ってスキップする
  }
}
