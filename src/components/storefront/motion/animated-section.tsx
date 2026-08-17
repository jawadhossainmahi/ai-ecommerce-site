"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

type Reveal = "fade-up" | "fade-down" | "fade-in" | "scale-in" | "blur-in";

const EASE = [0.16, 1, 0.3, 1] as const;

const VARIANTS: Record<Reveal, Variants> = {
  "fade-up": { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } },
  "fade-down": { hidden: { opacity: 0, y: -28 }, show: { opacity: 1, y: 0 } },
  "fade-in": { hidden: { opacity: 0 }, show: { opacity: 1 } },
  "scale-in": { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  "blur-in": { hidden: { opacity: 0, filter: "blur(14px)" }, show: { opacity: 1, filter: "blur(0px)" } },
};

/** Scroll-triggered reveal for a single section/element. Fires once when it enters the viewport. */
export function AnimatedSection({
  children,
  className,
  variant = "fade-up",
  delay = 0,
  duration = 0.7,
  as = "div",
  amount = 0.3,
}: {
  children: ReactNode;
  className?: string;
  variant?: Reveal;
  delay?: number;
  duration?: number;
  as?: "div" | "section";
  amount?: number;
}) {
  const Component = as === "section" ? motion.section : motion.div;
  return (
    <Component
      className={cn(className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={VARIANTS[variant]}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </Component>
  );
}

/** Orchestrates a staggered reveal for a group of StaggerItem children (product grids, category rows). */
export function StaggerGroup({
  children,
  className,
  as = "div",
  stagger = 0.08,
  amount = 0.2,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "ul";
  stagger?: number;
  amount?: number;
}) {
  const Component = as === "section" ? motion.section : as === "ul" ? motion.ul : motion.div;
  return (
    <Component
      className={cn(className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  variant = "fade-up",
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  variant?: Reveal;
  as?: "div" | "li";
}) {
  const Component = as === "li" ? motion.li : motion.div;
  return (
    <Component className={cn(className)} variants={VARIANTS[variant]} transition={{ duration: 0.6, ease: EASE }}>
      {children}
    </Component>
  );
}
