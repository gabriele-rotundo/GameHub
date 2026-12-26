import { currentAuthors } from '../reviews/reviews.js'
export const clean = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
export const pathFor = (list, id) => '/' + list + '/' + encodeURIComponent(id)

export function validateGame(fields, games, id) {
  const errors = {}
  const name = clean(fields.name)
  if (!name || name.length > 100) errors.name = 'Enter a title of 1–100 characters.'
  else if (games.some((g) => g.id !== id && clean(g.name) === name))
    errors.name = 'This title is already in Local Games.'
  if (!clean(fields.genre)) errors.genre = 'Enter a genre.'
  if (!clean(fields.platform)) errors.platform = 'Enter at least one platform.'
  const date = new Date(fields.released)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(fields.released) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== fields.released
  )
    errors.released = 'Enter a valid release date.'
  if (fields.description.trim().length < 20) errors.description = 'Enter at least 20 characters.'
  if (fields.cover.trim()) {
    try {
      const url = new URL(fields.cover)
      if (url.protocol !== 'https:' || url.username || url.password) throw Error()
    } catch {
      errors.cover = 'Use an HTTPS image URL or leave this blank.'
    }
  }
  return errors
}

export async function fetchDashboard(api) {
  const [accounts, reviews, games, library] = await Promise.all(
    ['users', 'reviews', 'games', 'library'].map(async (name) => (await api.get('/' + name)).data),
  )
  const users = accounts.map(({ id, username, email, role }) => ({ id, username, email, role }))
  const saved = new Set(
    library.map((row) => JSON.stringify([String(row.userId), String(row.gameId)])),
  ).size
  return { users, reviews: currentAuthors(reviews, users), games, saved }
}

export async function applyChange(api, currentId, action, row, fields) {
  const { data: actor } = await api.get(pathFor('users', currentId))
  if (actor.role !== 'ADMIN') throw Error('Admin access changed. Reload the page.')
  if (action === 'role') {
    if (String(currentId) === String(row.id)) throw Error('You cannot change your own role.')
    return api.patch(pathFor('users', row.id), { role: row.role === 'ADMIN' ? 'USER' : 'ADMIN' })
  }
  if (action === 'moderate') return api.delete(pathFor('reviews', row.id))
  if (action === 'remove') return api.delete(pathFor('games', row.id))
  if (action === 'save') {
    const { data } = await api.get('/games')
    const issue = Object.values(validateGame(fields, data, row?.id))[0]
    if (issue) throw Error(issue)
    const payload = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()]))
    return row ? api.patch(pathFor('games', row.id), payload) : api.post('/games', payload)
  }
  throw Error('Unknown action')
}
