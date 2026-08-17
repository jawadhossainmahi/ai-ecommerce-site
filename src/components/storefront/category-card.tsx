import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategoryIcon, getCategoryBlurb } from "@/lib/category-visuals";
import { cn } from "@/lib/utils";

export function CategoryCard({
  name,
  count,
  className,
}: {
  name: string;
  count: number;
  className?: string;
}) {
  const Icon = getCategoryIcon(name);
  const blurb = getCategoryBlurb(name);

  return (
    <Link
      href={`/shop?category=${encodeURIComponent(name)}`}
      className={cn(
        "group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full bg-[color-mix(in_oklch,var(--accent-glow),transparent_78%)] blur-2xl transition-transform duration-700 group-hover:scale-125"
      />
      <Icon className="relative size-8 text-primary transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" strokeWidth={1.5} />
      <div className="relative">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-heading text-xl font-medium tracking-tight">{name}</h3>
          <span className="text-xs text-muted-foreground">{count} items</span>
        </div>
        {blurb && <p className="mt-1 text-sm text-muted-foreground">{blurb}</p>}
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
          Explore <ArrowRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}
