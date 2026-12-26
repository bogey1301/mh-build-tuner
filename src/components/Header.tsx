import type { GameDataset, GameId } from '../core/types'
import { AVAILABLE_GAMES } from '../data'

/**
 * Header コンポーネントが受け取る Props（引数オブジェクトの型）。
 */
interface HeaderProps {
  readonly currentGame: GameDataset
  readonly onChangeGame: (gameId: GameId) => void
}

/**
 * 画面上部のヘッダー。
 * タイトルと将来の作品切替セレクターを配置する。
 */
export function Header({ currentGame, onChangeGame }: HeaderProps) {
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
        </div>
      </div>
    </header>
  )
}
