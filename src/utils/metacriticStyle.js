export function metacriticStyle(score) {
  if (score >= 75) return 'border-green-400/50 text-green-400'
  if (score >= 50) return 'border-yellow-400/50 text-yellow-400'
  return 'border-red-400/50 text-red-400'
}
