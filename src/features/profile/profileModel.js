export const avatars = ['🎮', '🚀', '🐉', '👾', '🦊', '🤖', '⚔️', '🪐']

export function validateProfile(data) {
  const errors = {}
  if (!/^[\p{L}\p{N}_-]{3,24}$/u.test(data.username.trim()))
    errors.username = 'Use 3–24 letters, numbers, underscores or hyphens.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = 'Enter a valid email address.'
  if (data.bio.length > 240) errors.bio = 'Use at most 240 characters.'
  if (!avatars.includes(data.avatar)) errors.avatar = 'Select an avatar.'
  return errors
}

export async function saveProfile(api, id, fields) {
  const email = fields.email.trim().toLowerCase()
  const { data } = await api.get('/users', { params: { email } })
  if (data.some((row) => String(row.id) !== String(id) && row.email.trim().toLowerCase() === email))
    return { email: 'This email is already in use.' }
  const patch = {
    username: fields.username.trim(),
    email,
    bio: fields.bio.trim(),
    avatar: fields.avatar,
  }
  await api.patch('/users/' + encodeURIComponent(id), patch)
  return { patch }
}

export function summarize(rows, reviews, id) {
  const counts = { Backlog: 0, Playing: 0, Completed: 0, Dropped: 0 }
  let hours = 0
  for (const row of rows) {
    if (Object.hasOwn(counts, row.status)) counts[row.status]++
    hours += Number(row.hours) || 0
  }
  return {
    counts,
    hours,
    total: rows.length,
    percent: rows.length ? Math.round((counts.Completed * 100) / rows.length) : 0,
    reviews: reviews
      .filter((r) => String(r.userId) === String(id))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))),
    favorites: rows
      .filter((r) => r.hours > 0)
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 3),
  }
}
