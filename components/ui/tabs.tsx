"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  ariaLabel: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (tabId: string) => void;
  className?: string;
}

/**
 * Komponen Tabs aksesibel dengan roving tabIndex serta navigasi keyboard ArrowLeft/ArrowRight/Home/End.
 */
export function Tabs({
  items,
  ariaLabel,
  defaultValue,
  value,
  onValueChange,
  className,
}: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstEnabledId = items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? "";

  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? firstEnabledId,
  );

  const activeId = value ?? internalValue;
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  function selectTab(nextId: string) {
    if (value === undefined) {
      setInternalValue(nextId);
    }
    onValueChange?.(nextId);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) {
      return;
    }

    const pos = enabledIndices.indexOf(currentIndex);
    let nextIndex: number | undefined;

    if (event.key === "ArrowRight") {
      nextIndex = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === "Home") {
      nextIndex = enabledIndices[0];
    } else if (event.key === "End") {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      const targetItem = items[nextIndex];
      selectTab(targetItem.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5"
      >
        {items.map((item, index) => {
          const isSelected = activeItem?.id === item.id;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              disabled={item.disabled}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer",
                isSelected
                  ? "bg-surface-elevated text-text border border-border-strong shadow-xs"
                  : "text-muted hover:text-text hover:bg-surface/70 border border-transparent",
                item.disabled && "opacity-45 cursor-not-allowed pointer-events-none",
              )}
            >
              {item.icon && <span className="shrink-0" aria-hidden="true">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge && (
                <span className="rounded-full bg-surface px-2 py-0.5 font-pixel text-[10px] text-gold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          className="mt-4"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
