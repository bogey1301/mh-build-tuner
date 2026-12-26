/**
 * 入力値の上下限および既定値を一元管理する定数。
 * UI 入力欄（NumberInput 等）と localStorage 復元時のクランプ処理の双方で共有し、
 * 「入力できたのにリロードで丸められる」不整合を防ぐ。
 */
export const BUILD_LIMITS = {
  baseAttack: { min: 0, max: 1000 },
  baseAffinity: { min: -100, max: 100 },
  baseElement: { min: 0, max: 2000 },
  motionValue: { min: 1, max: 300 },
  rawHitzone: { min: 1, max: 100 },
  elementHitzone: { min: 0, max: 100 },
  bonusAttackFlat: { min: 0, max: 500 },
  uptime: { min: 0, max: 1 },
  defaultCriticalDistanceUptime: 0.85,
} as const

/**
 * 数値を [min, max] の範囲に収める（クランプ処理）。
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * JavaScript の -0 を 0 に正規化する。
 */
export function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value
}
