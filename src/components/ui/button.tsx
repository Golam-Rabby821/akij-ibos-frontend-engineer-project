import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "border border-transparent bg-btn-primary px-8 py-3 text-[16px] leading-[150%] text-white",
  outline:
    "border border-border-primary bg-white px-6 py-2.5 text-[14px] leading-[140%] text-text-active",
  neutral:
    "border border-border-disabled bg-white px-8 py-3 text-[16px] leading-[150%] text-text-primary",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

export function buttonVariants({
  variant = "primary",
  className,
}: {
  variant?: keyof typeof variants;
  className?: string;
} = {}) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[12px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={buttonVariants({ variant, className })}
      {...props}
    />
  ),
);

Button.displayName = "Button";
