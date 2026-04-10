"use client";

import type { ReactNode } from "react";
import { PanelShell } from "@/components/layout/panel-shell";
import type { UserSession } from "@/types/assessment";

interface CandidateShellProps {
  session: UserSession;
  onLogout: () => void;
  children: ReactNode;
  pageLabel?: string;
  centeredTitle?: string;
}

export function CandidateShell({
  session,
  onLogout,
  children,
  pageLabel,
  centeredTitle,
}: CandidateShellProps) {
  return (
    <PanelShell
      session={session}
      onLogout={onLogout}
      pageLabel={pageLabel}
      centeredTitle={centeredTitle}
      referenceText="Ref.ID: 12341341"
      showFooterIcons
      headerInnerClassName="h-[78px] px-4 md:px-16"
      mainClassName="px-4 py-7 md:px-16 md:py-12"
      footerInnerClassName="px-4 py-6 md:h-[74px] md:px-16 md:py-0"
    >
      {children}
    </PanelShell>
  );
}
