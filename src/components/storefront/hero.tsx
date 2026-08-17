"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown, ShoppingBag, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ParallaxLayer } from "@/components/storefront/motion/parallax-layer";
import { Button } from "@/components/ui/button";

export function Hero({ productCount, branchCount }: { productCount: number; branchCount: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden pt-8 pb-24 sm:pt-16 sm:pb-32">
      <ParallaxLayer speed={0.15} className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-[color-mix(in_oklch,var(--accent-glow),transparent_88%)] blur-3xl" />
      </ParallaxLayer>
      <ParallaxLayer speed={0.32} className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-40 right-0 size-72 rounded-full bg-[color-mix(in_oklch,var(--accent-glow),transparent_82%)] blur-3xl" />
        <div className="absolute bottom-0 left-0 size-72 rounded-full bg-[color-mix(in_oklch,var(--primary),transparent_90%)] blur-3xl" />
      </ParallaxLayer>

      <div className="mx-auto grid max-w-6xl gap-16 px-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
              <Sparkles className="size-3 text-primary" /> Now with an AI shopping assistant
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-6 font-heading text-5xl leading-[1.03] font-medium tracking-tight text-balance sm:text-6xl lg:text-7xl"
          >
            The future of <span className="text-primary">digital shopping.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-lg text-lg text-muted-foreground"
          >
            One storefront, every branch. Shop footwear, electronics, apparel, and groceries — stock and
            pricing update live from CommerceFlow&apos;s branches across Bangladesh.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" className="shadow-lg shadow-primary/25" render={<Link href="/shop" />}>
              Explore products <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href="#categories" />}>
              Discover
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-10 flex items-center gap-8 text-sm text-muted-foreground"
          >
            <div>
              <span className="font-heading text-2xl font-medium text-foreground">{productCount}+</span> products
            </div>
            <div className="h-8 w-px bg-border" />
            <div>
              <span className="font-heading text-2xl font-medium text-foreground">{branchCount}</span> branches
            </div>
          </motion.div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-sm lg:max-w-none">
          <ParallaxLayer speed={-0.22} className="absolute inset-0">
            <div className="flex size-full items-center justify-center rounded-[2.5rem] border border-border bg-card/60 shadow-2xl shadow-primary/10 backdrop-blur-sm">
              <div className="relative flex size-2/3 items-center justify-center rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--accent-glow),transparent_55%),transparent_70%)]">
                <ShoppingBag className="size-20 text-primary" strokeWidth={1} />
              </div>
            </div>
          </ParallaxLayer>

          <ParallaxLayer speed={0.4} className="absolute top-8 -left-6 hidden sm:block">
            <FloatingChip label="Free delivery" sub="On all branches" />
          </ParallaxLayer>
          <ParallaxLayer speed={-0.4} className="absolute -right-4 bottom-10 hidden sm:block">
            <FloatingChip label="Live inventory" sub="Synced in real time" />
          </ParallaxLayer>
        </div>
      </div>

      <motion.div
        animate={reduceMotion ? {} : { y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto mt-16 flex w-fit flex-col items-center gap-2 text-xs text-muted-foreground"
      >
        <span className="tracking-[0.2em] uppercase">Scroll</span>
        <ChevronDown className="size-4" />
      </motion.div>
    </section>
  );
}

function FloatingChip({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg shadow-black/5">
      <div className="size-2 rounded-full bg-primary" />
      <div>
        <div className="text-xs font-medium">{label}</div>
        <div className="text-[0.65rem] text-muted-foreground">{sub}</div>
      </div>
    </div>
  );
}
