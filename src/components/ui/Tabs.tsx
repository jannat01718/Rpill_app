"use client";

import {
  createContext,
  useContext,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tabs components must be used inside <Tabs>.");
  return context;
}

export interface TabsProps {
  value?: string;
  defaultValue: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

export function Tabs({ value, defaultValue, onValueChange, children, className }: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;
  const baseId = useId();

  const context = useMemo<TabsContextValue>(
    () => ({
      value: currentValue,
      setValue: (next) => {
        if (value === undefined) setInternalValue(next);
        onValueChange?.(next);
      },
      baseId,
    }),
    [baseId, currentValue, onValueChange, value],
  );

  return (
    <TabsContext.Provider value={context}>
      <div className={cn("min-w-0", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, onKeyDown, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "role">) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

    const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    if (!tabs.length) return;

    const activeIndex = tabs.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex = activeIndex;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else if (event.key === "ArrowRight") nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = activeIndex < 0 ? tabs.length - 1 : (activeIndex - 1 + tabs.length) % tabs.length;

    event.preventDefault();
    tabs[nextIndex]?.focus();
    tabs[nextIndex]?.click();
  };

  return (
    <div
      role="tablist"
      className={cn("flex min-w-0 gap-1 overflow-x-auto rounded-control border border-border bg-[#0c0d0f] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]", className)}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
}

export interface TabsTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "id" | "role" | "aria-selected" | "aria-controls" | "tabIndex" | "type"> {
  value: string;
}

export function TabsTrigger({ value, disabled, className, children, onClick, ...props }: TabsTriggerProps) {
  const tabs = useTabsContext();
  const selected = tabs.value === value;
  const triggerId = `${tabs.baseId}-tab-${value}`;
  const panelId = `${tabs.baseId}-panel-${value}`;

  return (
    <button
      type="button"
      role="tab"
      id={triggerId}
      aria-selected={selected}
      aria-controls={panelId}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      onClick={(event) => {
        tabs.setValue(value);
        onClick?.(event);
      }}
      className={cn(
        "min-h-9 min-w-0 flex-1 rounded-[0.4375rem] border border-transparent px-3 text-center text-[0.6875rem] font-semibold text-text-muted transition-colors",
        "hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40",
        selected && "border-primary/20 bg-primary/10 text-secondary",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface TabsContentProps extends Omit<HTMLAttributes<HTMLDivElement>, "id" | "role" | "tabIndex" | "aria-labelledby"> {
  value: string;
}

export function TabsContent({ value, className, ...props }: TabsContentProps) {
  const tabs = useTabsContext();
  const selected = tabs.value === value;
  const triggerId = `${tabs.baseId}-tab-${value}`;
  const panelId = `${tabs.baseId}-panel-${value}`;

  if (!selected) return null;

  return (
    <div
      role="tabpanel"
      id={panelId}
      aria-labelledby={triggerId}
      tabIndex={0}
      className={cn("min-w-0 outline-none", className)}
      {...props}
    />
  );
}
