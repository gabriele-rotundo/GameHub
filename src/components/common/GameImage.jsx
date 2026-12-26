import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { getCroppedImageUrl } from '../../utils/getCroppedImageUrl'

function GameImage({ src, alt, priority = false }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [useOriginal, setUseOriginal] = useState(false)

  const imageUrl = useOriginal ? src : getCroppedImageUrl(src)

  function handleError() {
    if (!useOriginal && imageUrl !== src) {
      setUseOriginal(true)
    } else {
      setHasError(true)
    }
  }

  return (
    <div className="relative aspect-video overflow-hidden bg-surface">
      {!isLoaded && !hasError && src && (
        <div
          className="absolute inset-0 animate-pulse
          bg-linear-to-r from-surface via-slate-700 to-surface"
        />
      )}

      {src && !hasError && (
        <img
          src={imageUrl}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={handleError}
          className={`h-full w-full object-cover
            transition-all duration-500
            group-hover:scale-105
            ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {(!src || hasError) && (
        <div
          className="absolute inset-0 flex items-center
          justify-center bg-surface text-text-secondary"
        >
          <ImageOff size={36} />
        </div>
      )}
    </div>
  )
}

export default GameImage
