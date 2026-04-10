import { cn } from "@/lib/utils";

interface StepPillProps {
  index: number;
  title: string;
  active: boolean;
  complete: boolean;
}

export function StepPill({ index, title, active, complete }: StepPillProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-4 py-3",
        active
          ? "border-slate-950 bg-slate-950 text-white"
          : complete
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-slate-200 bg-white text-slate-500",
      )}
    >
      <span
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
          active
            ? "bg-white/15 text-white"
            : complete
              ? "bg-emerald-100 text-emerald-700"
              : "bg-slate-100 text-slate-500",
        )}
      >
        {index}
      </span>
      <span className="text-sm font-medium">{title}</span>
    </div>
  );
}
