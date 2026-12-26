function localDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function recentDates(today = new Date()) {
  const start = new Date(today)
  start.setDate(today.getDate() - 90)
  return `${localDate(start)},${localDate(today)}`
}
