import { forwardRef, type InputHTMLAttributes } from "react";
import { Input } from "./Input";

export type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "prefix"> & {
  label?: string;
};

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { label = "Search", ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="search"
      label={label}
      prefix={
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      }
      {...props}
    />
  );
});
