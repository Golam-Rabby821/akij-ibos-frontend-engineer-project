import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const paddings = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const tones = {
  default: "border-[var(--border-disabled)] bg-white",
  muted: "border-[#eef1f6] bg-white",
  danger: "border-[#ffd7db] bg-[#fff2f4]",
  warning: "border-[#ffe2b7] bg-[#fff8ed]",
  info: "border-[#cde4ff] bg-[#f4f9ff]",
};

type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: keyof typeof paddings;
  tone?: keyof typeof tones;
};

export function Card({
  className,
  padding = "md",
  tone = "default",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--card-radius)] border shadow-none",
        tones[tone],
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}
