"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { TabItem } from "@/types/ui.types";

export interface TabsProps {
  readonly items: readonly TabItem[];
  readonly defaultTabId?: string;
  readonly activeTabId?: string;
  readonly onTabChange?: (tabId: string) => void;
  readonly ariaLabel: string;
  readonly renderPanel: (activeId: string) => ReactNode;
  readonly className?: string;
}

export function Tabs({
  items,
  defaultTabId,
  activeTabId,
  onTabChange,
  ariaLabel,
  renderPanel,
  className,
}: TabsProps) {
  const firstEnabled = items.find((i) => !i.disabled)?.id ?? items[0]?.id ?? "";
  const [internalActive, setInternalActive] = useState<string>(
    defaultTabId ?? firstEnabled
  );
  const currentId = activeTabId ?? internalActive;
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectTab = (id: string) => {
    if (activeTabId === undefined) {
      setInternalActive(id);
    }
    onTabChange?.(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx >= 0);

    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(index);
    let targetIndex: number | undefined;

    if (event.key === "ArrowRight") {
      targetIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft") {
      targetIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
    } else if (event.key === "Home") {
      targetIndex = enabledIndices[0];
    } else if (event.key === "End") {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== undefined) {
      event.preventDefault();
      const targetItem = items[targetIndex];
      if (targetItem) {
        selectTab(targetItem.id);
        tabRefs.current[targetIndex]?.focus();
      }
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-1 rounded-xl border border-li-border bg-li-surface-muted p-1"
      >
        {items.map((item, index) => {
          const isSelected = item.id === currentId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "min-h-11 flex-1 cursor-pointer rounded-lg px-3.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 sm:flex-initial",
                "disabled:cursor-not-allowed disabled:opacity-45",
                isSelected
                  ? "bg-li-surface font-semibold text-li-navy shadow-li-1"
                  : "text-li-secondary hover:text-li-navy"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${currentId}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${currentId}`}
        tabIndex={0}
        className="mt-4"
      >
        {renderPanel(currentId)}
      </div>
    </div>
  );
}
