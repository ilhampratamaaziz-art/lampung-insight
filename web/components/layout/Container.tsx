import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ContainerWidth = "editorial" | "wide" | "prose";

export interface ContainerProps {
  readonly children: ReactNode;
  readonly width?: ContainerWidth;
  readonly as?: ElementType;
  readonly className?: string;
}

const WIDTH_CLASSES: Record<ContainerWidth, string> = {
  editorial: "max-w-7xl", // 1280px
  wide: "max-w-360",      // 1440px
  prose: "max-w-185",  // 740px
};

export function Container({
  children,
  width = "editorial",
  as: Component = "div",
  className,
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 md:px-6 lg:px-8",
        WIDTH_CLASSES[width],
        className
      )}
    >
      {children}
    </Component>
  );
}
