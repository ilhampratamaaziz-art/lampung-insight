export type IndicatorAccent = "navy" | "poverty" | "education" | "health";

export type SemanticTone = "neutral" | "info" | "success" | "warning" | "error";

export type ComponentSize = "sm" | "md" | "lg";

export type NavRouteStatus = "ready" | "planned";

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly status: NavRouteStatus;
  readonly plannedNote?: string;
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}
