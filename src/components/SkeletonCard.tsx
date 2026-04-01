// Reusable shimmer skeleton card — use while data is loading
export default function SkeletonCard({ lines = 4 }: { lines?: number; key?: number | string }) {
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header block */}
      <div className="p-4 border-b border-border">
        <div className="skeleton-shimmer h-5 w-2/3 rounded mb-2" />
        <div className="skeleton-shimmer h-3 w-1/3 rounded" />
      </div>
      {/* Body lines */}
      <div className="p-4 space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="flex justify-between items-center">
            <div className="skeleton-shimmer h-3 rounded" style={{ width: `${30 + (i % 3) * 15}%` }} />
            <div className="skeleton-shimmer h-3 rounded" style={{ width: `${20 + (i % 2) * 10}%` }} />
          </div>
        ))}
      </div>
      {/* Footer */}
      <div className="p-3 border-t border-border">
        <div className="skeleton-shimmer h-8 w-full rounded-md" />
      </div>
    </div>
  );
}
