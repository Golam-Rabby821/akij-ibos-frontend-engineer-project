"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./input";
import type { InputProps } from "./input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<InputProps, "type"> & {
  containerClassName?: string;
  showToggle?: boolean;
};

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, containerClassName, showToggle = true, ...props }, ref) => {
    const [visible, setVisible] = useState(false);

    return (
      <div className={cn("relative", containerClassName)}>
        <Input
          ref={ref}
          type={visible && showToggle ? "text" : "password"}
          className={cn(showToggle && "pr-12", className)}
          {...props}
        />
        {showToggle ? (
          <button
            type="button"
            onClick={() => setVisible((value) => !value)}
            className="absolute right-4 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center text-[#97a5bb] transition-colors hover:text-[#6a44f8]"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        ) : null}
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";
