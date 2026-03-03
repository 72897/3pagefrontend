import { cn } from "../lib/utils";

type Severity = "Critical" | "High" | "Medium" | "Low";

const severityStyles: Record<Severity, string> = {
  Critical: "bg-severity-critical text-primary-foreground",
  High: "bg-severity-high text-primary-foreground",
  Medium: "bg-severity-medium text-primary-foreground",
  Low: "bg-severity-low text-primary-foreground",
};

interface SeverityBadgeProps {
  severity: Severity;
  count?: number;
  className?: string;
}

export function SeverityBadge({ severity, count, className }: SeverityBadgeProps) {
  if (count !== undefined) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-md text-xs font-semibold",
          severityStyles[severity],
          className
        )}
      >
        {count}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wide",
        severityStyles[severity],
        className
      )}
    >
      {severity}
    </span>
  );
}
