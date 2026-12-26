import { recentDates } from '../../utils/recentDates.js'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import rawgApi from '../../services/rawgApi'

const CACHE_DURATION = 30 * 60 * 1000

const createSectionState = () => ({
  games: [],
  loading: false,
  error: null,
  lastFetched: null,
})

const initialState = {
  popular: createSectionState(),
  newReleases: createSectionState(),
  topRated: createSectionState(),
}

function getSectionParams(section) {
  switch (section) {
    case 'popular':
      return {
        ordering: '-added',
        page_size: 20,
      }

    case 'newReleases':
      return {
        dates: recentDates(),
        ordering: '-added',
        page_size: 20,
      }

    case 'topRated':
      return {
        ordering: '-metacritic',
        metacritic: '80,100',
        page_size: 20,
      }

    default:
      throw new Error('Invalid game section')
  }
}

export const fetchGamesBySection = createAsyncThunk(
  'games/fetchGamesBySection',

  async (section, { rejectWithValue }) => {
    try {
      const response = await rawgApi.get('/games', {
        params: getSectionParams(section),
      })

      const filteredGames = response.data.results
        .filter((game) => game.background_image && game.name && game.released && game.rating > 0)
        .slice(0, 12)

      return {
        games: filteredGames,
        fetchedAt: Date.now(),
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || 'Unable to load games. Please try again.',
      )
    }
  },

  {
    condition: (section, { getState }) => {
      const sectionState = getState().games[section]

      if (!sectionState || sectionState.loading) {
        return false
      }

      if (sectionState.lastFetched && Date.now() - sectionState.lastFetched < CACHE_DURATION) {
        return false
      }

      return true
    },
  },
)

const gamesSlice = createSlice({
  name: 'games',

  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder

      .addCase(fetchGamesBySection.pending, (state, action) => {
        const section = action.meta.arg

        state[section].loading = true
        state[section].error = null
      })

      .addCase(fetchGamesBySection.fulfilled, (state, action) => {
        const section = action.meta.arg

        state[section].loading = false
        state[section].games = action.payload.games
        state[section].lastFetched = action.payload.fetchedAt
      })

      .addCase(fetchGamesBySection.rejected, (state, action) => {
        const section = action.meta.arg

        state[section].loading = false
        state[section].error = action.payload || 'Unexpected error'
      })
  },
})

export default gamesSlice.reducer
