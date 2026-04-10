import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  cardClassName?: string;
}

export function AuthCard({
  title,
  children,
  className,
  titleClassName,
  cardClassName,
}: AuthCardProps) {
  return (
    <div className={cn("w-full max-w-[572px]", className)}>
      <h1
        className={cn(
          "text-center text-[24px] font-semibold leading-[130%] text-[#33425b]",
          titleClassName,
        )}
      >
        {title}
      </h1>

      <Card
        className={cn(
          "mt-6 rounded-[18px] border border-[#d9dfeb] bg-white px-8 py-9 shadow-none",
          cardClassName,
        )}
      >
        {children}
      </Card>
    </div>
  );
}
