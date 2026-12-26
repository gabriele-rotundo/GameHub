import { SlidersHorizontal, RotateCcw } from 'lucide-react'

import { GENRES, PLATFORMS, RATINGS, YEARS } from '../../constants/gameFilters'

const filters = [
  {
    name: 'genre',
    label: 'Genre',
    placeholder: 'All genres',
    options: GENRES,
  },
  {
    name: 'platform',
    label: 'Platform',
    placeholder: 'All platforms',
    options: PLATFORMS,
  },
  {
    name: 'year',
    label: 'Release year',
    placeholder: 'All years',
    options: YEARS,
  },
  {
    name: 'rating',
    label: 'Metacritic',
    placeholder: 'All ratings',
    options: RATINGS,
  },
]

function GameFilters({ searchParams, onFilterChange, onReset }) {
  return (
    <section
      className="rounded-2xl border border-border
      bg-surface/50 p-5 lg:p-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={20} className="text-violet-400" />
          <h2 className="text-lg font-semibold">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2
          text-sm font-medium text-text-secondary
          transition-colors hover:text-violet-400"
        >
          <RotateCcw size={16} />
          Reset filters
        </button>
      </div>
      <div
        className="grid grid-cols-1 gap-5
        sm:grid-cols-2 xl:grid-cols-4"
      >
        {filters.map((filter) => (
          <div key={filter.name} className="flex flex-col gap-2">
            <label
              htmlFor={filter.name}
              className="text-sm font-medium
              text-text-secondary"
            >
              {filter.label}
            </label>
            <select
              id={filter.name}
              name={filter.name}
              value={searchParams.get(filter.name) || ''}
              onChange={(event) => onFilterChange(filter.name, event.target.value)}
              className="w-full cursor-pointer rounded-xl
              border border-border bg-background
              px-4 py-3 text-sm text-text-primary
              outline-none transition-all
              hover:border-violet-500/50
              focus:border-primary
              focus:ring-2 focus:ring-primary/20"
            >
              <option value="">{filter.placeholder}</option>

              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </section>
  )
}

export default GameFilters
