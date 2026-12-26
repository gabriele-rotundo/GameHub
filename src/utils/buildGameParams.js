import { recentDates } from './recentDates.js'
import { PAGE_SIZE } from '../constants/gameFilters.js'

export function buildGameParams(searchParams) {
  const search = searchParams.get('search')?.trim()
  const genre = searchParams.get('genre')
  const platform = searchParams.get('platform')
  const year = searchParams.get('year')
  const rating = searchParams.get('rating')
  const ordering = searchParams.get('ordering')
  const category = searchParams.get('category')

  const requestedPage = Number(searchParams.get('page'))

  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  const params = {
    page,
    page_size: PAGE_SIZE,
  }

  if (search) {
    params.search = search
  }

  if (genre) {
    params.genres = genre
  }

  if (platform) {
    params.platforms = platform
  }

  if (rating) {
    params.metacritic = rating
  }

  if (ordering) {
    params.ordering = ordering
  } else if (!search) {
    params.ordering = '-added'
  }

  if (year) {
    params.dates = `${year}-01-01,${year}-12-31`
  } else if (category === 'newReleases') {
    params.dates = recentDates()
  }

  return params
}
