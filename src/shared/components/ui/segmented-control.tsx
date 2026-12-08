"use client";

import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group";
import { cn } from "@/shared/lib/utils";

/** Track + selected-segment styling shared with tab lists so both read as macOS segmented controls. */
export const segmentedTrack =
  "inline-flex items-center rounded-control bg-white/[0.06] p-0.5";
export const segmentedItem =
  "h-6 min-w-0 rounded-[6px] px-2.5 text-xs font-medium text-label-secondary transition-colors hover:bg-transparent hover:text-label-primary data-[state=on]:bg-surface-elevated data-[state=on]:text-label-primary data-[state=on]:shadow-sm data-[state=active]:bg-surface-elevated data-[state=active]:text-label-primary data-[state=active]:shadow-sm";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  /** Required when `label` is not plain text. */
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: SegmentedOption<T>[];
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup
      type="single"
      spacing={0.5}
      value={value}
      // Radix emits "" when the active segment is clicked again; a segmented control never deselects.
      onValueChange={(next) => next && onValueChange(next as T)}
      aria-label={ariaLabel}
      className={cn(segmentedTrack, className)}
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
          aria-label={o.ariaLabel}
          title={o.ariaLabel}
          className={cn(segmentedItem, "flex-1")}
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
