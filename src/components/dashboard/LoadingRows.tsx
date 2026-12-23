/** Skeleton rows shown while a dashboard list is loading. */
export default function LoadingRows({
  rows = 4,
  className = "h-16",
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className={`animate-pulse rounded-xl border border-slate-200 bg-white ${className}`}
        />
      ))}
    </div>
  );
}
