export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl border border-[#E0D8C9] bg-white/80 overflow-hidden animate-pulse"
        >
          <div className="h-44 bg-[#EAE4D8]" />
          <div className="p-6 space-y-3">
            <div className="h-5 w-24 rounded-full bg-[#EAE4D8]" />
            <div className="h-6 w-3/4 rounded-lg bg-[#E4DDD0]" />
            <div className="h-4 w-full rounded bg-[#EFEAE0]" />
            <div className="h-4 w-2/3 rounded bg-[#EFEAE0]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-18 rounded-2xl border border-[#E0D8C9] bg-white/70 animate-pulse"
        />
      ))}
    </div>
  );
}
