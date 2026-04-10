"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { CandidateShell } from "@/components/candidate/candidate-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CancelCircleIcon,
  ClockIcon,
  EmptyStateIcon,
  FileIcon,
  SearchIcon,
} from "@/components/ui/figma-icon";
import { Input } from "@/components/ui/input";
import { useCandidateExamsQuery } from "@/hooks/use-queries";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSessionStore } from "@/store/session-store";

function EmptyStateArt() {
  return <EmptyStateIcon className="h-[112px] w-[144px]" />;
}

function DashboardMeta({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[14px] text-[#5f6c85]">
      <span className="text-[#9aa4b8]">{icon}</span>
      <span>{label}:</span>
      <span className="font-medium text-[#394861]">{value}</span>
    </div>
  );
}

export default function CandidateDashboardPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const candidate = useSessionStore((state) => state.candidate);
  const clearCandidate = useSessionStore((state) => state.setCandidateSession);
  const query = useCandidateExamsQuery(candidate?.email);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (hydrated && !candidate) {
      router.replace("/candidate/login");
    }
  }, [candidate, hydrated, router]);

  const exams = useMemo(
    () =>
      (query.data ?? []).filter((exam) =>
        exam.title.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [query.data, search],
  );

  if (!hydrated || !candidate) {
    return null;
  }

  return (
    <CandidateShell
      session={candidate}
      pageLabel="Dashboard"
      onLogout={() => {
        clearCandidate(null);
        router.push("/candidate/login");
      }}
    >
      <div className="space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-[20px] font-semibold text-[#384862]">Online Tests</h1>

          <div className="relative w-full max-w-[505px]">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by exam title"
              className="h-[40px] rounded-[10px] border-[#9e8dff] bg-white pr-12 text-[14px] placeholder:text-[#c1c7d7] focus:border-[#6d43f7]"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#f6f1ff] text-[#7a54fb]"
            >
                <SearchIcon size={16} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {query.isLoading ? (
          <Card className="rounded-[18px] border border-[#e2e6ef] px-6 py-24 text-center text-sm text-[#7d879f] shadow-none">
            Loading online tests...
          </Card>
        ) : query.error ? (
          <Card className="rounded-[18px] border border-[#ffd7db] bg-[#fff2f4] px-6 py-14 text-sm text-[#cf3551] shadow-none">
            {query.error.message}
          </Card>
        ) : exams.length === 0 ? (
          <Card className="rounded-[18px] border border-[#eef1f6] px-6 py-16 shadow-none">
            <div className="flex flex-col items-center justify-center text-center">
              <EmptyStateArt />
              <h2 className="mt-5 text-[22px] font-semibold text-[#3c4b64]">
                No Online Test Available
              </h2>
              <p className="mt-3 text-[14px] text-[#7e8ca5]">
                There are no assigned tests available right now. Please check back later.
              </p>
            </div>
          </Card>
        ) : (
          <>
            <div className="grid gap-[16px] xl:grid-cols-2">
              {exams.map((exam) => (
                <Card
                  key={exam.id}
                  className="rounded-[16px] border border-[#dfe4ee] px-5 py-5 shadow-none"
                >
                  <h2 className="text-[18px] font-semibold leading-[1.35] text-[#394861]">
                    {exam.title}
                  </h2>

                  <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
                    <DashboardMeta
                      icon={<ClockIcon size={16} className="h-4 w-4" />}
                      label="Duration"
                      value={`${exam.durationMinutes} min`}
                    />
                    <DashboardMeta
                      icon={<FileIcon size={16} className="h-4 w-4" />}
                      label="Question"
                      value={`${exam.questions.length}`}
                    />
                    <DashboardMeta
                      icon={<CancelCircleIcon size={16} className="h-4 w-4" />}
                      label="Negative Marking"
                      value={exam.negativeMarking ? "-0.25/wrong" : "0.00/wrong"}
                    />
                  </div>

                  <div className="mt-6">
                    <Link href={`/candidate/exam/${exam.id}`}>
                      <Button
                        variant="outline"
                        className="h-[32px] min-w-[116px] rounded-[11px] border border-[#7252f7] bg-white px-5 text-[14px] font-semibold text-[#6c46f8] hover:bg-[#f8f5ff]"
                      >
                        Start
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>

            <div className="flex items-center justify-between text-[14px] text-[#5a667f]">
              <div className="flex items-center gap-8">
                <button
                  type="button"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#b2bbcc]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-medium text-[#2f3d56]">1</span>
                <button
                  type="button"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#5a667f]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[13px] text-[#5f6c85]">Online Test Per Page</span>
                <button
                  type="button"
                  className="flex h-[24px] min-w-[42px] cursor-pointer items-center justify-center gap-1 rounded-[7px] border border-[#edf0f6] bg-white px-2 text-[13px] font-medium text-[#2f3d56]"
                >
                  <span>8</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </CandidateShell>
  );
}
