import { derive } from '../auth/demo'
import api from '../../services/localApi'

export function validatePasswords({ current, next, repeat }, deleting) {
  const errors = {}
  if (!current) errors.current = 'Enter your current password.'
  if (!deleting) {
    if (next.length < 8) errors.next = 'Use at least 8 characters.'
    else if (next === current) errors.next = 'Choose a different password.'
    if (!repeat || repeat !== next) errors.repeat = 'Passwords do not match.'
  }
  return errors
}

const path = (id) => '/users/' + encodeURIComponent(id)

export async function verify(id, password) {
  const { data } = await api.get(path(id))
  return String(data.id) === String(id) && (await derive(password, data.salt)) === data.passwordHash
}

export async function updatePassword(id, password) {
  const salt = crypto.randomUUID()
  await api.patch(path(id), { salt, passwordHash: await derive(password, salt) })
}

export async function deleteAccount(id) {
  const lists = ['library', 'wishlist', 'reviews']
  const [accounts, ...responses] = await Promise.all(
    ['users', ...lists].map((name) => api.get('/' + name)),
  )
  const same = (value) => String(value) === String(id)
  const admins = accounts.data.filter((user) => user.role === 'ADMIN')
  if (admins.length === 1 && same(admins[0].id)) {
    return 'Assign another admin before deleting the last admin account.'
  }

  // Se una cancellazione fallisce, l’utente può ancora accedere e riprovare.
  for (const [index, response] of responses.entries()) {
    for (const row of response.data.filter((item) => same(item.userId))) {
      if (row.id == null) throw Error('Missing record ID')
      await api.delete('/' + lists[index] + '/' + encodeURIComponent(row.id))
    }
  }
  await api.delete(path(id))
}
