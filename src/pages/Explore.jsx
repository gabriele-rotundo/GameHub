import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

import { Compass, SearchX, ArrowDownUp, X } from 'lucide-react'

import { fetchExploreGames, saveLastSearch } from '../features/games/exploreSlice'

import { buildGameParams } from '../utils/buildGameParams'

import { PAGE_SIZE, SORT_OPTIONS } from '../constants/gameFilters'

import GameFilters from '../components/games/GameFilters'
import GameCard from '../components/games/GameCard'
import GameSectionSkeleton from '../components/games/GameSectionSkeleton'
import Pagination from '../components/common/Pagination'
import SectionError from '../components/common/SectionError'

function Explore() {
  const dispatch = useDispatch()

  const [searchParams, setSearchParams] = useSearchParams()

  const { games, totalGames, loading, error, currentKey } = useSelector((state) => state.explore)

  const params = useMemo(() => {
    return buildGameParams(searchParams)
  }, [searchParams])

  const currentPage = params.page

  const totalPages = Math.ceil(totalGames / PAGE_SIZE)

  const search = searchParams.get('search')?.trim() || ''

  const category = searchParams.get('category')

  const ordering = searchParams.get('ordering') || (search ? '' : '-added')

  useEffect(() => {
    dispatch(fetchExploreGames(params))
  }, [dispatch, params])

  useEffect(() => {
    dispatch(saveLastSearch(searchParams.toString()))
  }, [dispatch, searchParams])

  function handleFilterChange(name, value) {
    const updatedParams = new URLSearchParams(searchParams)

    if (value) {
      updatedParams.set(name, value)
    } else {
      updatedParams.delete(name)
    }

    if (name === 'year' && value) {
      updatedParams.delete('category')
    }

    updatedParams.delete('page')

    setSearchParams(updatedParams)
  }

  function handleReset() {
    setSearchParams({})
  }

  function handlePageChange(page) {
    if (page < 1 || page > totalPages || page === currentPage) {
      return
    }

    const updatedParams = new URLSearchParams(searchParams)

    updatedParams.set('page', String(page))

    setSearchParams(updatedParams)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <div>
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-4">
          <div className="rounded-2xl bg-primary/15 p-3">
            <Compass size={30} className="text-violet-400" />
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">Explore Games</h1>
        </div>
        <p className="text-text-secondary">Discover your next favorite game.</p>
      </div>
      <GameFilters
        searchParams={searchParams}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {(search || category === 'newReleases') && (
        <div className="mt-5 flex flex-wrap gap-3">
          {search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="flex max-w-full items-center gap-2
              rounded-full border border-violet-500/30
              bg-primary/15 px-4 py-2
              text-sm text-violet-300"
            >
              <span className="truncate">Search: {search}</span>
              <X size={15} className="shrink-0" />
            </button>
          )}

          {category === 'newReleases' && (
            <button
              onClick={() => handleFilterChange('category', '')}
              className="flex items-center gap-2
              rounded-full border border-violet-500/30
              bg-primary/15 px-4 py-2
              text-sm text-violet-300"
            >
              New Releases
              <X size={15} />
            </button>
          )}
        </div>
      )}
      <div
        className="my-8 flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between"
      >
        <p aria-live="polite" className="text-sm text-text-secondary">
          {loading || !currentKey ? (
            'Loading games...'
          ) : error ? (
            'Results unavailable'
          ) : (
            <>
              <span className="font-semibold text-white">{totalGames.toLocaleString('en-US')}</span>{' '}
              games found
            </>
          )}
        </p>
        <div className="flex items-center gap-3">
          <ArrowDownUp size={18} className="text-text-secondary" />
          <select
            value={ordering}
            onChange={(event) => handleFilterChange('ordering', event.target.value)}
            aria-label="Sort games"
            className="cursor-pointer rounded-xl
            border border-border bg-surface
            px-4 py-3 text-sm outline-none
            transition-all hover:border-primary
            focus:border-primary"
          >
            {search && <option value="">Relevance</option>}

            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !currentKey ? (
        <GameSectionSkeleton count={12} horizontal={false} />
      ) : error ? (
        <SectionError message={error} onRetry={() => dispatch(fetchExploreGames(params))} />
      ) : games.length === 0 ? (
        <div
          className="flex flex-col items-center
          justify-center rounded-2xl
          border border-border bg-surface/40
          px-6 py-24 text-center"
        >
          <SearchX size={56} className="mb-5 text-violet-400" />
          <h2 className="mb-2 text-2xl font-bold">No games found</h2>
          <p className="mb-6 text-text-secondary">Try changing your search or filters.</p>
          <button
            onClick={handleReset}
            className="rounded-xl bg-primary
            px-6 py-3 font-medium text-white
            transition-colors hover:bg-violet-600"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div
            className="grid grid-cols-1 gap-6
            sm:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-4
            min-[1900px]:grid-cols-5
            min-[2400px]:grid-cols-6"
          >
            {games.map((game, index) => (
              <GameCard key={game.id} game={game} priority={index < 3} />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
      <footer
        className="mt-12 border-t border-border
        pt-6 text-sm text-text-secondary"
      >
        Game data provided by{' '}
        <a
          href="https://rawg.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 hover:underline"
        >
          RAWG
        </a>
      </footer>
    </div>
  )
}

export default Explore
