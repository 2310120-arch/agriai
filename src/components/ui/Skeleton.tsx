export function SkeletonBlock({ className = 'h-24 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#E8EFE4] ${className}`} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div className="agri-card p-6 space-y-4" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 animate-pulse rounded bg-[#E8EFE4]" />
        <div className="h-5 w-20 animate-pulse rounded-full bg-[#E8EFE4]" />
      </div>
      <div className="h-8 w-44 animate-pulse rounded bg-[#E8EFE4]" />
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-[#E8EFE4]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[#E8EFE4]" />
      </div>
    </div>
  );
}
