"use client";

import { useRef, useState, type MouseEvent } from "react";
import { Search } from "lucide-react";
import { ProductImage } from "@/components/storefront/product-image";
import { cn } from "@/lib/utils";

/**
 * Zooms a real uploaded photo when `imageUrl` is given; otherwise falls back
 * to the icon placeholder ProductImage renders elsewhere. The interaction
 * (cursor-tracked scale) is identical either way.
 */
export function ProductZoomImage({
  categoryName,
  imageUrl,
  alt,
  tint,
  className,
}: {
  categoryName?: string;
  imageUrl?: string;
  alt?: string;
  tint?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onMouseMove={handleMouseMove}
      className={cn(
        "relative cursor-zoom-in overflow-hidden rounded-3xl border border-border shadow-xl shadow-black/5 ring-1 ring-foreground/5",
        className
      )}
    >
      <div
        className="h-full w-full transition-transform duration-200 ease-out"
        style={{
          transform: hovering ? "scale(1.9)" : "scale(1)",
          transformOrigin: `${origin.x}% ${origin.y}%`,
        }}
      >
        <ProductImage
          categoryName={categoryName}
          imageUrl={imageUrl}
          alt={alt}
          className="h-full w-full rounded-none"
          iconClassName="size-24"
          // Tint the tile background, not the icon -- recoloring the icon itself makes
          // light swatches (white, silver) nearly invisible against the light-mode tile.
          style={!imageUrl && tint ? { backgroundColor: `color-mix(in oklch, ${tint} 18%, var(--muted))` } : undefined}
        />
      </div>

      {!hovering && (
        <div className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-background/80 px-2 py-1 text-[0.65rem] text-muted-foreground backdrop-blur">
          <Search className="size-3" />
          Hover to zoom
        </div>
      )}
    </div>
  );
}
