import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface AppLinkProps {
  readonly href: string;
  readonly children: ReactNode;
  readonly external?: boolean;
  readonly underline?: "always" | "hover";
  readonly className?: string;
}

export function AppLink({
  href,
  children,
  external = false,
  underline = "hover",
  className,
}: AppLinkProps) {
  const isExternal = external || /^https?:\/\//i.test(href);
  const sharedClasses = cn(
    "inline-flex items-center gap-1 font-medium text-li-blue-text transition-colors duration-150 hover:text-li-navy",
    underline === "always" ? "underline" : "hover:underline",
    className
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={sharedClasses}
      >
        <span>{children}</span>
        <span aria-hidden="true" className="text-xs leading-none">
          ↗
        </span>
        <span className="sr-only"> (buka di tab baru)</span>
      </a>
    );
  }

  return (
    <Link href={href} prefetch={false} className={sharedClasses}>
      {children}
    </Link>
  );
}
