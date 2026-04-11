import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-border-disabled bg-white px-8 pt-8 pb-10 shadow-none",
        className,
      )}
      {...props}
    />
  );
}
