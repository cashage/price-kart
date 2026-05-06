/**
 * Skeleton loader components for shimmer loading effect
 * Used while fetching and aggregating product data
 */

export function ProductCardSkeleton({ viewMode = 'grid' }: { viewMode?: 'grid' | 'list' }) {
  if (viewMode === 'list') {
    return (
      <div className="card-elegant p-6 mb-4 animate-pulse">
        <div className="flex gap-6">
          <div className="flex-shrink-0 w-32 h-32 rounded-lg bg-gray-200 shimmer"></div>
          <div className="flex-1">
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-3 shimmer"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4 shimmer"></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="p-3 rounded-lg bg-gray-100">
                  <div className="h-4 bg-gray-200 rounded mb-2 shimmer"></div>
                  <div className="h-6 bg-gray-200 rounded mb-2 shimmer"></div>
                  <div className="h-8 bg-gray-200 rounded shimmer"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="card-elegant overflow-hidden animate-pulse">
      <div className="w-full aspect-square bg-gray-200 shimmer"></div>
      <div className="p-4">
        <div className="h-5 bg-gray-200 rounded w-3/4 mb-3 shimmer"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4 shimmer"></div>
        <div className="space-y-2 mb-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 rounded shimmer"></div>
          ))}
        </div>
        <div className="h-10 bg-gray-200 rounded shimmer"></div>
      </div>
    </div>
  );
}

export function ProductCardSkeletonGrid({ count = 6, viewMode = 'grid' }: { count?: number; viewMode?: 'grid' | 'list' }) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {[...Array(count)].map((_, i) => (
          <ProductCardSkeleton key={i} viewMode="list" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(count)].map((_, i) => (
        <ProductCardSkeleton key={i} viewMode="grid" />
      ))}
    </div>
  );
}

export function SearchBarSkeleton() {
  return (
    <div className="h-16 bg-gray-200 rounded-2xl shimmer animate-pulse"></div>
  );
}

export function FilterSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-10 bg-gray-200 rounded shimmer"></div>
      <div className="h-10 bg-gray-200 rounded shimmer"></div>
      <div className="h-10 bg-gray-200 rounded shimmer"></div>
    </div>
  );
}
