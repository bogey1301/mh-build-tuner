import { describe, expect, it } from 'vitest'
import { WILDS_DATASET } from '../data/wilds'
import {
  UI_TEXT,
  localizeBuffLabel,
  localizeGameName,
  localizePreset,
  localizeRangedProfile,
  localizeSharpnessLabel,
  localizeSkill,
  localizeWeaponTypeLabel,
} from './translations'

describe('i18n 翻訳データ整合性', () => {
  it('日本語と英語の UI_TEXT キーが完全に一致している', () => {
    expect(Object.keys(UI_TEXT.en).sort()).toEqual(
      Object.keys(UI_TEXT.ja).sort(),
    )
  })

  it('ワイルズの全マスタデータに英語翻訳が定義されている', () => {
    expect(localizeGameName(WILDS_DATASET, 'en')).not.toBe(WILDS_DATASET.name)

    for (const weaponType of WILDS_DATASET.weaponTypes) {
      expect(
        localizeWeaponTypeLabel(weaponType, 'en', ''),
        `weaponType: ${weaponType.id}`,
      ).not.toBe(weaponType.label)
    }
    for (const sharpness of WILDS_DATASET.sharpnessLevels) {
      expect(
        localizeSharpnessLabel(sharpness, 'en'),
        `sharpness: ${sharpness.id}`,
      ).not.toBe(sharpness.label)
    }
    for (const buff of WILDS_DATASET.attackBuffPresets) {
      expect(localizeBuffLabel(buff, 'en'), `buff: ${buff.id}`).not.toBe(
        buff.label,
      )
    }
    for (const profile of WILDS_DATASET.rangedAmmoProfiles) {
      const en = localizeRangedProfile(profile, 'en')
      expect(en.label, `profile label: ${profile.id}`).not.toBe(profile.label)
      expect(en.note, `profile note: ${profile.id}`).not.toBe(profile.note)
    }
    for (const skill of WILDS_DATASET.skills) {
      const en = localizeSkill(skill, 'en')
      expect(en.name, `skill name: ${skill.id}`).not.toBe(skill.name)
      expect(en.description, `skill desc: ${skill.id}`).not.toBe(
        skill.description,
      )
      if (skill.uptimeHint) {
        expect(en.uptimeHint, `skill uptimeHint: ${skill.id}`).not.toBe(
          skill.uptimeHint,
        )
      }
      if (skill.levelLabels) {
        expect(
          en.levelLabels,
          `skill levelLabels length: ${skill.id}`,
        ).toHaveLength(skill.levelLabels.length)
        expect(
          en.levelLabels,
          `skill levelLabels untranslated: ${skill.id}`,
        ).not.toEqual(skill.levelLabels)
      }
    }
    for (const preset of WILDS_DATASET.presets) {
      const en = localizePreset(preset, 'en')
      expect(en.name, `preset name: ${preset.id}`).not.toBe(preset.name)
      expect(en.description, `preset desc: ${preset.id}`).not.toBe(
        preset.description,
      )
    }
  })
})
