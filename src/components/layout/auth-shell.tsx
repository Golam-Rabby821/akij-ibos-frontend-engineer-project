import type { ReactNode } from "react";
import { AkijLogo } from "@/components/layout/akij-logo";
import { CallIcon, MailIcon } from "@/components/ui/figma-icon";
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

      <footer className="bg-[var(--background-blue)] text-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 py-6 md:h-[80px] md:flex-row md:items-center md:justify-between md:px-20 md:py-0">
          <div className="flex flex-col items-start gap-3 text-[14px] md:flex-row md:items-center md:gap-4">
            <span>Powered by</span>
            <AkijLogo variant="dark" />
          </div>

          <div className="flex flex-col items-start gap-3 text-[14px] md:flex-row md:items-center md:gap-8">
            <span>Helpline</span>
            <div className="flex items-center gap-3">
              {showFooterIcons ? <CallIcon size={20} className="h-5 w-5" /> : null}
              <span>+88 011020202505</span>
            </div>
            <div className="flex items-center gap-3">
              {showFooterIcons ? <MailIcon size={20} className="h-5 w-5" /> : null}
              <span>support@akij.work</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
