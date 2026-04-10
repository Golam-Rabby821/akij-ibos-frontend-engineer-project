import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "border border-transparent bg-[linear-gradient(90deg,#5f34f4_0%,#6e35f9_100%)] text-white hover:opacity-95",
  outline:
    "border border-[#7252f7] bg-white text-[#6c46f8] hover:bg-[#f8f5ff]",
  neutral:
    "border border-[#dfe4ee] bg-white text-[#41506a] hover:bg-[#f7f8fc]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = "Button";
