import { Alert } from "@/components/ui";

export interface MethodologyNoteProps {
  readonly title: string;
  readonly variant?: "info" | "warning";
  readonly points: readonly string[];
}

export function MethodologyNote({
  title,
  variant = "info",
  points,
}: MethodologyNoteProps) {
  return (
    <Alert variant={variant} title={title}>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </Alert>
  );
}
