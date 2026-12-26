function GameSectionSkeleton({ count = 6, horizontal = true }) {
  return (
    <div>
      <div
        className="mb-6 h-10 w-56 animate-pulse
        rounded-xl bg-surface"
      />
      <div
        className={`grid gap-6
  sm:grid-cols-2
  xl:grid-cols-3
  2xl:grid-cols-4
  min-[1900px]:grid-cols-5
  min-[2400px]:grid-cols-6
  ${
    horizontal
      ? 'game-scroll grid-flow-col auto-cols-[82%] overflow-x-auto pt-1 pb-4 sm:grid-flow-row sm:auto-cols-auto sm:overflow-visible sm:py-0'
      : 'grid-cols-1'
  }`}
      >
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl
            border border-border bg-surface"
          >
            <div
              className="aspect-video animate-pulse
              bg-slate-700/50"
            />
            <div className="space-y-4 p-5">
              <div
                className="h-6 w-3/4 animate-pulse
                rounded bg-slate-700"
              />
              <div
                className="h-4 w-1/3 animate-pulse
                rounded bg-slate-700"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default GameSectionSkeleton
