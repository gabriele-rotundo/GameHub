import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import rawgApi from '../../services/rawgApi'

const CACHE_DURATION = 30 * 60 * 1000
const MAX_CACHE_ENTRIES = 20

const initialState = {
  games: [],
  totalGames: 0,
  loading: false,
  error: null,
  cache: {},
  currentRequestId: null,
  currentKey: null,
  lastSearch: '',
}

function getCacheKey(params) {
  return JSON.stringify(Object.entries(params).sort(([a], [b]) => a.localeCompare(b)))
}

export const fetchExploreGames = createAsyncThunk(
  'explore/fetchExploreGames',

  async (params, { getState, rejectWithValue, signal }) => {
    const cacheKey = getCacheKey(params)
    const cachedData = getState().explore.cache[cacheKey]

    if (cachedData && Date.now() - cachedData.fetchedAt < CACHE_DURATION) {
      return {
        ...cachedData,
        cacheKey,
      }
    }

    try {
      const response = await rawgApi.get('/games', {
        params,
        signal,
      })

      return {
        games: response.data.results,
        totalGames: response.data.count,
        fetchedAt: Date.now(),
        cacheKey,
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || 'Unable to load games. Please try again.',
      )
    }
  },

  {
    condition: (params, { getState }) => {
      const { loading, currentKey } = getState().explore

      if (loading && currentKey === getCacheKey(params)) {
        return false
      }

      return true
    },
  },
)

const exploreSlice = createSlice({
  name: 'explore',

  initialState,

  reducers: {
    saveLastSearch: (state, action) => {
      state.lastSearch = action.payload
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(fetchExploreGames.pending, (state, action) => {
        state.loading = true
        state.error = null
        state.currentRequestId = action.meta.requestId
        state.currentKey = getCacheKey(action.meta.arg)
      })

      .addCase(fetchExploreGames.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) {
          return
        }

        const { games, totalGames, fetchedAt, cacheKey } = action.payload

        state.loading = false
        state.games = games
        state.totalGames = totalGames
        state.currentRequestId = null

        state.cache[cacheKey] = {
          games,
          totalGames,
          fetchedAt,
        }

        const cacheKeys = Object.keys(state.cache)

        if (cacheKeys.length > MAX_CACHE_ENTRIES) {
          const oldestKey = cacheKeys.reduce((oldest, key) =>
            state.cache[key].fetchedAt < state.cache[oldest].fetchedAt ? key : oldest,
          )

          delete state.cache[oldestKey]
        }
      })

      .addCase(fetchExploreGames.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) {
          return
        }

        state.loading = false
        state.currentRequestId = null

        if (!action.meta.aborted) {
          state.error = action.payload || 'Unexpected error'
        }
      })
  },
})

export const { saveLastSearch } = exploreSlice.actions

export default exploreSlice.reducer
