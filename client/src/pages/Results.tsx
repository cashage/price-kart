import { useState, useEffect, useRef, useCallback, FormEvent } from 'react';
import { useLocation } from 'wouter';
import {
  Search, LayoutGrid, List, SlidersHorizontal, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/ProductCard';
import { SiteHeader } from '@/components/SiteHeader';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { generateMockProductsWithPrices } from '@/../../server/mockData';

type SortBy = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'popularity';
type ViewMode = 'grid' | 'list';

// ─── Compact search bar (same style as hero but smaller) ──────────────────────
function CompactSearchBar({ initial, onSubmit }: { initial: string; onSubmit: (q: string) => void }) {
  const [q, setQ] = useState(initial);

  useEffect(() => { setQ(initial); }, [initial]);

  const handle = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) onSubmit(q.trim());
  };

  return (
    <form onSubmit={handle} className="w-full">
      <div className="relative flex items-center bg-card border border-border rounded-full shadow-soft hover:shadow-elevated focus-within:border-primary/40 transition-all h-11 pl-4 pr-1.5">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products…"
          className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none text-sm h-full px-3"
        />
        <Button type="submit" className="rounded-full h-8 px-4 text-xs bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:opacity-95">
          Search
        </Button>
      </div>
    </form>
  );
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function CardSkeleton({ view }: { view: ViewMode }) {
  return (
    <div className={`bg-card border border-border rounded-2xl overflow-hidden ${view === 'list' ? 'flex' : 'flex flex-col'}`}>
      <div className={`bg-muted ${view === 'list' ? 'w-48 h-40 shrink-0' : 'h-48'} relative overflow-hidden`}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/40 to-transparent animate-shimmer" />
      </div>
      <div className="p-5 flex-1 space-y-3">
        <div className="h-3 w-20 bg-muted rounded" />
        <div className="h-4 w-3/4 bg-muted rounded" />
        <div className="h-4 w-1/2 bg-muted rounded" />
        <div className="h-7 w-32 bg-muted rounded mt-4" />
        {[0, 1, 2].map(i => <div key={i} className="h-11 bg-muted rounded-xl" />)}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Results() {
  const [location, setLocation] = useLocation();
  const query = new URLSearchParams(location.split('?')[1] || '').get('q') || '';

  const [viewMode, setViewMode]   = useState<ViewMode>('grid');
  const [sortBy, setSortBy]       = useState<SortBy>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [priceMin, setPriceMin]   = useState('');
  const [priceMax, setPriceMax]   = useState('');
  const [brand, setBrand]         = useState('');
  const [ratingMin, setRatingMin] = useState('0');

  const [products, setProducts]   = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore]     = useState(true);
  const [page, setPage]           = useState(0);
  const observerRef               = useRef<HTMLDivElement>(null);

  const go = (q: string) => setLocation(`/results?q=${encodeURIComponent(q)}`);

  // Initial load
  useEffect(() => {
    setIsLoading(true);
    setProducts([]);
    setPage(0);
    setHasMore(true);
    const t = setTimeout(() => {
      setProducts(generateMockProductsWithPrices(12));
      setIsLoading(false);
    }, 700);
    return () => clearTimeout(t);
  }, [query]);

  // Load more
  const loadMore = useCallback(() => {
    if (isLoading) return;
    setIsLoading(true);
    setTimeout(() => {
      const next = page + 1;
      setProducts(prev => [...prev, ...generateMockProductsWithPrices(12)]);
      setPage(next);
      setIsLoading(false);
      if (next >= 3) setHasMore(false);
    }, 600);
  }, [isLoading, page]);

  // Infinite scroll observer
  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && hasMore && !isLoading) loadMore(); },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, isLoading, loadMore]);

  // Filter + sort
  const processed = products
    .filter(p => {
      const min = Math.min(...p.prices.map((x: any) => x.price));
      const minF = priceMin ? Number(priceMin) * 100 : 0;
      const maxF = priceMax ? Number(priceMax) * 100 : Infinity;
      return (
        min >= minF &&
        min <= maxF &&
        (!brand || p.brand.toLowerCase().includes(brand.toLowerCase())) &&
        p.averageRating >= Number(ratingMin)
      );
    })
    .map(p => ({
      ...p,
      _best: Math.min(...p.prices.map((x: any) => x.price)),
      _popular: p.popularity > 70,
    }))
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':  return a._best - b._best;
        case 'price-high': return b._best - a._best;
        case 'rating':     return b.averageRating - a.averageRating;
        case 'popularity': return b.popularity - a.popularity;
        default:           return 0;
      }
    });

  const filtersActive = !!priceMin || !!priceMax || !!brand || ratingMin !== '0';

  return (
    <div className="min-h-screen bg-background">

      {/* ── Sticky header with logo + search bar ── */}
      <SiteHeader>
        <CompactSearchBar initial={query} onSubmit={go} />
      </SiteHeader>

      <main className="container py-8">

        {/* ── Results meta + sort/view controls ── */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Results</div>
            <h1 className="text-2xl md:text-3xl font-bold">
              {query
                ? <>Showing results for <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">"{query}"</span></>
                : 'All products'}
            </h1>
            <div className="text-sm text-muted-foreground mt-1">
              {processed.length} products · compared across top Indian stores
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(f => !f)}
              className={`rounded-full gap-1.5 ${filtersActive ? 'border-primary/50 text-primary' : ''}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {filtersActive && <span className="h-2 w-2 rounded-full bg-primary" />}
            </Button>

            {/* Sort */}
            <Select value={sortBy} onValueChange={v => setSortBy(v as SortBy)}>
              <SelectTrigger className="w-[180px] rounded-full bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevance</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="popularity">Most Popular</SelectItem>
              </SelectContent>
            </Select>

            {/* View toggle */}
            <div className="flex items-center bg-card border border-border rounded-full p-1">
              <Button
                size="sm" variant="ghost"
                onClick={() => setViewMode('grid')}
                className={`h-8 w-8 p-0 rounded-full ${viewMode === 'grid' ? 'bg-primary/10 text-primary' : ''}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                size="sm" variant="ghost"
                onClick={() => setViewMode('list')}
                className={`h-8 w-8 p-0 rounded-full ${viewMode === 'list' ? 'bg-primary/10 text-primary' : ''}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-6">

          {/* ── Filters sidebar ── */}
          {showFilters && (
            <aside className="w-60 shrink-0 animate-fade-in">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-soft sticky top-24 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">Filters</span>
                  <button onClick={() => setShowFilters(false)} className="p-1 rounded-full hover:bg-muted transition-colors">
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Price */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Price Range (₹)</label>
                  <div className="flex gap-2">
                    <Input placeholder="Min" type="number" value={priceMin} onChange={e => setPriceMin(e.target.value)} className="text-sm h-9" />
                    <Input placeholder="Max" type="number" value={priceMax} onChange={e => setPriceMax(e.target.value)} className="text-sm h-9" />
                  </div>
                </div>

                {/* Brand */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Brand</label>
                  <Input placeholder="e.g. Samsung" value={brand} onChange={e => setBrand(e.target.value)} className="text-sm h-9" />
                </div>

                {/* Rating */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Min Rating</label>
                  <Select value={ratingMin} onValueChange={setRatingMin}>
                    <SelectTrigger className="h-9 text-sm rounded-lg bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">All ratings</SelectItem>
                      <SelectItem value="4">4+ stars</SelectItem>
                      <SelectItem value="3">3+ stars</SelectItem>
                      <SelectItem value="2">2+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline" size="sm"
                  className="w-full rounded-full text-xs"
                  onClick={() => { setPriceMin(''); setPriceMax(''); setBrand(''); setRatingMin('0'); }}
                >
                  Reset Filters
                </Button>
              </div>
            </aside>
          )}

          {/* ── Product grid / list ── */}
          <div className="flex-1 min-w-0">
            {isLoading && products.length === 0 ? (
              <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'grid gap-5'}>
                {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} view={viewMode} />)}
              </div>
            ) : processed.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-lg font-semibold text-foreground mb-1">No products found</p>
                <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            ) : (
              <>
                <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'grid gap-5'}>
                  {processed.map((p, i) => (
                    <ProductCard
                      key={`${p.title}-${i}`}
                      id={p.id || i}
                      title={p.title}
                      imageUrl={p.imageUrl}
                      averageRating={p.averageRating}
                      reviewCount={p.reviewCount}
                      prices={p.prices}
                      isBestPrice={p._popular}
                      isMostPopular={p._popular}
                      viewMode={viewMode}
                    />
                  ))}
                </div>

                {/* Infinite scroll sentinel */}
                <div ref={observerRef} className="py-10 flex justify-center">
                  {isLoading && (
                    <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  )}
                  {!hasMore && !isLoading && (
                    <p className="text-sm text-muted-foreground">You've seen all products</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
