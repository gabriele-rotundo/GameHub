export const statuses = ['Backlog', 'Playing', 'Completed', 'Dropped']

export function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const statusLabel = (value) => (value === 'Backlog' ? 'Not started' : value)

export function earliest(released) {
  if (typeof released !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(released)) return undefined
  const date = new Date(released)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== released) return undefined
  return released
}

export function progress(data, released) {
  const hours = Number(data.hours)
  const rating = data.rating === '' ? null : Number(data.rating)
  if (!statuses.includes(data.status)) throw Error('Choose a status.')
  if (String(data.hours).trim() === '' || !Number.isFinite(hours) || hours < 0)
    throw Error('Enter zero or more hours.')
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 10))
    throw Error('Use a whole number from 1 to 10.')
  const completedOn = data.status === 'Completed' ? data.completedOn : ''
  if (
    data.status === 'Completed' &&
    (!completedOn || completedOn > today() || !earliest(completedOn))
  )
    throw Error('Choose a completion date up to today.')
  const min = earliest(released)
  if (completedOn && min && completedOn < min)
    throw Error('Completion cannot be earlier than ' + min + '.')
  return { status: data.status, hours, rating, completedOn }
}

export function gameRecord(game, list, userId) {
  const { id, name, background_image, released, rating, metacritic } = game
  return {
    userId: String(userId),
    gameId: String(id),
    game: { id, name, background_image, released, rating, metacritic },
    addedAt: new Date().toISOString(),
    ...(list === 'library' ? { status: 'Backlog', hours: 0, rating: null, completedOn: '' } : {}),
  }
}

const pending = new Map()

function loadRows(api, list) {
  // Pagina e contatore possono chiedere la stessa lista nello stesso momento.
  if (!pending.has(list)) {
    const request = api.get('/' + list).finally(() => pending.delete(list))
    pending.set(list, request)
  }
  return pending.get(list)
}

export async function readList(api, list, userId) {
  if (userId == null || !String(userId).trim()) throw Error('Missing account')

  const { data } = await loadRows(api, list)
  if (!Array.isArray(data)) throw Error('Invalid collection response')
  const rows = data
    .filter((row) => row.userId != null && String(row.userId) === String(userId))
    .sort((a, b) => String(b.addedAt ?? '').localeCompare(String(a.addedAt ?? '')))

  const edited = (item) =>
    Boolean(
      item.hours || item.rating || item.completedOn || (item.status && item.status !== 'Backlog'),
    )
  const games = new Map()
  for (const row of rows) {
    const id = row.gameId ?? row.game?.id
    if (id == null || row.id == null || !row.game) throw Error('Invalid game record')
    const gameId = String(id)
    const previous = games.get(gameId)

    if (!previous || (edited(row) && !edited(previous))) {
      games.set(gameId, { ...row, gameId })
    }
  }
  return [...games.values()]
}

export async function moveToLibrary(api, item, userId) {
  if (String(item.userId) !== String(userId) || String(item.game.id) !== String(item.gameId))
    throw Error('Invalid item')
  const owned = await readList(api, 'library', userId)
  if (!owned.some((row) => row.gameId === String(item.gameId))) {
    await api.post('/library', gameRecord(item.game, 'library', userId))
  }
  const { data } = await api.get('/wishlist')
  for (const row of data) {
    if (
      String(row.userId) === String(userId) &&
      String(row.gameId ?? row.game?.id) === String(item.gameId)
    ) {
      await api.delete('/wishlist/' + encodeURIComponent(row.id))
    }
  }
}
