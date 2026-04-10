"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { AkijLogo } from "@/components/layout/akij-logo";
import { BadgeIcon, CallIcon, MailIcon } from "@/components/ui/figma-icon";
import type { UserSession } from "@/types/assessment";
import { cn } from "@/lib/utils";

interface PanelShellProps {
  session: UserSession;
  onLogout: () => void;
  children: ReactNode;
  pageLabel?: string;
  centeredTitle?: string;
  referenceText: string;
  menuItems?: Array<{
    label: string;
    onClick: () => void;
    tone?: "default" | "danger";
  }>;
  showFooterIcons?: boolean;
  rootClassName?: string;
  headerInnerClassName?: string;
  mainClassName?: string;
  footerInnerClassName?: string;
}

export function PanelShell({
  session,
  onLogout,
  children,
  pageLabel,
  centeredTitle,
  referenceText,
  menuItems,
  showFooterIcons = true,
  rootClassName,
  headerInnerClassName,
  mainClassName,
  footerInnerClassName,
}: PanelShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={cn("flex min-h-screen flex-col bg-[#f6f7fb] text-[#1f2940]", rootClassName)}>
      <header className="border-b border-[#edf0f6] bg-white">
        <div
          className={cn(
            "mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-16",
            headerInnerClassName,
          )}
        >
          <div className="flex items-center gap-5 justify-self-start md:gap-8">
            <AkijLogo />
            {pageLabel ? (
              <span className="hidden text-[16px] font-medium text-[#1f2240] md:inline">
                {pageLabel}
              </span>
            ) : null}
          </div>

          {centeredTitle ? (
            <p className="text-[18px] font-semibold text-[#3b4a63] md:text-[22px]">
              {centeredTitle}
            </p>
          ) : (
            <div />
          )}

          <div className="relative justify-self-end">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1 text-left"
            >
              <BadgeIcon size={40} className="h-10 w-10" />
              <div className="hidden leading-tight sm:block">
                <p className="text-[15px] font-semibold text-[#435168]">{session.name}</p>
                <p className="mt-1 text-[12px] text-[#7f8ca3]">{referenceText}</p>
              </div>
              <ChevronDown className="h-5 w-5 text-[#66748e]" />
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-full z-20 mt-2 min-w-40 rounded-[12px] border border-[#e5e8f1] bg-white p-2 shadow-[0_18px_42px_-28px_rgba(31,41,64,0.35)]">
                {menuItems?.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      item.onClick();
                      setMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-sm hover:bg-[#f7f8fc]",
                      item.tone === "danger" ? "text-[#cf3551]" : "text-[#435168]",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-sm text-[#435168] hover:bg-[#f7f8fc]"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main
        className={cn(
          "mx-auto w-full max-w-[1440px] flex-1 px-4 py-7 md:px-16 md:py-12",
          mainClassName,
        )}
      >
        {children}
      </main>

      <footer className="bg-[#1d143b] text-white">
        <div
          className={cn(
            "mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-16 md:py-0",
            footerInnerClassName,
          )}
        >
          <div className="flex flex-col items-start gap-3 text-[14px] text-white md:flex-row md:items-center md:gap-4">
            <span className="text-[20px] font-normal leading-[130%]">Powered by</span>
            <AkijLogo variant="dark" />
          </div>

          <div className="flex flex-col items-start gap-3 text-[14px] text-white md:flex-row md:items-center md:gap-4">
            <span className="text-[16px] font-medium leading-[150%]">Helpline</span>
            <div className="flex items-center gap-2">
              {showFooterIcons ? <CallIcon size={24} className="h-6 w-6" /> : null}
              <span className="text-[16px] font-normal leading-[150%]">+88 011020202505</span>
            </div>
            <div className="flex items-center gap-2">
              {showFooterIcons ? <MailIcon size={24} className="h-6 w-6" /> : null}
              <span className="text-[16px] font-normal leading-[150%]">support@akij.work</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
