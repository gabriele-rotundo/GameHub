import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function ScreenshotGallery({ images, title }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  if (!images.length) return <p>No screenshots available.</p>

  function move(step) {
    setIndex((i) => (i + step + images.length) % images.length)
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {images.map((image, i) => (
          <button
            key={image.id}
            onClick={() => {
              setIndex(i)
              dialog.current.showModal()
            }}
            className="overflow-hidden rounded-xl focus-visible:outline-violet-400"
          >
            <img
              src={image.image}
              loading="lazy"
              alt={title + ' screenshot ' + (i + 1)}
              className="aspect-video w-full object-cover transition hover:scale-105"
            />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Screenshot viewer"
        className="m-auto w-[94vw] max-w-6xl rounded-2xl bg-surface p-3 text-white backdrop:bg-black/90"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}
      >
        <div className="mb-2 flex items-center justify-between">
          <span>
            {index + 1} / {images.length}
          </span>
          <div className="flex">
            {images.length > 1 && (
              <>
                <button className="p-3" aria-label="Previous screenshot" onClick={() => move(-1)}>
                  <ChevronLeft />
                </button>
                <button className="p-3" aria-label="Next screenshot" onClick={() => move(1)}>
                  <ChevronRight />
                </button>
              </>
            )}
            <button
              className="p-3"
              aria-label="Close viewer"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </div>
        </div>
        <img
          className="max-h-[75dvh] w-full object-contain"
          src={images[index].image}
          alt={title + ' screenshot ' + (index + 1)}
        />
      </dialog>
    </>
  )
}
