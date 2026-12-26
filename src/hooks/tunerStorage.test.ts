import { describe, expect, it } from 'vitest'
import { WILDS_DATASET } from '../data/wilds'
import {
  createFallbackTunerState,
  parseSavedTunerState,
  serializeTunerState,
} from './tunerStorage'

describe('tunerStorage', () => {
  it('未保存・破損JSON・バージョン不一致では既定プリセットへフォールバックする', () => {
    const fallback = createFallbackTunerState('wilds')

    expect(parseSavedTunerState(null)).toEqual(fallback)
    expect(parseSavedTunerState('')).toEqual(fallback)
    expect(parseSavedTunerState('{broken json')).toEqual(fallback)
    expect(parseSavedTunerState(JSON.stringify({ version: 999 }))).toEqual(
      fallback,
    )
  })

  it('正常な保存データをシリアライズ・復元すると元の状態を維持する', () => {
    const preset = WILDS_DATASET.presets[1]
    const saved = serializeTunerState({
      build: {
        ...preset.build,
        target: {
          ...preset.build.target,
          criticalDistanceUptime: 0.85,
          rangedAmmoProfileId: undefined,
          woundUptime: 0.35,
          bonusAttackFlat: 33,
        },
      },
      activePresetId: preset.id,
    })

    const restored = parseSavedTunerState(saved)
    expect(restored.activePresetId).toBe(preset.id)
    expect(restored.build.weapon).toEqual(preset.build.weapon)
    expect(restored.build.target.woundUptime).toBeCloseTo(0.35, 6)
    expect(restored.build.target.bonusAttackFlat).toBe(33)
  })

  it('未知のIDや範囲外の数値を安全な既定値・上限下限へクランプする', () => {
    const corrupted = JSON.stringify({
      version: 1,
      activePresetId: 'unknown_preset',
      build: {
        gameId: 'unknown_game',
        weapon: {
          weaponTypeId: 'unknown_weapon',
          baseAttack: 99999,
          baseAffinity: -500,
          baseElement: -50,
          sharpnessId: 'unknown_sharpness',
        },
        target: {
          motionValue: 0,
          rawHitzone: 999,
          elementHitzone: -10,
          criticalDistanceUptime: 5,
          woundUptime: -1,
          bonusAttackFlat: 9999,
        },
        skills: {
          agitator: { level: 99, uptime: 2.5 },
          removed_old_skill: { level: 5, uptime: 1 },
        },
      },
    })

    const restored = parseSavedTunerState(corrupted)

    expect(restored.build.gameId).toBe('wilds')
    expect(restored.activePresetId).toBeNull()
    expect(restored.build.weapon.weaponTypeId).toBe(
      WILDS_DATASET.defaultWeaponTypeId,
    )
    expect(restored.build.weapon.sharpnessId).toBe(
      WILDS_DATASET.defaultSharpnessId,
    )
    expect(restored.build.weapon.baseAttack).toBe(1000)
    expect(restored.build.weapon.baseAffinity).toBe(-100)
    expect(restored.build.weapon.baseElement).toBe(0)
    expect(restored.build.target.motionValue).toBe(1)
    expect(restored.build.target.rawHitzone).toBe(100)
    expect(restored.build.target.elementHitzone).toBe(0)
    expect(restored.build.target.criticalDistanceUptime).toBe(1)
    expect(restored.build.target.woundUptime).toBe(0)
    expect(restored.build.target.bonusAttackFlat).toBe(500)
    expect(restored.build.skills.agitator).toEqual({ level: 5, uptime: 1 })
    expect('removed_old_skill' in restored.build.skills).toBe(false)
  })
})
