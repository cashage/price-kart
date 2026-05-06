import { Star, ExternalLink, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PLATFORMS, getPlatform } from '@shared/platforms';

export interface ProductCardProps {
  id: number;
  title: string;
  imageUrl: string;
  averageRating: number;
  reviewCount: number;
  prices: Array<{
    platform: string;
    price: number;
    originalPrice?: number;
    discount?: number;
    inStock: boolean;
    url: string;
  }>;
  isBestPrice?: boolean;
  isMostPopular?: boolean;
  viewMode?: 'grid' | 'list';
}

/**
 * Product card component with price comparison across platforms
 * Shows product details, ratings, and per-platform pricing with "View Deal" buttons
 */
export function ProductCard({
  id,
  title,
  imageUrl,
  averageRating,
  reviewCount,
  prices,
  isBestPrice = false,
  isMostPopular = false,
  viewMode = 'grid',
}: ProductCardProps) {
  // Find best price and calculate savings
  const sortedPrices = [...prices].sort((a, b) => a.price - b.price);
  const bestPrice = sortedPrices[0]?.price || 0;
  const worstPrice = sortedPrices[sortedPrices.length - 1]?.price || bestPrice;
  const maxSavings = worstPrice - bestPrice;
  const savingsPercentage =
    bestPrice > 0 ? Math.round((maxSavings / worstPrice) * 100) : 0;

  const inStockCount = prices.filter((p) => p.inStock).length;

  if (viewMode === 'list') {
    const top4 = sortedPrices.slice(0, 4);
    return (
      <div className="rounded-2xl border border-border bg-card shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
        <div className="flex gap-4 p-4 items-center">

          {/* Thumbnail */}
          <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-muted">
            <img
              src={imageUrl} alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200?text=Product'; }}
            />
          </div>

          {/* Title + rating */}
          <div className="w-48 shrink-0">
            <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2">{title}</h3>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded text-xs font-medium">
                <Star className="w-3 h-3 fill-current" />
                {averageRating.toFixed(1)}
              </div>
              <span className="text-xs text-muted-foreground">({reviewCount.toLocaleString()})</span>
            </div>
            {maxSavings > 0 && (
              <span className="mt-1.5 inline-block px-2 py-0.5 bg-green-100 text-green-700 text-[11px] font-semibold rounded-full">
                Save {savingsPercentage}%
              </span>
            )}
          </div>

          {/* Top 4 platform prices — always one row */}
          <div className="flex-1 grid grid-cols-4 gap-2 min-w-0">
            {top4.map((price, i) => {
              const platform = getPlatform(price.platform);
              if (!platform) return null;
              const isBest = i === 0;
              return (
                <div
                  key={price.platform}
                  className={`flex flex-col gap-1 rounded-xl px-3 py-2 border ${
                    isBest ? 'border-primary/30 bg-primary/5' : 'border-border bg-background'
                  }`}
                >
                  <div className="text-[11px] text-muted-foreground truncate">{platform.name}</div>
                  <div className="text-sm font-bold text-foreground">
                    ₹{(price.price / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </div>
                  <Button
                    size="sm"
                    variant={isBest ? 'default' : 'outline'}
                    className={`h-6 px-2 text-[11px] rounded-full w-full ${
                      isBest ? 'bg-gradient-to-r from-primary to-primary/80 border-0 text-primary-foreground' : ''
                    }`}
                    onClick={() => window.open(price.url, '_blank')}
                    disabled={!price.inStock}
                  >
                    {price.inStock ? <><ExternalLink className="w-3 h-3 mr-1" />View</> : 'OOS'}
                  </Button>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="card-elegant overflow-hidden flex flex-col h-full">
      {/* Product image */}
      <div className="relative w-full aspect-square bg-gray-100 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'https://via.placeholder.com/300x300?text=Product';
            }}
          />

        {/* Tags overlay */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {isBestPrice && (
            <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full shadow-lg">
              Best Price
            </span>
          )}
          {isMostPopular && (
            <span className="px-3 py-1 bg-blue-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Popular
            </span>
          )}
          {maxSavings > 0 && (
            <span className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full shadow-lg">
              Save {savingsPercentage}%
            </span>
          )}
        </div>
      </div>

      {/* Product info */}
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2">
          {title}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 ${
                  i < Math.floor(averageRating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600">
            {averageRating.toFixed(1)} ({reviewCount.toLocaleString()})
          </span>
        </div>

        {/* Prices */}
        <div className="flex-1 mb-4">
          <p className="text-xs text-gray-500 mb-2 font-semibold">
            Available on {inStockCount} platform{inStockCount !== 1 ? 's' : ''}
          </p>
          <div className="space-y-2">
            {sortedPrices.slice(0, 3).map((price) => {
              const platform = getPlatform(price.platform);
              if (!platform) return null;

              return (
                <div
                  key={price.platform}
                  className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-100"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base flex-shrink-0">{platform.logo}</span>
                    <span className="text-xs font-medium text-gray-700 truncate">
                      {platform.name}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 flex-shrink-0">
                    ₹{(price.price / 100).toLocaleString('en-IN', {
                      maximumFractionDigits: 0,
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* View all button */}
        <Button
          size="sm"
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white btn-smooth"
          onClick={() => {
            // Navigate to product detail page
            window.location.href = `/product/${id}`;
          }}
        >
          Compare All Prices
        </Button>
      </div>
    </div>
  );
}
