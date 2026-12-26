import { notify } from '../../services/feedback'
import { saveProfile } from '../profile/profileModel'
import { createSlice } from '@reduxjs/toolkit'
import api from '../../services/localApi'
import { authenticate } from './demo'

const sessionKey = 'gamehub.userId'
function readId() {
  try {
    return localStorage.getItem(sessionKey)
  } catch {
    return null
  }
}
function remember(id) {
  try {
    if (id == null) localStorage.removeItem(sessionKey)
    else localStorage.setItem(sessionKey, String(id))
  } catch {
    /* La sessione resta valida solo in questa scheda. */
  }
}

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, status: readId() ? 'initial' : 'ready' },
  reducers: {
    restoring(state) {
      state.status = 'restoring'
    },
    unavailable(state) {
      state.status = 'offline'
    },
    session(state, { payload }) {
      state.user = payload
      state.status = 'ready'
    },
  },
})
const { restoring, unavailable, session } = slice.actions
function start(dispatch, { id, username, email, role, bio, avatar }) {
  remember(id)
  dispatch(session({ id, username, email, role, bio, avatar }))
}
export const logout = () => (dispatch) => {
  remember(null)
  dispatch(session(null))
}

export const restoreSession = () => async (dispatch, getState) => {
  if (!['initial', 'offline'].includes(getState().auth.status)) return
  const id = readId()
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) return dispatch(logout())
  dispatch(restoring())
  try {
    const { data } = await api.get('/users/' + id)
    if (getState().auth.status === 'restoring') start(dispatch, data)
  } catch (error) {
    if (getState().auth.status !== 'restoring') return
    if (error.response?.status === 404) dispatch(logout())
    else dispatch(unavailable())
  }
}

// Le credenziali restano nella funzione e non finiscono nelle azioni Redux.
export const submitAuth = (fields, register) => async (dispatch) => {
  try {
    const result = await authenticate(api, fields, register)
    if (result.error) return result.error
    start(dispatch, result.user)
    notify(register ? 'Account created.' : 'Welcome back, ' + result.user.username + '!')
    return null
  } catch {
    return 'Cannot sign in. Check JSON Server on port 3001 and use localhost.'
  }
}

export default slice.reducer

export const editProfile = (fields) => async (dispatch, getState) => {
  const current = getState().auth.user
  try {
    const result = await saveProfile(api, current.id, fields)
    if (!result.patch) return result
    if (getState().auth.user?.id === current.id) dispatch(session({ ...current, ...result.patch }))
    return {}
  } catch {
    return { form: 'Could not save your profile. Check JSON Server and try again.' }
  }
}
