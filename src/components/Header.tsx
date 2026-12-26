import type { BuildPreset, GameDataset, GameId } from '../core/types'
import { AVAILABLE_GAMES } from '../data'

/**
 * Header コンポーネントが受け取る Props（引数オブジェクトの型）。
 */
interface HeaderProps {
  readonly currentGame: GameDataset
  readonly presets: readonly BuildPreset[]
  readonly activePresetId: string | null
  readonly onChangeGame: (gameId: GameId) => void
  readonly onApplyPreset: (preset: BuildPreset) => void
}

/**
 * 画面上部のヘッダー。
 * タイトル、将来の作品切替セレクター、サンプルプリセット読込ボタンを配置する。
 */
export function Header({
  currentGame,
  presets,
  activePresetId,
  onChangeGame,
  onApplyPreset,
}: HeaderProps) {
  return (
    <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-50">
                モンハン火力効率シミュレーター
              </h1>
              <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                期待値・スキル増減ランキング
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              発動率スライダーで平均期待値と「削る／足すおすすめ順」を即座に計算
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 作品切替（将来のライズ・ワールド追加に対応） */}
          <label className="sr-only" htmlFor="game-selector">
            対象作品
          </label>
          <select
            id="game-selector"
            value={currentGame.id}
            onChange={(e) => onChangeGame(e.target.value as GameId)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-amber-400 focus:outline-none"
          >
            {AVAILABLE_GAMES.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>

          <span className="hidden h-5 w-px bg-slate-800 sm:inline-block" />

          {/* プリセット読込ボタン群 */}
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((preset) => {
              const isActive = preset.id === activePresetId
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.description}
                  onClick={() => onApplyPreset(preset)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  {preset.name}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
