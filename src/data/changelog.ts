import type { Locale } from '../i18n/types'

/**
 * 更新履歴の1エントリ（1リリース分）。
 */
export interface ChangelogEntry {
  /** セマンティックバージョン（X.Y.Z） */
  readonly version: string
  /** リリース日（YYYY-MM-DD） */
  readonly date: string
  /** 言語別の変更内容リスト */
  readonly changes: Readonly<Record<Locale, readonly string[]>>
}

/**
 * アプリ全体の更新履歴（先頭が最新バージョン）。
 * リリース時は先頭へエントリを追加し、package.json の version と合わせる。
 */
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '1.1.0',
    date: '2026-12-31',
    changes: {
      ja: [
        '攻撃力・属性値の割合補正を独立乗算で厳密計算するように変更し、期待値の確率加重平均を DP 畳み込みで高速化',
        'シリーズスキル8種・グループスキル3種・巧撃・無我の境地を追加（前提スキル連動・カテゴリバッジ表示に対応）',
        '「テンプレート」を「構成サンプル」へ名称変更し、全5セットを最新スキル構成で再構築（現実的な過剰会心チェック・巧撃・回避型を追加）',
        'アプリバージョンの表示と更新履歴モーダルを追加',
        'スキル一覧にカテゴリ別タブと Lv0 発動率スライダーの折りたたみを追加し、ランキングを上位8件の初期表示＋展開式に整理',
      ],
      en: [
        'Switched percentage attack/element bonuses to exact independent multiplication and sped up probability-weighted EV calculation via DP convolution',
        'Added 8 Set Bonus skills, 3 Group skills, Adrenaline Rush, and Antivirus with prerequisite linking and category badges',
        'Renamed "Presets" to "Sample Builds" and rebuilt all 5 sample sets around the latest skill roster (including realistic Overcap Affinity and Evade Rush)',
        'Added app version display and Changelog modal',
        'Added category tabs and collapsible Lv0 uptime sliders to Skills panel, plus Top 8 toggle and tighter spacing in Rankings',
      ],
    },
  },
  {
    version: '1.0.1',
    date: '2026-12-28',
    changes: {
      ja: [
        '日本語・英語（JA / EN）の多言語対応を追加（ヘッダー右上で切替・ブラウザ言語を自動判定）',
        '公開 URL をカスタムドメインへ移行し、攻撃スタイル・肉質条件パネルを折りたたみ式に改善',
      ],
      en: [
        'Added Japanese / English (JA / EN) localization with header toggle and automatic browser-language detection',
        'Migrated public URL to custom domain and made the Attack Style & Hitzones panel collapsible',
      ],
    },
  },
  {
    version: '1.0.0',
    date: '2026-12-27',
    changes: {
      ja: [
        'モンハン火力効率シミュレーター初版公開',
        '発動率スライダー込みの平均期待値計算、削る／足すおすすめ順ランキング、14武器種グループ・遠距離適正距離補正、localStorage 自動保存を実装',
      ],
      en: [
        'Initial release of MH Damage Efficiency Simulator',
        'Implemented uptime-weighted EV calculation, Cut / Add Priority rankings, 14 weapon-type groups, ranged critical distance falloff, and localStorage auto-save',
      ],
    },
  },
]

/** 現在のアプリバージョン（先頭エントリから自動導出） */
export const APP_VERSION = CHANGELOG[0].version

/** 最新リリースの更新日（YYYY-MM-DD） */
export const APP_UPDATED_AT = CHANGELOG[0].date
