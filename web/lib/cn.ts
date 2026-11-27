/**
 * Minimal zero-dependency className joiner for Tailwind CSS utilities.
 */
export function cn(
  ...classes: ReadonlyArray<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
