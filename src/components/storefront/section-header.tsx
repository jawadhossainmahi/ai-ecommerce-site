import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AnimatedSection } from "@/components/storefront/motion/animated-section";
import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
  align = "start",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  align?: "start" | "center";
}) {
  return (
    <AnimatedSection
      className={cn(
        "flex w-full items-end justify-between gap-6",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div>
        {eyebrow && <span className="text-xs font-medium tracking-[0.2em] text-primary uppercase">{eyebrow}</span>}
        <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-balance sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 max-w-xl text-muted-foreground">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1 text-sm font-medium text-foreground/80 transition-colors hover:text-primary sm:flex"
        >
          {linkLabel}
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </AnimatedSection>
  );
}
