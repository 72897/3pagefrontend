import { cn } from "../lib/utils";

type Status = "Completed" | "Scheduled" | "Failed";

const statusStyles: Record<Status, string> = {
  Completed: "bg-status-completed/15 text-status-completed border-status-completed/30",
  Scheduled: "bg-muted text-muted-foreground border-border",
  Failed: "bg-status-failed/15 text-status-failed border-status-failed/30",
};

interface StatusChipProps {
  status: Status;
  className?: string;
}

export function StatusChip({ status, className }: StatusChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium border",
        statusStyles[status],
        className
      )}
    >
      {status}
    </span>
  );
}
