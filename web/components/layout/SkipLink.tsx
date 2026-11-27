export interface SkipLinkProps {
  readonly targetId?: string;
  readonly label?: string;
}

export function SkipLink({
  targetId = "konten-utama",
  label = "Lewati ke konten utama",
}: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-li-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-li-inverse focus:shadow-li-2"
    >
      {label}
    </a>
  );
}
