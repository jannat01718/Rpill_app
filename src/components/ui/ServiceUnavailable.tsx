import { Card } from "./Card";

export interface ServiceUnavailableProps {
  title: string;
  description?: string;
}

export function ServiceUnavailable({
  title,
  description = "This live data surface is temporarily unavailable because its production service is not configured or cannot be reached.",
}: ServiceUnavailableProps) {
  return (
    <Card className="p-5 sm:p-6" role="status" aria-live="polite">
      <p className="rp-eyebrow">Service unavailable</p>
      <h1 className="mt-2 text-xl font-bold text-text-primary">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{description}</p>
      <p className="mt-3 text-xs text-text-muted">No placeholder or cached sample data has been substituted.</p>
    </Card>
  );
}
