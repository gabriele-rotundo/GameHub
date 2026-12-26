import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Star, ArrowRight, Pause, Play } from 'lucide-react'

function HeroBanner({ games }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  const featuredGames = games.filter((game) => game.background_image).slice(0, 5)

  const totalGames = featuredGames.length

  useEffect(() => {
    if (totalGames <= 1 || isHovered || isPaused) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % totalGames)
    }, 8000)

    return () => clearInterval(interval)
  }, [totalGames, isHovered, isPaused])

  if (totalGames === 0) return null

  const activeIndex = currentIndex % totalGames
  const currentGame = featuredGames[activeIndex]

  function nextSlide() {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalGames)
  }

  function previousSlide() {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalGames) % totalGames)
  }

  return (
    <section
      aria-label="Featured games"
      className="relative isolate flex min-h-100
      items-center overflow-hidden rounded-3xl
      border border-border bg-surface
      sm:min-h-110 lg:min-h-120
      2xl:min-h-130 min-[2200px]:min-h-150"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsPaused(true)}
    >
      <img
        key={currentGame.id}
        src={currentGame.background_image}
        alt=""
        fetchPriority="high"
        className="hero-image absolute inset-0 -z-30
        h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0 -z-20
        bg-linear-to-r from-[#080B14]/95
        via-[#080B14]/65 to-transparent"
      />
      <div
        className="absolute inset-0 -z-10
        bg-linear-to-t from-[#080B14]/90
        via-transparent to-black/20"
      />
      <div
        key={'content-' + currentGame.id}
        className="hero-content w-full max-w-3xl
        px-6 pt-10 pb-24 sm:px-10 lg:px-14"
      >
        <div
          className="mb-5 inline-flex items-center gap-2
          rounded-full border border-violet-400/30
          bg-violet-500/20 px-4 py-2
          text-xs font-semibold tracking-widest
          text-violet-300 backdrop-blur-md"
        >
          <Star size={14} fill="currentColor" />
          FEATURED GAME
        </div>
        <h1
          className="mb-5 text-4xl leading-tight
          font-bold tracking-tight text-white
          sm:text-5xl lg:text-6xl 2xl:text-7xl"
        >
          {currentGame.name}
        </h1>
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Star size={19} className="fill-yellow-400 text-yellow-400" />
            <span className="font-semibold text-white">
              {currentGame.rating?.toFixed(2) ?? 'N/A'}
            </span>
          </div>
          <span className="text-sm text-slate-300">
            {currentGame.released?.slice(0, 4) || 'TBA'}
          </span>

          {currentGame.metacritic != null && (
            <span
              className="rounded-md border border-green-400/40
              bg-green-500/10 px-2 py-1 text-sm
              font-semibold text-green-400"
            >
              {currentGame.metacritic} Metacritic
            </span>
          )}
        </div>
        <div className="mb-8 flex flex-wrap gap-2">
          {currentGame.genres?.slice(0, 3).map((genre) => (
            <span
              key={genre.id}
              className="rounded-lg border border-white/10
              bg-white/10 px-3 py-1.5 text-sm
              text-slate-200 backdrop-blur-md"
            >
              {genre.name}
            </span>
          ))}
        </div>
        <Link
          to={`/games/${currentGame.id}`}
          className="inline-flex items-center gap-3
          rounded-xl bg-linear-to-r from-primary
          to-violet-600 px-6 py-3.5
          font-semibold text-white
          shadow-lg shadow-primary/25
          transition-all duration-300
          hover:-translate-y-1
          hover:shadow-xl hover:shadow-primary/40"
        >
          View Details
          <ArrowRight size={19} />
        </Link>
      </div>

      {totalGames > 1 && (
        <div
          className="absolute right-6 bottom-6 left-6
          flex items-center justify-between
          sm:right-10 sm:left-10
          lg:right-14 lg:left-14"
        >
          <div className="flex items-center gap-2">
            {featuredGames.map((game, index) => (
              <button
                key={game.id}
                onClick={() => setCurrentIndex(index)}
                aria-label={`Show ${game.name}`}
                aria-current={activeIndex === index}
                className={`h-1.5 rounded-full
                  transition-all duration-300
                  ${
                    activeIndex === index
                      ? 'w-8 bg-violet-500'
                      : 'w-3 bg-white/35 hover:bg-white/70'
                  }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPaused(!isPaused)}
              aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
              className="rounded-full border border-white/15
              bg-black/30 p-2.5 text-white backdrop-blur-md
              transition-colors hover:bg-white/20"
            >
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button
              onClick={previousSlide}
              aria-label="Previous game"
              className="rounded-full border border-white/15
              bg-black/30 p-2.5 text-white backdrop-blur-md
              transition-colors hover:bg-white/20"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next game"
              className="rounded-full border border-white/15
              bg-black/30 p-2.5 text-white backdrop-blur-md
              transition-colors hover:bg-white/20"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default HeroBanner
