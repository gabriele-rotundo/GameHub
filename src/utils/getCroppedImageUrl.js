export function getCroppedImageUrl(url) {
  if (!url) return null

  return url.replace(
    'https://media.rawg.io/media/games/',
    'https://media.rawg.io/media/crop/600/400/games/',
  )
}
