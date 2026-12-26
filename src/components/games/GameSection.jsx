import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import GameCard from './GameCard'

function GameSection({ title, games, link, icon: Icon }) {
  return (
    <section className="min-w-0">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="rounded-xl bg-primary/15 p-2.5">
              <Icon size={23} className="text-violet-400" />
            </div>
          )}
          <h2 className="text-lg font-bold sm:text-2xl">{title}</h2>
        </div>

        {link && (
          <Link
            to={link}
            className="group flex shrink-0 items-center gap-2
            text-sm font-medium text-violet-400
            transition-colors hover:text-violet-300"
          >
            View all
            <ArrowRight
              size={17}
              className="transition-transform
              group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>
      <div
        className="game-scroll grid grid-flow-col
        auto-cols-[82%] snap-x snap-mandatory
        gap-4 overflow-x-auto pt-1 pb-4
        sm:grid-flow-row sm:auto-cols-auto
        sm:grid-cols-2 sm:gap-6
        sm:overflow-visible sm:snap-none sm:py-0
        xl:grid-cols-3
        2xl:grid-cols-4
        min-[1900px]:grid-cols-5
        min-[2400px]:grid-cols-6"
      >
        {games.map((game) => (
          <div key={game.id} className="min-w-0 snap-start">
            <GameCard game={game} />
          </div>
        ))}
      </div>
    </section>
  )
}

export default GameSection
