export function validateReview({ title, text, rating }) {
  const errors = {}
  if (title.trim().length < 3 || title.trim().length > 80)
    errors.title = 'Enter a title of 3–80 characters.'
  if (text.trim().length < 20 || text.trim().length > 2000)
    errors.text = 'Write between 20 and 2,000 characters.'
  if (!Number.isInteger(Number(rating)) || +rating < 1 || +rating > 10)
    errors.rating = 'Choose a rating from 1 to 10.'
  return errors
}

export function owns(review, user) {
  return user?.id != null && String(review.userId) === String(user.id)
}

export function currentAuthors(rows, users) {
  const names = new Map(users.map((user) => [String(user.id), user.username]))
  return rows.map((row) => ({ ...row, username: names.get(String(row.userId)) ?? row.username }))
}

export async function listReviews(api, gameId) {
  const { data } = await api.get('/reviews')
  const rows = data
    .filter((r) => String(r.gameId) === String(gameId))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  if (!rows.length) return rows
  return currentAuthors(rows, (await api.get('/users')).data)
}

export async function writeReview(api, game, user, original, values) {
  if (user?.id == null) throw Error('Sign in first.')
  const rows = await listReviews(api, game.id)
  const mine = rows.find((row) => owns(row, user))
  if (original && (!mine || String(mine.id) !== String(original.id)))
    throw Error('Review unavailable. Reload the page.')
  if (!original && mine) throw Error('You already reviewed this game. Reload to edit it.')
  const path = mine && '/reviews/' + encodeURIComponent(mine.id)
  if (values === null) {
    if (!original) throw Error('Select a review.')
    await api.delete(path)
    return rows.filter((r) => r !== mine)
  }
  if (Object.keys(validateReview(values)).length) throw Error('Check the review fields.')
  const fields = {
    username: user.username,
    title: values.title.trim(),
    text: values.text.trim(),
    rating: Number(values.rating),
    updatedAt: new Date().toISOString(),
  }
  if (mine) {
    const { data } = await api.patch(path, fields)
    return rows.map((row) => (row === mine ? data : row))
  }
  const { data } = await api.post('/reviews', {
    ...fields,
    createdAt: fields.updatedAt,
    userId: String(user.id),
    gameId: String(game.id),
    gameName: game.name,
  })
  return [data, ...rows]
}
