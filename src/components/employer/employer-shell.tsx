"use client";

import type { ReactNode } from "react";
import { PanelShell } from "@/components/layout/panel-shell";
import type { UserSession } from "@/types/assessment";

interface EmployerShellProps {
  session: UserSession;
  pageLabel: string;
  onLogout: () => void;
  children: ReactNode;
  menuItems?: Array<{
    label: string;
    onClick: () => void;
    tone?: "default" | "danger";
  }>;
}

export function EmployerShell({
  session,
  pageLabel,
  onLogout,
  children,
  menuItems,
}: EmployerShellProps) {
  return (
    <PanelShell
      session={session}
      onLogout={onLogout}
      pageLabel={pageLabel}
      referenceText="Ref. ID - 16101121"
      menuItems={menuItems}
      showFooterIcons
      headerInnerClassName="h-[72px] px-4 md:px-16"
      mainClassName="px-4 py-8 md:px-16 md:py-12"
      footerInnerClassName="px-4 py-6 md:h-[70px] md:px-16 md:py-0"
    >
      {children}
    </PanelShell>
  );
}
