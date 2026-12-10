import { Container } from "@/components/layout/Container";

export interface SectionJumpItem {
  readonly href: string;
  readonly label: string;
}

export interface SectionJumpNavProps {
  readonly items: readonly SectionJumpItem[];
  readonly ariaLabel?: string;
}

/**
 * Compact horizontal in-page section jump bar for analytical & methodology pages.
 * Pure anchor links (0 JS overhead, 0 CLS, keyboard & touch accessible).
 */
export function SectionJumpNav({
  items,
  ariaLabel = "Navigasi bagian halaman",
}: SectionJumpNavProps) {
  if (items.length === 0) return null;

  return (
    <div className="border-b border-li-divider bg-li-surface/90">
      <Container>
        <div className="relative">
          <nav aria-label={ariaLabel} className="overflow-x-auto py-2.5">
            <ul className="flex items-center gap-1 pr-6 whitespace-nowrap">
              {items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex min-h-11 items-center rounded-full border border-transparent px-2.5 text-xs font-semibold text-li-secondary transition-[background-color,border-color,color,transform] duration-150 hover:border-li-border hover:bg-li-soft-blue/80 hover:text-li-navy"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-li-surface to-transparent 2xl:hidden"
          />
        </div>
      </Container>
    </div>
  );
}
