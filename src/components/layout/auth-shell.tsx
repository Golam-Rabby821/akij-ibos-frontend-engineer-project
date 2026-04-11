import type { ReactNode } from "react";
import { AkijLogo } from "@/components/layout/akij-logo";
import { AppFooter } from "@/components/layout/app-footer";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  children: ReactNode;
  showFooterIcons?: boolean;
  className?: string;
  stageClassName?: string;
}

export function AuthShell({
  children,
  showFooterIcons = false,
  className,
  stageClassName,
}: AuthShellProps) {
  return (
    <div className={cn("flex min-h-screen flex-col bg-[var(--page-surface)] text-[var(--text-primary)]", className)}>
      <header className="shadow-login-navbar bg-white">
        <div className="mx-auto grid h-[80px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:px-20">
          <div className="justify-self-start">
            <AkijLogo />
          </div>
          <p className="text-center text-[24px] font-semibold leading-[130%] text-[#33425b]">
            Akij Resource
          </p>
          <div />
        </div>
      </header>

      <main
        className={cn(
          "mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-5 py-10 md:px-20 md:py-12",
          stageClassName,
        )}
      >
        {children}
      </main>
      <AppFooter showIcons={showFooterIcons} />
    </div>
  );
}
