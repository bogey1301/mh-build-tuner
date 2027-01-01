# モンハン火力効率シミュレーター（mh-build-tuner）

![モンハン火力効率シミュレーター](public/og-image.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-mh--build--tuner.bogey1301.com-f59e0b?style=flat-square)](https://mh-build-tuner.bogey1301.com/)
[![Version](https://img.shields.io/badge/version-1.1.0-334155?style=flat-square)](https://github.com/bogey1301/mh-build-tuner/blob/main/src/data/changelog.ts)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)
[![Language: JA / EN](https://img.shields.io/badge/lang-JA%20%7C%20EN-38bdf8?style=flat-square)](#主な機能)

**期待値・スキル増減ランキング**に特化した、モンスターハンターシリーズ向け（現在は **モンスターハンターワイルズ** 対応・将来他作品へ拡張可能）の 1 画面完結ツールです。

- **公開サイト**: https://mh-build-tuner.bogey1301.com/

> **English Summary:** An unofficial, single-screen damage EV & skill priority simulator for **Monster Hunter Wilds** (JA / EN bilingual). Set uptime sliders (`0–100%`) for conditional skills to compute exact probability-weighted expected damage and instantly rank the best skills to **cut** or **add** by 1 level.

## 主な機能

- **発動率スライダーによる平均期待値計算**
  - 条件付きスキル（挑戦者・弱点特効・渾身・力の解放・連撃・災禍転福・逆襲・攻めの守勢・フルチャージ・逆恨み・巧撃・無我の境地）および主要なシリーズスキル・グループスキル（黒蝕一体・連撃強化・宣戦呼応・蒼雷一閃・束縛反攻・力自慢・蛮勇の食卓・千刃の身躱し・根性【果敢】・死中に活・不屈）ごとに `0〜100%` の発動率を設定可能（各スキルに「低い／高い」の目安説明を表示）
  - 攻撃力・属性値の割合補正は独立乗算（`Π(1 + r_i)` の後に固定加算を合算）で計算し、DP 畳み込みで厳密な確率加重平均を高速算出（会心率 100% 超過ロスは物理・属性双方へ反映）
  - 前提スキル連動（`連撃強化 → 連撃`、`無我の境地 → 黒蝕一体`、`千刃の身躱し → 巧撃`）および無属性時の属性専用スキル（宣戦呼応等）は自動でランキング対象外になる
- **物理＋属性期待値＆14武器種グループ対応**
  - 代表モーション値（MV）・物理肉質・属性肉質をもとに、1ヒット総合期待ダメージと物理／属性内訳を表示
  - 武器種ごとの補正差（会心撃【属性】・災禍転福・連撃）を自動適用し、遠距離武器（ライト・ヘビィ・弓）は斬れ味補正を `1.00` 固定にしてメイン弾種／ビンのプルダウン＋維持率スライダーで適正距離補正（白照準・物理のみ）を適用
- **スキル増減ランキング（タブ切替・上位8件表示）**
  - **削るおすすめ順**: 各発動スキルを `1Lv` 下げたときの期待値ダウン率を、損失が小さい順に一覧表示
  - **足すおすすめ順**: 最大レベル未満のスキルを `1Lv` 上げたときの上昇率を大きい順に一覧表示（武器種非対応スキル・無属性時の属性専用スキルは自動除外）
  - 初期表示は上位 8 件に絞り、ボタンで全件展開可能
- **初心者にも分かりやすい入力＆段階的開示**
  - 武器ステータスパネル上部の構成サンプルボタン（全 5 セット／初回表示は「会心バランス型」の無属性武器）
  - **表示攻撃力 ↔ 基礎攻撃力** の自動換算モード（14 武器種係数対応）と、**無属性武器／属性武器** の 2 択切替（直前の属性値を記憶）
  - 攻撃スタイル（武器種切替で自動選択）・想定相手の代表パターン＆肉質 3 段階ボタン・適正距離維持率の「低め / 普通 / 高め」目安ボタン
  - 折りたたみで詳細数値（MV・肉質・弱点特効の傷口ボーナス・一時バフ加算）を調整可能（スライダーは `5%` 刻み）
  - スキル一覧のカテゴリ別タブ、Lv0 発動率スライダーの折りたたみ、「発動中のみ」「非対応を隠す」絞り込みトグル
- **日英多言語対応（JA / EN）＆更新履歴モーダル**
  - ヘッダー右上で日本語／英語を切り替え可能（初回はブラウザ言語を自動判定）
  - フッターのバージョン表示（例: `v1.1.0`）から更新履歴モーダルを確認可能
- **自動保存**
  - 入力内容はブラウザの `localStorage`（キー: `mh-build-tuner:state:v1`）に自動保存・復元されます

## 技術スタック

- Vite + React + TypeScript
- Tailwind CSS v4（`@tailwindcss/vite`）
- Vitest（単体テスト）
- oxlint（Lint）
- Cloudflare Workers（静的アセット配信）

## ディレクトリ構成

Java での層対応を意識して、計算ロジックと UI を分離しています。

```text
mh-build-tuner/
├── .github/
│   ├── ISSUE_TEMPLATE/       # 不具合・データ修正報告テンプレート
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml      # Lint / テスト / ビルド CI
├── public/
│   ├── favicon.svg           # オリジナルファビコン
│   ├── og-image.png          # OGP / SNS シェア用画像
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── core/                 # 作品共通の計算エンジン（React非依存・Domain Service / Model）
│   │   ├── types.ts          # 型定義（Model / Interface / DTO）
│   │   ├── math.ts           # クランプ・-0正規化・入力値上下限定数
│   │   ├── calculator.ts     # 発動率込み期待値計算・武器種判定ヘルパー
│   │   ├── ranking.ts        # 削る／足すおすすめ順ランキング計算
│   │   └── *.test.ts         # 計算エンジン単体テスト
│   ├── data/                 # 作品別マスタデータ（Master Data / Registry）
│   │   ├── index.ts          # 作品IDごとのデータセット取得窓口
│   │   ├── changelog.ts      # アプリバージョン・更新履歴（日英）
│   │   ├── changelog.test.ts # package.json version との整合性テスト
│   │   └── wilds/            # モンスターハンターワイルズ用データ
│   │       ├── weaponTypes.ts
│   │       ├── rangedProfiles.ts
│   │       ├── sharpness.ts
│   │       ├── skills.ts
│   │       ├── buffs.ts
│   │       ├── presets.ts
│   │       ├── index.ts
│   │       └── dataset.test.ts
│   ├── i18n/                 # 多言語対応（JA / EN）
│   │   ├── types.ts
│   │   ├── translations.ts   # UI テキスト・マスタデータ英語辞書
│   │   ├── context.ts
│   │   ├── I18nContext.tsx
│   │   ├── index.ts
│   │   └── translations.test.ts
│   ├── hooks/                # 状態管理・再計算・保存（Controller / ViewModel / Serializer）
│   │   ├── useBuildTuner.ts  # 画面状態と計算呼び出し
│   │   ├── tunerStorage.ts   # localStorage 保存・復元・検証
│   │   └── tunerStorage.test.ts
│   ├── components/           # 画面パーツ（View）
│   │   ├── Header.tsx
│   │   ├── NumberInput.tsx
│   │   ├── WeaponForm.tsx
│   │   ├── RangedDistanceSection.tsx
│   │   ├── TargetConditionsSection.tsx
│   │   ├── SkillPanel.tsx
│   │   ├── SummaryCard.tsx
│   │   ├── RankingPanel.tsx
│   │   └── ChangelogModal.tsx
│   ├── App.tsx               # 1画面レイアウト組み立て・計算前提フッター
│   ├── index.css             # Tailwind CSS v4 エントリー
│   └── main.tsx              # アプリエントリーポイント
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
├── vite.config.ts
└── wrangler.jsonc            # Cloudflare Workers デプロイ設定
```

## コマンド

```powershell
# 依存関係インストール
npm install

# 開発サーバー起動
npm run dev

# 単体テスト実行（Vitest）
npm test

# 監視モードでテスト実行
npm run test:watch

# 型チェック＆本番ビルド
npm run build

# Lint 実行
npm run lint
```

## 計算の前提・制限事項

- 条件付きスキル同士は独立に発動するとみなし、DP 畳み込みで厳密な確率加重平均を算出しています。
- 弱点特効は既定で有効部位（肉質 45 以上）の会心率のみを反映し、傷口ボーナス（`+3〜+20%`）と一時バフ（護符・鬼人薬G・種・粉塵等）は「上級者向け詳細設定」から任意で加算できます。
- 連撃は 5 回継続ヒット時の数値を使用し、属性値の上限（キャップ）は未考慮です。
- 遠距離武器（ライトボウガン・ヘビィボウガン・弓）では斬れ味補正を `1.00` 固定とし、散弾・接撃ビンは遠すぎ（白照準）、その他は近すぎ（白照準）の物理減衰のみ適用します（射程外 `OUT OF RANGE`・弾／ビン固有倍率は対象外）。

## データ・計算式・免責事項

- 本ツールは非公式のファンメイドツールであり、株式会社カプコンおよび関係各社とは一切関係ありません。
- 「モンスターハンター」「モンハン」は株式会社カプコンの登録商標です。
- ゲーム内で公式に数値や仕様が明示されていない以下の項目は、ゲーム内挙動およびインターネット上で広く共有されている一般的な公開・検証情報を参考に独自整理した目安値・近似仕様です。
  - **ダメージ計算式・適用順序**: 物理／属性の計算式（属性値の `1/10` 換算を含む）、割合補正と固定加算の適用順、マイナス会心時の属性非減衰、適正距離補正が物理のみへ適用される挙動
  - **各種補正値・係数**: スキル効果値（弱点特効の傷口ボーナスを含む）、斬れ味補正（物理・属性）、武器係数（表示攻撃力との換算）、適正距離外（白照準）の物理減衰倍率
  - **武器種・スキルの分類仕様**: 会心撃【属性】・災禍転福・連撃の武器種グループ分け（なおガード可能 6 武器種の区分は公式 Web マニュアル・武器紹介に基づく）
  - **一時バフの仕様**: 力の護符・鬼人薬グレート・怪力の種・鬼人の粉塵の加算値および重複関係
- 条件付きスキル同士の独立仮定・確率加重平均、攻撃スタイル／肉質の段階プリセットおよび既定モーション値は、ビルド調整を簡潔に行うための本ツール独自の近似・抽象化です。
- 画面上の説明文・UI 構成は本ツール向けに独自に記述しており、特定の攻略サイトやデータベースの文章・レイアウトの転載は行っていません。
- ゲームのアップデートや弾種・武器種ごとの細かな仕様差により、実際のダメージと異なる場合があります。誤りや更新が必要な箇所があれば [Issues](https://github.com/bogey1301/mh-build-tuner/issues) よりお知らせください。
- **参考バージョン**: モンスターハンターワイルズ Steam 版 `Ver. 1.043.00.00` 時点（2026-12-26 参照／※ `Ver. 1.043.00.02` は Nintendo Switch 2 版向けホットフィックス）。

## 将来の拡張予定

- 基準ビルドのピン留め A/B 比較・URL 共有
- 他作品（ライズ・ワールド等）のデータ追加（`src/data/<game>/` を追加して `src/data/index.ts` に登録）
- 外部 DB（`wilds.mhdb.io` 等）からのスナップショット取り込みスクリプト

## ライセンス

ソースコードは [MIT License](LICENSE) の下で公開しています。  
※ このライセンスは本リポジトリのソースコードに適用され、株式会社カプコンが保有する商標・ゲーム内名称・関連権利には適用されません。
