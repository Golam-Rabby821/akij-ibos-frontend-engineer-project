"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { EmployerShell } from "@/components/employer/employer-shell";
import { CreateTestWizard } from "@/components/employer/create-test-wizard";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSessionStore } from "@/store/session-store";

export default function CreateTestPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const employer = useSessionStore((state) => state.employer);
  const clearEmployer = useSessionStore((state) => state.setEmployerSession);

  useEffect(() => {
    if (hydrated && !employer) {
      router.replace("/employer/login");
    }
  }, [employer, hydrated, router]);

  if (!hydrated || !employer) {
    return null;
  }

  return (
    <EmployerShell
      session={employer}
      pageLabel="Online Test"
      onLogout={() => {
        clearEmployer(null);
        router.push("/employer/login");
      }}
    >
      <CreateTestWizard />
    </EmployerShell>
  );
}
