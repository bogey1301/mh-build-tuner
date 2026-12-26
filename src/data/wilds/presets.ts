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
    id: 'element_crit',
    name: '属性会心型',
    description: '手数武器（MV20）で属性攻撃強化・会心撃【属性】・連撃・災禍転福を組んだ例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'dual_blades',
        baseAttack: 200,
        baseAffinity: 15,
        baseElement: 300,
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
        maximum_might: { level: 3, uptime: 0.6 },
        burst: { level: 5, uptime: 0.85 },
        coalescence: { level: 3, uptime: 0.3 },
      },
    },
  },
  {
    id: 'crit_balance',
    name: '会心バランス型',
    description: '白ゲージ無属性武器に超会心・挑戦者・弱点特効・渾身・連撃を積んだ標準例',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'long_sword',
        baseAttack: 220,
        baseAffinity: 15,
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
        critical_eye: { level: 2, uptime: 1 },
        critical_boost: { level: 5, uptime: 1 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 5, uptime: 0.8 },
        maximum_might: { level: 3, uptime: 0.7 },
        burst: { level: 1, uptime: 0.8 },
      },
    },
  },
  {
    id: 'overcap_demo',
    name: '過剰会心チェック',
    description: '会心スキルを重ねて100%を超過させた例。引き算ランキングの効果が見やすい',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'sword_and_shield',
        baseAttack: 210,
        baseAffinity: 25,
        baseElement: 0,
        sharpnessId: 'white',
      },
      target: {
        motionValue: 20,
        rawHitzone: 45,
        elementHitzone: 20,
      },
      skills: {
        ...createDefaultWildsSkillStates(),
        critical_eye: { level: 5, uptime: 1 },
        critical_boost: { level: 3, uptime: 1 },
        agitator: { level: 5, uptime: 0.8 },
        weakness_exploit: { level: 5, uptime: 0.9 },
        maximum_might: { level: 3, uptime: 0.85 },
        latent_power: { level: 3, uptime: 0.4 },
      },
    },
  },
  {
    id: 'guard_raw',
    name: 'ガード物理重視型',
    description: '攻めの守勢と攻撃Lv5を中心に組んだ物理寄せ構成',
    build: {
      gameId: 'wilds',
      weapon: {
        weaponTypeId: 'lance',
        baseAttack: 230,
        baseAffinity: 0,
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
        offensive_guard: { level: 3, uptime: 0.5 },
        agitator: { level: 5, uptime: 0.7 },
        weakness_exploit: { level: 4, uptime: 0.8 },
        counterstrike: { level: 3, uptime: 0.4 },
      },
    },
  },
]
