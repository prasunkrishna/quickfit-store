export function SkeletonGrid({ count = 8 }) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8"
      aria-label="Loading products"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse space-y-2.5">
          <div className="aspect-[3/4] bg-frost w-full" />
          <div className="h-3 w-20 bg-frost rounded-sm" />
          <div className="h-3.5 w-4/5 bg-frost rounded-sm" />
          <div className="h-3.5 w-28 bg-frost rounded-sm" />
        </div>
      ))}
    </div>
  )
}
