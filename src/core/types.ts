/**
 * 対応作品の識別子。
 * 将来ライズやワールドを追加する場合は、ここにリテラル型を追加する。
 * （Java の enum に近いが、erasableSyntaxOnly 設定と相性の良い文字列ユニオン型を採用）
 */
export type GameId = 'wilds'

/**
 * 1レベル分のスキル効果量。
 * オプション項目（`?`）は未指定なら効果なし（0）として扱う。
 */
export interface SkillEffect {
  /** 基礎攻撃力の固定加算値（例: +20） */
  readonly attackFlat?: number
  /** 基礎攻撃力の割合乗算補正（%。例: 4 なら ×1.04） */
  readonly attackPercent?: number
  /** 会心率の加算値（%。例: 15 なら +15%） */
  readonly affinity?: number
  /** 傷口攻撃時の追加会心率（%。弱点特効の傷口ボーナス用） */
  readonly woundAffinityBonus?: number
  /** 物理会心ダメージ倍率への加算値（例: 超会心で +0.03 や +0.15） */
  readonly criticalMultiplierBonus?: number
  /** 表示属性値の固定加算値（例: +40, +60） */
  readonly elementFlat?: number
  /** 属性値の割合乗算補正（%。例: 20 なら ×1.20） */
  readonly elementPercent?: number
  /** 会心発生時の属性ダメージ倍率への加算値（例: 会心撃【属性】で +0.05〜+0.15） */
  readonly criticalElementBonus?: number
}

/**
 * スキルの分類。
 * 未指定時は通常スキル（'standard'）として扱う。
 */
export type SkillCategory = 'standard' | 'series' | 'group'

/**
 * スキル1つ分のマスタ定義（src/data/<game>/skills.ts で定義）。
 * Java のマスタデータ用 Entity / DTO に相当する。
 */
export interface SkillDefinition {
  /** 作品内で一意なスキルID（例: 'agitator'） */
  readonly id: string
  /** スキル種別（未指定時は 'standard'） */
  readonly category?: SkillCategory
  /** 画面表示名（例: '挑戦者'） */
  readonly name: string
  /** 効果の簡易説明 */
  readonly description: string
  /** 最大レベル（effectsByLevel の要素数と一致） */
  readonly maxLevel: number
  /** 条件付きスキルか（true の場合、発動率スライダーを表示） */
  readonly isConditional: boolean
  /** 発動率スライダーの初期値（0.0 〜 1.0。常時スキルは常に 1.0 扱い） */
  readonly defaultUptime: number
  /** 発動率の目安に関する短い根拠コメント（条件付きスキル向け・任意） */
  readonly uptimeHint?: string
  /**
   * Lv1 〜 maxLevel までの既定効果量リスト（合計効果値）。
   * 例: effectsByLevel[0] が Lv1、effectsByLevel[4] が Lv5 の効果。
   */
  readonly effectsByLevel: readonly SkillEffect[]
  /**
   * 武器種グループ別の効果量上書きテーブル（任意）。
   * 選択中の武器種の groupIds に一致するキーがあれば優先し、
   * なければ既定の effectsByLevel を使用する。
   */
  readonly effectsByGroup?: Readonly<Record<string, readonly SkillEffect[]>>
  /**
   * このスキルを有効に使える武器種が持つべきグループタグ（任意）。
   * 例: ガード可能武器のみの「攻めの守勢」なら 'can_guard'。
   * 未指定の場合は全武器種で利用可能として扱う。
   */
  readonly requiredWeaponGroupId?: string
  /**
   * このスキルを発動させる前提となるスキルID（任意）。
   * 例: 連撃強化は 'burst' が Lv1 以上でのみ有効。
   */
  readonly requiredSkillId?: string
  /**
   * レベルごとのラベル上書き（任意）。
   * 例: シリーズスキル（2部位 / 4部位）やグループスキル（3部位）の補足表示に利用。
   */
  readonly levelLabels?: readonly string[]
}

/**
 * 武器種マスタ定義。
 * スキルごとに異なる武器種グループを groupIds タグで表すことで、
 * src/core/ を特定作品に依存させずに補正分岐を実現する。
 */
export interface WeaponTypeDefinition {
  /** 武器種ID（例: 'great_sword', 'dual_blades'） */
  readonly id: string
  /** 画面表示名（例: '大剣', '双剣'） */
  readonly label: string
  /** スキル効果のグループ分岐に使うタグ一覧 */
  readonly groupIds: readonly string[]
  /** 斬れ味補正を適用するか（未指定時は true。遠距離武器は false） */
  readonly usesSharpness?: boolean
  /** 武器種選択時に自動セットする代表モーション値（MV）の目安（任意） */
  readonly defaultMotionValue?: number
  /** 表示攻撃力 = 基礎攻撃力 × weaponCoefficient の武器係数（任意） */
  readonly attackBloatMultiplier?: number
}

/**
 * 遠距離武器の弾種・ビンごとの適正距離プロファイル。
 * 任意の倍率入力をさせず、メイン弾種を選ぶだけで距離外（白照準）の物理補正を決める。
 */
export interface RangedAmmoProfile {
  /** プロファイルID（例: 'bowgun_normal'） */
  readonly id: string
  /** プルダウン表示名（例: '通常弾', '接撃ビン'） */
  readonly label: string
  /** 対象となる武器種ID一覧 */
  readonly weaponTypeIds: readonly string[]
  /** 距離外補正の区分表示（例: '近すぎ', '遠すぎ'） */
  readonly penaltyTypeLabel: string
  /** 適正距離外（白照準・ヒットあり）の物理ダメージ倍率 */
  readonly outOfRangeMultiplier: number
  /** 画面に表示する短い補足説明 */
  readonly note: string
}

/**
 * 斬れ味ゲージごとの補正定義。
 */
export interface SharpnessLevel {
  /** 識別子（例: 'white', 'blue'） */
  readonly id: string
  /** 画面表示名（例: '白', '青'） */
  readonly label: string
  /** 物理ダメージ補正倍率（例: 白なら 1.32） */
  readonly rawMultiplier: number
  /** 属性ダメージ補正倍率（例: 白なら 1.15） */
  readonly elementMultiplier: number
}

/**
 * 作品ごとの一時バフ（護符・薬・種・粉塵など）のクイック加算チップ定義。
 */
export interface AttackBuffPreset {
  readonly id: string
  readonly label: string
  readonly bonus: number
}

/**
 * 動作確認・初期表示用のサンプルビルド定義。
 */
export interface BuildPreset {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly build: BuildConfig
}

/**
 * 1作品分のマスタデータ一式。
 * calculator.ts などは作品名を意識せず、このインターフェースだけを受け取る。
 */
export interface GameDataset {
  readonly id: GameId
  readonly name: string
  /** 通常の物理会心ダメージ倍率（例: 1.25） */
  readonly baseCriticalMultiplier: number
  /** マイナス会心時の物理ダメージ倍率（例: 0.75） */
  readonly negativeCriticalMultiplier: number
  /** 初期選択される斬れ味ID */
  readonly defaultSharpnessId: string
  /** 斬れ味定義リスト */
  readonly sharpnessLevels: readonly SharpnessLevel[]
  /** 初期選択される武器種ID */
  readonly defaultWeaponTypeId: string
  /** 武器種定義リスト */
  readonly weaponTypes: readonly WeaponTypeDefinition[]
  /** 遠距離武器用の弾種・ビン適正距離プロファイル一覧 */
  readonly rangedAmmoProfiles: readonly RangedAmmoProfile[]
  /** スキル定義リスト */
  readonly skills: readonly SkillDefinition[]
  /** 一時バフのクイック加算チップ一覧 */
  readonly attackBuffPresets: readonly AttackBuffPreset[]
  /** サンプルビルドプリセット一覧 */
  readonly presets: readonly BuildPreset[]
}

/**
 * 武器の基礎ステータス入力値。
 */
export interface WeaponStats {
  /** 選択中の武器種ID（スキル倍率のグループ分岐に使用） */
  readonly weaponTypeId: string
  /** 武器の基礎攻撃力（表示攻撃力ではなく武器係数なしの値） */
  readonly baseAttack: number
  /** 武器の素の会心率（%。負の値も可） */
  readonly baseAffinity: number
  /** 武器の素の属性値（表示属性値。内部で 1/10 して実属性値へ換算） */
  readonly baseElement: number
  /** 選択中の斬れ味ID */
  readonly sharpnessId: string
}

/**
 * 物理と属性のダメージ比率を決める想定条件（Java の Value Object 相当）。
 * 例: 片手・双剣はモーション値低め、大剣は高め。
 */
export interface TargetConditions {
  /** 代表モーション値（MV。例: 双剣20 / 太刀35 / 大剣80） */
  readonly motionValue: number
  /** 想定する物理肉質（0 〜 100。例: 弱点 55） */
  readonly rawHitzone: number
  /** 想定する属性肉質（0 〜 100。例: 弱点 25） */
  readonly elementHitzone: number
  /** 遠距離武器の適正距離維持率（0.0 〜 1.0。未指定時は 1.0） */
  readonly criticalDistanceUptime?: number
  /** 遠距離武器のメイン弾種・ビンプロファイルID（未指定時は武器種の先頭プロファイル） */
  readonly rangedAmmoProfileId?: string
  /** 傷口を攻撃できる割合（0.0 〜 1.0。未指定時は 0.0＝傷口ボーナス未反映） */
  readonly woundUptime?: number
  /** 護符・鬼人薬・種・粉塵・食事などの一時バフ基礎攻撃力加算合計（未指定時は 0） */
  readonly bonusAttackFlat?: number
}

/**
 * 1つのスキルに対するユーザー設定状態。
 */
export interface SkillState {
  /** 現在のスキルレベル（0 〜 maxLevel） */
  readonly level: number
  /** 発動率（0.0 〜 1.0。0% = 0.0、100% = 1.0） */
  readonly uptime: number
}

/**
 * 現在のビルド構成一式。
 */
export interface BuildConfig {
  readonly gameId: GameId
  readonly weapon: WeaponStats
  readonly target: TargetConditions
  /**
   * スキルIDをキーにした状態マップ。
   * Java でいう Map<String, SkillState> に相当する。
   */
  readonly skills: Readonly<Record<string, SkillState>>
}

/**
 * 期待値計算の結果。
 */
export interface ExpectedValueResult {
  /** 発動率を加味した平均実効攻撃力 */
  readonly effectiveAttack: number
  /** 発動率を加味した平均実効属性値（表示値スケール） */
  readonly effectiveElement: number
  /** 発動率を加味した平均実効会心率（%。-100 〜 100） */
  readonly effectiveAffinity: number
  /** 適用される物理会心ダメージ倍率（超会心等込み） */
  readonly criticalMultiplier: number
  /** 適用される属性会心ダメージ倍率（会心撃【属性】込み） */
  readonly criticalElementMultiplier: number
  /** 適用される斬れ味物理補正倍率 */
  readonly sharpnessMultiplier: number
  /** 適用される斬れ味属性補正倍率 */
  readonly elementSharpnessMultiplier: number
  /** 適用される適正距離の物理期待倍率（近接武器は常に 1.0） */
  readonly distanceMultiplier: number
  /** 物理生期待値（肉質・モーション値を掛けない従来指標） */
  readonly rawEffectiveValue: number
  /** 1ヒットあたりの物理期待ダメージ（MV・物理肉質込み） */
  readonly rawExpectedDamage: number
  /** 1ヒットあたりの属性期待ダメージ（属性肉質・会心撃【属性】込み） */
  readonly elementExpectedDamage: number
  /** 1ヒットあたりの総合期待ダメージ（物理 + 属性） */
  readonly expectedValue: number
}

/**
 * 引き算ランキングの1行分データ。
 * 対象スキルを 1Lv 下げたときの期待値変化量を表す。
 */
export interface SubtractionRankItem {
  readonly skillId: string
  readonly skillName: string
  readonly category?: SkillCategory
  readonly currentLevel: number
  readonly nextLevel: number
  /** 1Lv 下げた場合の新しい総合期待ダメージ */
  readonly nextExpectedValue: number
  /** 期待ダメージの差分（通常は 0 以下の値。例: -1.4） */
  readonly damageDelta: number
  /** 現在の期待値からの低下率（%。例: 1.25 は「1.25%ダウン」） */
  readonly lossRatePercent: number
}

/**
 * 足し算ランキングの1行分データ。
 * 対象スキルを 1Lv 上げたときの期待値変化量を表す。
 */
export interface AdditionRankItem {
  readonly skillId: string
  readonly skillName: string
  readonly category?: SkillCategory
  readonly currentLevel: number
  readonly nextLevel: number
  /** 1Lv 上げた場合の新しい総合期待ダメージ */
  readonly nextExpectedValue: number
  /** 期待ダメージの差分（通常は 0 以上の値。例: +1.8） */
  readonly damageDelta: number
  /** 現在の期待値からの上昇率（%。例: 2.40 は「+2.40%アップ」） */
  readonly gainRatePercent: number
}
