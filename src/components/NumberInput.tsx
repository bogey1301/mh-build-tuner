import { useState } from 'react'
import { clamp } from '../core/math'

export interface NumberInputProps {
  readonly id: string
  readonly value: number
  readonly min: number
  readonly max: number
  readonly step: number
  readonly disabled?: boolean
  readonly placeholder?: string
  /** true の場合、入力途中の 0 は親へ即時反映せずフォーカス外れ時に確定する */
  readonly deferZeroCommit?: boolean
  readonly className: string
  readonly onCommit: (nextValue: number) => void
}

/**
 * 入力途中（空欄や「-」のみの状態）を許容する数値入力コンポーネント。
 * フォーカス中はローカルの draft 文字列を表示し、有効な数値になった時点で親へ反映する。
 * フォーカス外れ時やプリセット切替時は、常に親の確定値（クランプ済み）へ表示を揃える。
 */
export function NumberInput({
  id,
  value,
  min,
  max,
  step,
  disabled = false,
  placeholder,
  deferZeroCommit = false,
  className,
  onCommit,
}: NumberInputProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [draft, setDraft] = useState(String(value))

  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      placeholder={placeholder}
      value={disabled ? '' : isFocused ? draft : String(value)}
      onFocus={() => {
        setDraft(String(value))
        setIsFocused(true)
      }}
      onChange={(e) => {
        const raw = e.target.value
        setDraft(raw)

        // 空欄やマイナス記号のみなど、入力途中の状態では親の値を上書きしない
        if (raw.trim() === '' || raw === '-') {
          return
        }
        const parsed = Number(raw)
        if (Number.isFinite(parsed)) {
          const clamped = clamp(parsed, min, max)
          // 打ち直し途中の 0（例: 300 -> 00 -> 200）で即座に無効化されないよう確定を遅らせる
          if (deferZeroCommit && clamped === 0) {
            return
          }
          onCommit(clamped)
        }
      }}
      onBlur={() => {
        setIsFocused(false)
        if (draft.trim() === '' || draft === '-') {
          return
        }
        const parsed = Number(draft)
        if (Number.isFinite(parsed)) {
          onCommit(clamp(parsed, min, max))
        }
      }}
      className={className}
    />
  )
}
