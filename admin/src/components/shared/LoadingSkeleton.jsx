"use client";

export function StatCardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-[#2A2F39] bg-[#15181E] p-5"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 animate-pulse rounded bg-[#1D2129]" />
            <div className="h-10 w-10 animate-pulse rounded-lg bg-[#1D2129]" />
          </div>
          <div className="mt-4 h-7 w-28 animate-pulse rounded bg-[#1D2129]" />
          <div className="mt-3 h-3 w-36 animate-pulse rounded bg-[#1D2129]" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-[#2A2F39] rounded-xl border border-[#2A2F39] bg-[#15181E]">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-[#1D2129]" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-44 animate-pulse rounded bg-[#1D2129]" />
            <div className="h-3 w-28 animate-pulse rounded bg-[#1D2129]" />
          </div>
          <div className="h-7 w-24 animate-pulse rounded-full bg-[#1D2129]" />
          <div className="h-8 w-20 animate-pulse rounded-lg bg-[#1D2129]" />
        </div>
      ))}
    </div>
  );
}

export function GridCardSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E]"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-[#1D2129]" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#1D2129]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#1D2129]" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-[#1D2129]" />
          </div>
        </div>
      ))}
    </div>
  );
}
