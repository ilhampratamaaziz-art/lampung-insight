import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ScrollReveal, type MotionVariant } from "@/components/ui/ScrollReveal";

export type SectionSpacing = "sm" | "md" | "lg";

export interface SectionHeaderProps {
  readonly id?: string;
  readonly kicker?: string;
  readonly title: string;
  readonly technicalNote?: string;
  readonly description?: string;
  readonly action?: ReactNode;
  readonly className?: string;
}

export function SectionHeader({
  id,
  kicker,
  title,
  technicalNote,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <header
      className={cn(
        "mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="max-w-2xl">
        {kicker && (
          <div className="mb-2 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="li-kicker-bar h-0.5 w-6 rounded-full bg-li-gold"
            />
            <span className="li-kicker">{kicker}</span>
          </div>
        )}
        <h2 id={id} className="li-h2 text-balance">
          {title}
        </h2>
        {technicalNote && (
          <p className="mt-1 font-mono text-[11px] font-medium text-li-secondary">
            {technicalNote}
          </p>
        )}
        {description && (
          <p className="mt-2 li-body text-li-secondary">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export interface SectionProps {
  readonly id?: string;
  readonly kicker?: string;
  readonly title?: string;
  readonly technicalNote?: string;
  readonly description?: string;
  readonly action?: ReactNode;
  readonly spacing?: SectionSpacing;
  readonly surface?: "canvas" | "panel";
  readonly animate?: boolean;
  readonly animateHeader?: boolean;
  readonly bodyVariant?: MotionVariant;
  readonly children: ReactNode;
  readonly className?: string;
}

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  sm: "py-6 md:py-8",
  md: "py-9 md:py-12 lg:py-14",
  lg: "py-12 md:py-16 lg:py-20",
};

export function Section({
  id,
  kicker,
  title,
  technicalNote,
  description,
  action,
  spacing = "md",
  surface = "canvas",
  animate = true,
  animateHeader,
  bodyVariant = "card",
  children,
  className,
}: SectionProps) {
  const headingId = id && title ? `${id}-heading` : undefined;
  const shouldAnimateHeader = animateHeader ?? animate;

  const headerNode =
    title || description ? (
      <SectionHeader
        id={headingId}
        kicker={kicker}
        title={title ?? ""}
        technicalNote={technicalNote}
        description={description}
        action={action}
      />
    ) : null;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        SPACING_CLASSES[spacing],
        surface === "panel" &&
          "sm:my-2 sm:rounded-3xl sm:border sm:border-li-border-soft sm:bg-li-surface/80 sm:px-6 md:px-8 sm:shadow-[0_2px_14px_-4px_rgba(11,45,91,0.04)]",
        className
      )}
    >
      {headerNode &&
        (shouldAnimateHeader ? (
          <ScrollReveal variant="text" durationMs={500}>
            {headerNode}
          </ScrollReveal>
        ) : (
          headerNode
        ))}
      {animate ? (
        <ScrollReveal variant={bodyVariant} delayMs={70} durationMs={540}>
          {children}
        </ScrollReveal>
      ) : (
        children
      )}
    </section>
  );
}
