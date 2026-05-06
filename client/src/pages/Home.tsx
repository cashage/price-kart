import { useState, FormEvent, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Search, Sparkles, TrendingUp, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PLATFORMS } from '@shared/platforms';
import { PlatformLogoByName } from '@/components/PlatformLogos';
import { trpc } from '@/lib/trpc';

// ─── Orbit ring + icons ───────────────────────────────────────────────────────

type OrbitItem = { id: string; angle: number };

const inner: OrbitItem[] = [
  { id: 'amazon',   angle: 0   },
  { id: 'flipkart', angle: 120 },
  { id: 'meesho',   angle: 240 },
];

const outer: OrbitItem[] = [
  { id: 'reliance', angle: 30  },
  { id: 'croma',    angle: 150 },
  { id: 'tatacliq', angle: 270 },
];

function OrbitRing({
  items,
  radius,
  spinClass,
  counterClass,
  iconSize,
}: {
  items: OrbitItem[];
  radius: number;
  spinClass: string;
  counterClass: string;
  iconSize: number;
}) {
  return (
    /* The ring itself spins; it is centred on the search bar via absolute + translate */
    <div
      className={`absolute left-1/2 top-1/2 rounded-full ${spinClass}`}
      style={{
        width: radius * 2,
        height: radius * 2,
        marginLeft: -radius,
        marginTop: -radius,
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute left-1/2 top-1/2"
          style={{
            width: 0,
            height: 0,
            transform: `rotate(${item.angle}deg) translateX(${radius}px)`,
          }}
        >
          {/* counter-rotate so the icon stays upright */}
          <div
            className={`${counterClass} flex items-center justify-center`}
            style={{
              width: iconSize,
              height: iconSize,
              marginLeft: -(iconSize / 2),
              marginTop: -(iconSize / 2),
            }}
          >
            <div className="rounded-full bg-white shadow-lg border border-gray-100 overflow-hidden flex items-center justify-center"
              style={{ width: iconSize, height: iconSize }}>
              <PlatformLogoByName
                name={PLATFORMS[item.id as keyof typeof PLATFORMS]?.name ?? item.id}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FloatingPlatforms() {
  return (
    /* Fills the 680×680 container passed from the hero section */
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {/* faint dashed orbit rings */}
      <div className="absolute rounded-full border border-dashed border-primary/20 hidden sm:block"
        style={{ width: 320, height: 320 }} />
      <div className="absolute rounded-full border border-dashed border-primary/10 hidden md:block"
        style={{ width: 520, height: 520 }} />

      {/* inner orbit — visible on sm+ */}
      <div className="hidden sm:block absolute inset-0">
        <OrbitRing
          items={inner}
          radius={160}
          spinClass="animate-orbit-spin"
          counterClass="animate-orbit-counter"
          iconSize={52}
        />
      </div>

      {/* outer orbit — visible on md+ */}
      <div className="hidden md:block absolute inset-0">
        <OrbitRing
          items={outer}
          radius={260}
          spinClass="animate-orbit-spin-slow"
          counterClass="animate-orbit-counter-slow"
          iconSize={58}
        />
      </div>
    </div>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────

const STATIC_TRENDING = ['iPhone 13', 'Ceiling fan', 'Air fryer', 'Smart TV 55"', 'Running shoes', 'Wireless earbuds'];

function SearchBar({ onSubmit }: { onSubmit: (q: string) => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { data: trendingData = [] } = trpc.search.trending.useQuery({ limit: 6 });
  const trendingQueries = trendingData.length > 0
    ? trendingData.map((t) => t.query)
    : STATIC_TRENDING;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions = q.trim()
    ? trendingQueries.filter((t) => t.toLowerCase().includes(q.toLowerCase()))
    : trendingQueries;

  const handle = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    onSubmit(q.trim());
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={handle}>
        <div className="relative flex items-center bg-card border border-border rounded-full shadow-soft hover:shadow-elevated focus-within:shadow-elevated focus-within:border-primary/40 transition-all h-16 pl-6 pr-2">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            placeholder="Search for any product across India's top stores…"
            className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none text-base md:text-lg h-full px-4"
          />
          <Button
            type="submit"
            className="rounded-full h-12 px-6 text-sm bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:opacity-95 shadow-md"
          >
            Search
          </Button>
        </div>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute z-30 mt-2 w-full rounded-2xl border border-border bg-popover shadow-elevated overflow-hidden animate-fade-in">
          <div className="px-4 py-2 text-[11px] uppercase tracking-wider text-muted-foreground">
            {q.trim() ? 'Suggestions' : 'Trending'}
          </div>
          <ul className="max-h-72 overflow-auto pb-1">
            {suggestions.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => { setQ(s); setOpen(false); onSubmit(s); }}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted flex items-center gap-3"
                >
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="truncate">{s}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [, setLocation] = useLocation();
  const go = (q: string) => setLocation(`/results?q=${encodeURIComponent(q)}`);

  return (
    <div className="min-h-screen bg-background bg-hero">
      {/* Header */}
      <header className="container flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md">
            <ShoppingBag className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="font-bold">PriceKart</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Compare. Save.</div>
          </div>
        </div>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground">
          <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
          <a href="#stores" className="hover:text-foreground transition-colors">Stores</a>
        </nav>
      </header>

      <main className="container">
        {/* Hero */}
        <section className="relative pt-16 md:pt-24 pb-24 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-soft animate-fade-in">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            India's smartest price comparison
          </div>

          <h1 className="mt-6 text-4xl md:text-6xl font-bold tracking-tight max-w-3xl animate-fade-in">
            Find the{' '}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              best price
            </span>
            <br className="hidden md:block" />
            across India's top stores
          </h1>

          <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-xl animate-fade-in">
            One search. Every major retailer. Instantly compare prices, ratings and
            availability — and never overpay again.
          </p>

          {/* Search bar + orbit container */}
          <div className="relative w-full max-w-2xl mt-10">
            {/* Orbit lives in a 680×680 box centred on the search bar */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ width: 680, height: 680 }}>
              <FloatingPlatforms />
            </div>

            {/* Search bar sits on top */}
            <div className="relative z-10 animate-fade-in">
              <SearchBar onSubmit={go} />
            </div>
          </div>

          {/* Trending chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 max-w-2xl">
            <span className="text-xs text-muted-foreground mr-1">Trending:</span>
            {STATIC_TRENDING.map((t) => (
              <button
                key={t}
                onClick={() => go(t)}
                className="text-xs px-3 py-1.5 rounded-full bg-card border border-border shadow-soft hover:border-primary/40 hover:text-primary hover:scale-[1.08] hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200"
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="grid md:grid-cols-3 gap-4 pb-24">
          {[
            { icon: TrendingUp,  title: 'Real-time comparison',   desc: 'Aggregated prices from Amazon, Flipkart, Meesho, Reliance Digital and more.' },
            { icon: Sparkles,    title: 'Best price highlighted',  desc: 'We surface the lowest in-stock offer with savings % at a glance.' },
            { icon: ShieldCheck, title: 'Trusted retailers only',  desc: 'We only compare prices from verified Indian e-commerce platforms.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-6 shadow-soft hover:border-primary/40 hover:shadow-elevated hover:scale-[1.04] hover:-translate-y-1 transition-all duration-300 cursor-default">
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon className="h-5 w-5" />
              </div>
              <div className="font-semibold mb-1">{title}</div>
              <div className="text-sm text-muted-foreground">{desc}</div>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="container py-8 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} PriceKart. Built for India.</span>
          <span>Prices shown are indicative and may vary on retailer sites.</span>
        </div>
      </footer>
    </div>
  );
}
