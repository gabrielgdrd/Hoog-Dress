interface SkeletonLoaderProps {
  type: 'shop' | 'product';
  count?: number;
}

export default function SkeletonLoader({ type, count = 4 }: SkeletonLoaderProps) {
  return (
    <div className="grid grid-cols-2 gap-3 px-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
          {type === 'shop' ? (
            <>
              <div className="h-28 bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            </>
          ) : (
            <>
              <div className="h-40 bg-gray-200" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
