import { metacriticStyle } from '../../utils/metacriticStyle.js'
import { Link, useLocation } from 'react-router-dom'
import { Star } from 'lucide-react'
import GameImage from '../common/GameImage'

export default function GameCard({ game, priority = false }) {
  const { pathname, search } = useLocation()
  return (
    <Link
      to={`/games/${game.id}`}
      state={{ origin: pathname, search }}
      className="group block min-w-0 overflow-hidden rounded-2xl border border-border bg-surface
        transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg hover:shadow-primary/15"
    >
      <div className="relative">
        <GameImage
          key={game.background_image}
          src={game.background_image}
          alt={game.name}
          priority={priority}
        />
        {game.metacritic != null && (
          <span
            title={`Metacritic: ${game.metacritic}/100`}
            aria-label={`Metacritic score: ${game.metacritic} out of 100`}
            className={`absolute top-3 right-3 flex h-9 min-w-9 items-center justify-center rounded-lg border bg-black/75 px-2 text-sm font-bold backdrop-blur-md ${metacriticStyle(game.metacritic)}`}
          >
            {game.metacritic}
          </span>
        )}
      </div>
      <div className="p-5">
        <h3
          className="truncate text-lg font-semibold transition-colors duration-200 group-hover:text-violet-300"
          title={game.name}
        >
          {game.name}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-text-secondary">{game.released?.slice(0, 4) || 'TBA'}</span>
          <div className="flex items-center gap-1" title="RAWG user rating">
            <Star size={16} className="fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">
              {game.rating > 0 ? game.rating.toFixed(2) : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
