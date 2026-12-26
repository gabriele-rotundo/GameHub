export async function derive(password, salt) {
  const encode = (text) => new TextEncoder().encode(text)
  const key = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encode(salt),
      iterations: 600000,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return Array.from(new Uint8Array(bits), (n) => n.toString(16).padStart(2, '0')).join('')
}

export function validate(data, register) {
  const errors = {}
  if (register && !/^[\p{L}\p{N}_-]{3,24}$/u.test(data.username.trim()))
    errors.username = 'Use 3–24 letters, numbers, underscores or hyphens.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = 'Enter a valid email address.'
  if (data.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (register && data.confirm !== data.password) errors.confirm = 'Passwords do not match.'
  return errors
}

export async function authenticate(api, data, register) {
  const email = data.email.trim().toLowerCase()
  const { data: users } = await api.get('/users', { params: { email } })
  let user = users.find((item) => item.email.toLowerCase() === email)
  if (register) {
    if (user) return { error: 'This email is already registered.' }
    const salt = crypto.randomUUID()
    const result = await api.post('/users', {
      username: data.username.trim(),
      email,
      role: 'USER',
      salt,
      passwordHash: await derive(data.password, salt),
    })
    user = result.data
  } else if (!user || (await derive(data.password, user.salt)) !== user.passwordHash) {
    return { error: 'Incorrect email or password.' }
  }
  return { user }
}
