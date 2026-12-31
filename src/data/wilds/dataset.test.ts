import { describe, expect, it } from 'vitest'
import { WILDS_DATASET, WILDS_PRESETS } from './index'

describe('WILDS_DATASET マスタデータ整合性', () => {
  it('スキルID・武器種ID・斬れ味ID・バフID・プリセットIDがすべて一意である', () => {
    const skillIds = WILDS_DATASET.skills.map((s) => s.id)
    const weaponIds = WILDS_DATASET.weaponTypes.map((w) => w.id)
    const sharpnessIds = WILDS_DATASET.sharpnessLevels.map((s) => s.id)
    const buffIds = WILDS_DATASET.attackBuffPresets.map((b) => b.id)
    const presetIds = WILDS_DATASET.presets.map((p) => p.id)

    expect(new Set(skillIds).size).toBe(skillIds.length)
    expect(new Set(weaponIds).size).toBe(weaponIds.length)
    expect(new Set(sharpnessIds).size).toBe(sharpnessIds.length)
    expect(new Set(buffIds).size).toBe(buffIds.length)
    expect(new Set(presetIds).size).toBe(presetIds.length)

    for (const buff of WILDS_DATASET.attackBuffPresets) {
      expect(buff.bonus).toBeGreaterThan(0)
    }
  })

  it('全スキルの effectsByLevel と effectsByGroup の配列長が maxLevel と一致する', () => {
    for (const skill of WILDS_DATASET.skills) {
      expect(skill.maxLevel).toBeGreaterThan(0)
      expect(skill.effectsByLevel).toHaveLength(skill.maxLevel)
      expect(skill.defaultUptime).toBeGreaterThanOrEqual(0)
      expect(skill.defaultUptime).toBeLessThanOrEqual(1)

      if (skill.effectsByGroup) {
        for (const [groupId, effects] of Object.entries(skill.effectsByGroup)) {
          expect(
            effects,
            `${skill.id} のグループ ${groupId} の配列長`,
          ).toHaveLength(skill.maxLevel)
        }
      }
    }
  })

  it('武器種の groupIds とスキルの requiredWeaponGroupId に未参照のタイポIDが含まれない', () => {
    const referencedGroups = new Set<string>()
    const definedWeaponGroups = new Set<string>()

    for (const weaponType of WILDS_DATASET.weaponTypes) {
      for (const groupId of weaponType.groupIds) {
        definedWeaponGroups.add(groupId)
      }
    }

    for (const skill of WILDS_DATASET.skills) {
      if (skill.effectsByGroup) {
        for (const groupId of Object.keys(skill.effectsByGroup)) {
          referencedGroups.add(groupId)
        }
      }
      if (skill.requiredWeaponGroupId) {
        referencedGroups.add(skill.requiredWeaponGroupId)
        expect(
          definedWeaponGroups.has(skill.requiredWeaponGroupId),
          `${skill.id} の requiredWeaponGroupId "${skill.requiredWeaponGroupId}" を持つ武器種がありません`,
        ).toBe(true)
      }
    }

    for (const weaponType of WILDS_DATASET.weaponTypes) {
      for (const groupId of weaponType.groupIds) {
        expect(
          referencedGroups.has(groupId),
          `${weaponType.id} の groupId "${groupId}" が未参照です`,
        ).toBe(true)
      }
    }
  })

  it('全プリセットが有効な武器種ID・斬れ味ID・スキルID/レベルを参照している', () => {
    const weaponIds = new Set(WILDS_DATASET.weaponTypes.map((w) => w.id))
    const sharpnessIds = new Set(WILDS_DATASET.sharpnessLevels.map((s) => s.id))
    const skillMap = new Map(WILDS_DATASET.skills.map((s) => [s.id, s]))

    for (const preset of WILDS_PRESETS) {
      expect(weaponIds.has(preset.build.weapon.weaponTypeId)).toBe(true)
      expect(sharpnessIds.has(preset.build.weapon.sharpnessId)).toBe(true)

      for (const [skillId, state] of Object.entries(preset.build.skills)) {
        const skill = skillMap.get(skillId)
        expect(skill, `${preset.id} の未知スキル ${skillId}`).toBeDefined()
        if (skill) {
          expect(state.level).toBeGreaterThanOrEqual(0)
          expect(state.level).toBeLessThanOrEqual(skill.maxLevel)
        }
        expect(state.uptime).toBeGreaterThanOrEqual(0)
        expect(state.uptime).toBeLessThanOrEqual(1)
      }
    }
  })

  it('遠距離武器の弾種・ビンプロファイル定義に重複や参照切れがない', () => {
    const profileIds = WILDS_DATASET.rangedAmmoProfiles.map((p) => p.id)
    expect(new Set(profileIds).size).toBe(profileIds.length)

    const weaponIds = new Set(WILDS_DATASET.weaponTypes.map((w) => w.id))
    for (const profile of WILDS_DATASET.rangedAmmoProfiles) {
      expect(profile.outOfRangeMultiplier).toBeGreaterThanOrEqual(0)
      expect(profile.outOfRangeMultiplier).toBeLessThanOrEqual(1)
      expect(profile.weaponTypeIds.length).toBeGreaterThan(0)
      for (const weaponId of profile.weaponTypeIds) {
        expect(
          weaponIds.has(weaponId),
          `${profile.id} が未定義の武器種 ${weaponId} を参照しています`,
        ).toBe(true)
      }
    }

    // 斬れ味を使わない全武器種に、少なくとも1つの弾種・ビンプロファイルがある
    for (const weaponType of WILDS_DATASET.weaponTypes) {
      if (weaponType.defaultMotionValue !== undefined) {
        expect(
          weaponType.defaultMotionValue,
          `${weaponType.id} の defaultMotionValue`,
        ).toBeGreaterThan(0)
      }
      if (weaponType.attackBloatMultiplier !== undefined) {
        expect(
          weaponType.attackBloatMultiplier,
          `${weaponType.id} の attackBloatMultiplier`,
        ).toBeGreaterThan(1)
      }
      if (weaponType.usesSharpness === false) {
        const matched = WILDS_DATASET.rangedAmmoProfiles.filter((p) =>
          p.weaponTypeIds.includes(weaponType.id),
        )
        expect(
          matched.length,
          `${weaponType.id} 向けの弾種プロファイルがありません`,
        ).toBeGreaterThan(0)
      }
    }

    // 条件付きスキルには目安の根拠コメントが定義されている
    const skillIds = new Set(WILDS_DATASET.skills.map((s) => s.id))
    for (const skill of WILDS_DATASET.skills) {
      if (skill.isConditional) {
        expect(
          skill.uptimeHint?.trim().length ?? 0,
          `${skill.id} の uptimeHint が未設定です`,
        ).toBeGreaterThan(0)
      }
      if (skill.requiredSkillId) {
        expect(
          skillIds.has(skill.requiredSkillId),
          `${skill.id} の requiredSkillId "${skill.requiredSkillId}" が存在しません`,
        ).toBe(true)
      }
      if (skill.levelLabels) {
        expect(
          skill.levelLabels,
          `${skill.id} の levelLabels 長が maxLevel と一致しません`,
        ).toHaveLength(skill.maxLevel)
      }
    }
  })
})
