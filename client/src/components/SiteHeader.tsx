import { Link } from 'wouter';
import { ShoppingBag } from 'lucide-react';
import { ReactNode } from 'react';

export const SiteHeader = ({ children }: { children?: ReactNode }) => (
  <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border/60">
    <div className="container flex items-center gap-4 h-16">
      <Link to="/" className="flex items-center gap-2 shrink-0">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md">
          <ShoppingBag className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <div className="font-bold text-foreground">PriceKart</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Compare. Save.</div>
        </div>
      </Link>
      <div className="flex-1 max-w-2xl mx-auto">{children}</div>
    </div>
  </header>
);
