import { createDefaultSkillStates } from '../../core/calculator'
import type { BuildConfig, BuildPreset } from '../../core/types'
import { WILDS_SKILLS } from './skills'

export type { BuildPreset }

/**
 * スキルIDをキーにしたワイルズ用デフォルト状態マップ（全Lv0・既定発動率）を生成する。
 */
export function createDefaultWildsSkillStates(): BuildConfig['skills'] {
  return createDefaultSkillStates(WILDS_SKILLS)
}

export const WILDS_PRESETS: readonly BuildPreset[] = [
  {
    id: 'crit_balance',
    name: '会心バランス型',
    description:
      '白ゲージ無属性武器に超会心・弱点特効・挑戦者・渾身・黒蝕一体Ⅰ・無我の境地・根性【果敢】を組んだ標準例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 220,
        baseAffinity: 5,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 45,
        elementHitzone: 20,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        attack_boost: { level: 3, uptime: 1 },
        critical_boost: { level: 5, uptime: 1 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 5, uptime: 0.8 },
        maximum_might: { level: 3, uptime: 0.7 },
        burst: { level: 1, uptime: 0.8 },
        antivirus: { level: 3, uptime: 0.7 },
        black_eclipse: { level: 1, uptime: 0.7 },
        lords_soul: { level: 1, uptime: 0.9 },
      },
    },
  },
  {
    id: 'element_crit',
    name: '属性会心型',
    description:
      '手数武器（MV20）で属性攻撃強化・会心撃【属性】・連撃5・災禍転福・黒蝕一体Ⅰ・宣戦呼応Ⅰを組んだ例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'dual_blades',
        baseAttack: 210,
        baseAffinity: 10,
        baseElement: 320,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 20,
        rawHitzone: 45,
        elementHitzone: 30,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        element_attack: { level: 3, uptime: 1 },
        critical_element: { level: 3, uptime: 1 },
        critical_boost: { level: 3, uptime: 1 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 5, uptime: 0.8 },
        burst: { level: 5, uptime: 0.85 },
        coalescence: { level: 3, uptime: 0.5 },
        antivirus: { level: 3, uptime: 0.7 },
        black_eclipse: { level: 1, uptime: 0.7 },
        mutual_hostility: { level: 1, uptime: 0.7 },
      },
    },
  },
  {
    id: 'overcap_demo',
    name: '過剰会心チェック',
    description:
      'スキル合計100%（黒蝕一体Ⅰ＋無我の境地3＋弱特5＋挑戦5＋渾身3）に武器会心5%・傷口25%が重なり超過する実戦的な例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'sword_and_shield',
        baseAttack: 215,
        baseAffinity: 5,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 20,
        rawHitzone: 45,
        elementHitzone: 20,
        woundUptime: 0.25,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        critical_boost: { level: 5, uptime: 1 },
        agitator: { level: 5, uptime: 0.75 },
        weakness_exploit: { level: 5, uptime: 0.85 },
        maximum_might: { level: 3, uptime: 0.8 },
        burst: { level: 1, uptime: 0.8 },
        antivirus: { level: 3, uptime: 0.75 },
        black_eclipse: { level: 1, uptime: 0.75 },
      },
    },
  },
  {
    id: 'guard_raw',
    name: 'ガード物理重視型',
    description:
      '攻めの守勢・攻撃Lv5・根性【果敢】の独立乗算に連撃強化Ⅰを組み合わせた物理寄せ例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'lance',
        baseAttack: 230,
        baseAffinity: 5,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 60,
        elementHitzone: 10,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        attack_boost: { level: 5, uptime: 1 },
        critical_boost: { level: 3, uptime: 1 },
        offensive_guard: { level: 3, uptime: 0.6 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 5, uptime: 0.8 },
        counterstrike: { level: 3, uptime: 0.4 },
        burst: { level: 1, uptime: 0.8 },
        burst_boost: { level: 1, uptime: 0.8 },
        lords_soul: { level: 1, uptime: 0.9 },
      },
    },
  },
  {
    id: 'evade_rush',
    name: '巧撃・回避型',
    description:
      '巧撃Lv5と千刃の身躱しⅡ（4部位）を中心に逆襲・挑戦者・弱点特効を合わせた回避主体例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'switch_axe',
        baseAttack: 225,
        baseAffinity: 10,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 35,
        rawHitzone: 45,
        elementHitzone: 20,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        critical_boost: { level: 5, uptime: 1 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 5, uptime: 0.8 },
        counterstrike: { level: 3, uptime: 0.4 },
        burst: { level: 1, uptime: 0.8 },
        adrenaline_rush: { level: 5, uptime: 0.6 },
        seregios_tenacity: { level: 2, uptime: 0.5 },
      },
    },
  },
]
