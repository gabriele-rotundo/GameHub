import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import rawgApi from '../../services/rawgApi'

const TTL = 30 * 60 * 1000

export const fetchGameResource = createAsyncThunk(
  'details/fetchResource',
  async ({ id, part }, { rejectWithValue }) => {
    const gallery = part === 'screenshots'
    try {
      const { data } = await rawgApi.get(
        '/games/' + id + (gallery ? '/screenshots' : ''),
        gallery ? { params: { page_size: 8 } } : {},
      )
      return {
        value: gallery ? data.results.filter((item) => item.image) : data,
        fetchedAt: Date.now(),
      }
    } catch (error) {
      if (!gallery && error.response?.status === 404) {
        return rejectWithValue('Game not found.')
      }
      return rejectWithValue(
        gallery ? 'Unable to load screenshots.' : 'Unable to load game details.',
      )
    }
  },
  {
    condition: ({ id, part }, { getState }) => {
      const entry = getState().details[id]?.[part]
      if (entry?.loading) return false
      return !entry?.fetchedAt || Date.now() - entry.fetchedAt >= TTL
    },
  },
)

const detailsSlice = createSlice({
  name: 'details',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGameResource.pending, (state, action) => {
        const { id, part } = action.meta.arg
        state[id] ??= {}
        state[id][part] = { loading: true }
      })
      .addCase(fetchGameResource.fulfilled, (state, action) => {
        const { id, part } = action.meta.arg
        state[id][part] = action.payload
      })
      .addCase(fetchGameResource.rejected, (state, action) => {
        const { id, part } = action.meta.arg
        state[id][part] = { error: action.payload || 'Unexpected error.' }
      })
  },
})

export default detailsSlice.reducer
