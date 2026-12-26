export function notify(message, error = false) {
  window.dispatchEvent(new CustomEvent('gamehub:toast', { detail: { message, error } }))
}

export function confirmAction(message, label = 'Remove') {
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent('gamehub:confirm', { detail: { message, label, resolve } }),
    )
  })
}

export function monitor(api, service) {
  let last = 0
  api.interceptors.response.use(undefined, (error) => {
    if (!error.response && error.code !== 'ERR_CANCELED' && Date.now() - last > 6000) {
      last = Date.now()
      notify(
        error.configMissing
          ? 'Set VITE_RAWG_API_KEY in .env and restart Vite.'
          : service + ' is unreachable. Check the connection and try again.',
        true,
      )
    }
    return Promise.reject(error)
  })
}
