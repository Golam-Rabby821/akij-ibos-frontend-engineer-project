"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CandidateShell } from "@/components/candidate/candidate-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CancelCircleIcon,
  ClockIcon,
  EmptyStateIcon,
  FileIcon,
} from "@/components/ui/figma-icon";
import { SearchBar } from "@/components/ui/search-bar";
import { Select } from "@/components/ui/select";
import type { SelectOption } from "@/components/ui/select";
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

const pageSizeOptions: SelectOption[] = [4, 8, 12].map((value) => ({
  label: String(value),
  value: String(value),
}));

export default function CandidateDashboardPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const candidate = useSessionStore((state) => state.candidate);
  const clearCandidate = useSessionStore((state) => state.setCandidateSession);
  const query = useCandidateExamsQuery(candidate?.email);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  useEffect(() => {
    if (hydrated && !candidate) {
      router.replace("/candidate/login");
    }
  }, [candidate, hydrated, router]);

  const exams = useMemo(
    () =>
      (query.data ?? []).filter((exam) =>
        exam.title.toLowerCase().includes(appliedSearch.trim().toLowerCase()),
      ),
    [appliedSearch, query.data],
  );

  const totalPages = Math.max(1, Math.ceil(exams.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedExams = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return exams.slice(startIndex, startIndex + pageSize);
  }, [currentPage, exams, pageSize]);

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
					<h1 className="text-[24px] font-semibold text-text-primary">
						Online Tests
					</h1>

					<SearchBar
						value={searchInput}
						onChange={(event) => {
							setSearchInput(event.target.value);
						}}
						onSearch={() => {
							setAppliedSearch(searchInput);
							setPage(1);
						}}
						wrapperClassName="w-full max-w-[621px]"
					/>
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
								There are no assigned tests available right now. Please check
								back later.
							</p>
						</div>
					</Card>
				) : (
					<>
						<div className="grid gap-[16px] xl:grid-cols-2">
							{paginatedExams.map((exam) => (
								<Card
									key={exam.id}
									className="rounded-[16px] border border-[#dfe4ee] px-5 py-5 shadow-none"
								>
									<h2 className="text-[18px] font-semibold leading-[1.35] text-[#394861]">
										{exam.title}
									</h2>

									<div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
										<DashboardMeta
											icon={<ClockIcon className="h-6 w-6" />}
											label="Duration"
											value={`${exam.durationMinutes} min`}
										/>
										<DashboardMeta
											icon={<FileIcon className="h-6 w-6" />}
											label="Question"
											value={`${exam.questions.length}`}
										/>
										<DashboardMeta
											icon={<CancelCircleIcon className="h-6 w-6" />}
											label="Negative Marking"
											value={
												exam.negativeMarking ? "-0.25/wrong" : "0.00/wrong"
											}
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
									onClick={() => setPage((value) => Math.max(1, value - 1))}
									disabled={currentPage === 1}
									className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#b2bbcc] disabled:cursor-not-allowed disabled:opacity-60"
								>
									<ChevronLeft className="h-4 w-4" />
								</button>
								<span className="font-medium text-[#2f3d56]">
									{currentPage}
								</span>
								<button
									type="button"
									onClick={() =>
										setPage((value) => Math.min(totalPages, value + 1))
									}
									disabled={currentPage === totalPages}
									className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#5a667f] disabled:cursor-not-allowed disabled:opacity-60"
								>
									<ChevronRight className="h-4 w-4" />
								</button>
							</div>

              <div className="flex items-center gap-4">
                <span className="text-[12px] font-medium leading-[150%] text-secondary-800">
                  Online Test Per Page
                </span>
                <div className="w-[54px]">
                  <Select
                    value={String(pageSize)}
                    onValueChange={(value) => {
                      setPageSize(Number(value));
                      setPage(1);
                    }}
                    options={pageSizeOptions}
                    indicatorDirection="up"
                    className="h-[32px] rounded-[8px] border border-[#e8ebf3] px-3 text-[12px] font-medium leading-[150%] text-[#1f2940]"
                    triggerContentClassName="justify-center gap-2"
                    contentClassName="min-w-[54px]"
                  />
                </div>
              </div>
						</div>
					</>
				)}
			</div>
		</CandidateShell>
	);
}
