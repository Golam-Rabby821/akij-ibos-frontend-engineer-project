"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  X,
} from "lucide-react";
import { EmployerExamCardItem } from "@/components/employer/exam-card";
import { EmployerShell } from "@/components/employer/employer-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyStateIcon } from "@/components/ui/figma-icon";
import { SearchBar } from "@/components/ui/search-bar";
import { Select } from "@/components/ui/select";
import type { SelectOption } from "@/components/ui/select";
import { useHydrated } from "@/hooks/use-hydrated";
import {
  useEmployerCandidateSubmissionQuery,
  useEmployerExamCandidatesQuery,
  useDeleteExamMutation,
  useEmployerExamsQuery,
} from "@/hooks/use-queries";
import { useSessionStore } from "@/store/session-store";
import { formatDateTime } from "@/lib/utils";
import { stripHtml } from "@/lib/rich-text";

function EmptyStateArt() {
  return <EmptyStateIcon className="h-[112px] w-[144px]" />;
}

const pageSizeOptions: SelectOption[] = [4, 8, 12].map((value) => ({
  label: String(value),
  value: String(value),
}));

export default function EmployerDashboardPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const employer = useSessionStore((state) => state.employer);
  const clearEmployer = useSessionStore((state) => state.setEmployerSession);
  const query = useEmployerExamsQuery(hydrated && Boolean(employer));
  const deleteMutation = useDeleteExamMutation();
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedCandidateEmail, setSelectedCandidateEmail] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const candidatesQuery = useEmployerExamCandidatesQuery(selectedExamId ?? undefined);
  const candidateSubmissionQuery = useEmployerCandidateSubmissionQuery(
    selectedExamId ?? undefined,
    selectedCandidateEmail ?? undefined,
  );

  useEffect(() => {
    if (hydrated && !employer) {
      router.replace("/employer/login");
    }
  }, [employer, hydrated, router]);

  const filteredExams = useMemo(
    () =>
      (query.data ?? []).filter((exam) =>
        exam.title.toLowerCase().includes(appliedSearch.trim().toLowerCase()),
      ),
    [appliedSearch, query.data],
  );

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedExams = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredExams.slice(startIndex, startIndex + pageSize);
  }, [currentPage, filteredExams, pageSize]);

  const handleDeleteExam = async (examId: string) => {
    const shouldDelete =
      typeof window === "undefined"
        ? true
        : window.confirm("Delete this online test? This will also remove its submissions.");

    if (!shouldDelete) {
      return;
    }

    await deleteMutation.mutateAsync(examId);
    await query.refetch();

    if (selectedExamId === examId) {
      setSelectedExamId(null);
      setSelectedCandidateEmail(null);
    }
  };

  if (!hydrated || !employer) {
    return null;
  }

  return (
    <EmployerShell
      session={employer}
      pageLabel="Dashboard"
      menuItems={[
        {
          label: "Delete Tests",
          onClick: () => setDeleteModalOpen(true),
          tone: "danger",
        },
      ]}
      onLogout={() => {
        clearEmployer(null);
        router.push("/employer/login");
      }}
    >
      <div className="space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-[20px] font-semibold text-[#384862]">Online Tests</h1>

            <div className="flex w-full max-w-[795px] items-center gap-4">
              <SearchBar
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                }}
                onSearch={() => {
                  setAppliedSearch(searchInput);
                  setPage(1);
                }}
                wrapperClassName="flex-1"
              />

              <Link href="/employer/tests/new">
                <Button className="h-[52px] min-w-[162px] rounded-[12px] bg-[linear-gradient(90deg,#5f34f4_0%,#6d35f9_100%)] px-6 text-[14px] font-semibold text-white hover:opacity-95">
                Create Online Test
              </Button>
            </Link>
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
        ) : deleteMutation.error ? (
          <Card className="rounded-[18px] border border-[#ffd7db] bg-[#fff2f4] px-6 py-14 text-sm text-[#cf3551] shadow-none">
            {deleteMutation.error.message}
          </Card>
        ) : filteredExams.length === 0 ? (
          <Card className="rounded-[18px] border border-[#eef1f6] px-6 py-16 shadow-none">
            <div className="flex flex-col items-center justify-center text-center">
              <EmptyStateArt />
              <h2 className="mt-5 text-[22px] font-semibold text-[#3c4b64]">
                No Online Test Available
              </h2>
              <p className="mt-3 text-[14px] text-[#7e8ca5]">
                Currently, there are no online tests available. Please check back later for
                updates.
              </p>
            </div>
          </Card>
        ) : (
          <>
            <div className="grid gap-[14px] xl:grid-cols-2">
              {paginatedExams.map((exam) => (
                <EmployerExamCardItem
                  key={exam.id}
                  exam={exam}
                  onViewCandidates={setSelectedExamId}
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-[14px] text-[#5a667f]">
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-8">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={currentPage === 1}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#b2bbcc] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-medium text-[#2f3d56]">{currentPage}</span>
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                    disabled={currentPage === totalPages}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] border border-[#edf0f6] bg-white text-[#5a667f] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[16px] font-medium leading-[150%] text-[#5f6c85]">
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

      {selectedExamId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1f1f]/45 p-4">
          <Card className="w-full max-w-[640px] rounded-[18px] border border-[#dfe4ee] p-6 shadow-none">
            <div className="flex items-start justify-between gap-4 border-b border-[#eef1f5] pb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#384862]">Candidates</h2>
                <p className="mt-1 text-[14px] text-[#6f7d95]">
                  Assigned candidates for this online test
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedExamId(null);
                  setSelectedCandidateEmail(null);
                }}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6f7d95] transition hover:bg-[#f5f7fb]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scrollbar mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-2">
              {candidatesQuery.isLoading ? (
                <Card className="rounded-[14px] border border-[#eef1f6] px-4 py-8 text-center text-sm text-[#7e8ca5] shadow-none">
                  Loading candidates...
                </Card>
              ) : candidatesQuery.error ? (
                <Card className="rounded-[14px] border border-[#ffd7db] bg-[#fff2f4] px-4 py-6 text-sm text-[#cf3551] shadow-none">
                  {candidatesQuery.error.message}
                </Card>
              ) : (candidatesQuery.data ?? []).length === 0 ? (
                <Card className="rounded-[14px] border border-[#eef1f6] px-4 py-8 text-center text-sm text-[#7e8ca5] shadow-none">
                  No candidates assigned to this test yet.
                </Card>
              ) : (
                candidatesQuery.data?.map((candidate) => (
                  <Card
                    key={candidate.email}
                    className="rounded-[14px] border border-[#eef1f6] px-5 py-5 shadow-none"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold leading-[140%] text-[#384862]">
                          {candidate.name}
                        </p>
                        <p className="mt-2 text-[14px] leading-[150%] text-[#7e8ca5]">
                          {candidate.email}
                        </p>
                      </div>
                      <div className="flex min-w-[164px] flex-col items-end gap-2 text-right">
                        <p
                          className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold leading-[140%] ${
                            candidate.submitted
                              ? "bg-[#ecfdf3] text-[#16a34a]"
                              : "bg-[#f5f7fb] text-[#7e8ca5]"
                          }`}
                        >
                          {candidate.submitted ? "Submitted" : "Pending"}
                        </p>
                        {candidate.submittedAt ? (
                          <p className="text-[12px] leading-[150%] text-[#7e8ca5]">
                            {formatDateTime(candidate.submittedAt)}
                          </p>
                        ) : null}
                        {candidate.submitted ? (
                          <div className="flex flex-col items-end gap-2">
                            <p className="text-[13px] font-semibold leading-[150%] text-[#44526a]">
                              Score: {candidate.autoScore ?? 0}/{candidate.autoScoreTotal ?? 0}
                            </p>
                            {candidate.pendingManualReview ? (
                              <p className="text-[11px] leading-[150%] text-[#8b6c1a]">
                                {candidate.pendingManualReview} text answer
                                {candidate.pendingManualReview > 1 ? "s" : ""} pending
                              </p>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => setSelectedCandidateEmail(candidate.email)}
                              className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[#7252f7] px-4 py-2 text-[13px] font-semibold leading-[140%] text-[#6c46f8] transition hover:bg-[#f8f5ff]"
                            >
                              View Answers
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {deleteModalOpen ? (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-[#1f1f1f]/45 p-4">
          <Card className="flex max-h-[85vh] w-full max-w-[640px] flex-col rounded-[18px] border border-[#dfe4ee] p-6 shadow-none">
            <div className="flex items-start justify-between gap-4 border-b border-[#eef1f5] pb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#384862]">Delete Tests</h2>
                <p className="mt-1 text-[14px] text-[#6f7d95]">
                  Remove online tests from the system.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6f7d95] transition hover:bg-[#f5f7fb]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scrollbar mt-5 flex-1 space-y-3 overflow-y-auto pr-2">
              {deleteMutation.error ? (
                <Card className="rounded-[14px] border border-[#ffd7db] bg-[#fff2f4] px-4 py-4 text-sm text-[#cf3551] shadow-none">
                  {deleteMutation.error.message}
                </Card>
              ) : null}

              {(query.data ?? []).length === 0 ? (
                <Card className="rounded-[14px] border border-[#eef1f6] px-4 py-8 text-center text-sm text-[#7e8ca5] shadow-none">
                  No tests available to delete.
                </Card>
              ) : (
                (query.data ?? []).map((exam) => (
                  <Card
                    key={exam.id}
                    className="rounded-[14px] border border-[#eef1f6] px-4 py-4 shadow-none"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold text-[#384862]">
                          {exam.title}
                        </p>
                        <p className="mt-1 text-[13px] text-[#7e8ca5]">
                          Candidates: {exam.totalCandidates > 0 ? exam.totalCandidates.toLocaleString("en-US") : "Not Set"}
                        </p>
                      </div>
                      <Button
                        variant="neutral"
                        onClick={() => void handleDeleteExam(exam.id)}
                        disabled={deleteMutation.isPending}
                        className="h-[34px] shrink-0 rounded-[11px] border border-[#f2c7cf] bg-white px-5 text-[14px] font-semibold text-[#cf3551] hover:bg-[#fff5f7]"
                      >
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {selectedExamId && selectedCandidateEmail ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1f1f1f]/45 p-4">
          <Card className="flex max-h-[90vh] w-full max-w-[860px] flex-col rounded-[18px] border border-[#dfe4ee] p-6 shadow-none">
            <div className="flex items-start justify-between gap-4 border-b border-[#eef1f5] pb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[#384862]">Candidate Submission</h2>
                <p className="mt-1 text-[14px] text-[#6f7d95]">
                  Answers and auto-generated score sheet
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCandidateEmail(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6f7d95] transition hover:bg-[#f5f7fb]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scrollbar mt-5 flex-1 overflow-y-auto pr-2">
              {candidateSubmissionQuery.isLoading ? (
                <Card className="rounded-[14px] border border-[#eef1f6] px-4 py-8 text-center text-sm text-[#7e8ca5] shadow-none">
                  Loading candidate submission...
                </Card>
              ) : candidateSubmissionQuery.error ? (
                <Card className="rounded-[14px] border border-[#ffd7db] bg-[#fff2f4] px-4 py-6 text-sm text-[#cf3551] shadow-none">
                  {candidateSubmissionQuery.error.message}
                </Card>
              ) : candidateSubmissionQuery.data ? (
                <div className="space-y-5">
                  <Card className="rounded-[14px] border border-[#eef1f6] px-5 py-5 shadow-none">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[18px] font-semibold text-[#384862]">
                          {candidateSubmissionQuery.data.candidateName}
                        </p>
                        <p className="mt-1 text-[13px] text-[#7e8ca5]">
                          {candidateSubmissionQuery.data.candidateEmail}
                        </p>
                        <p className="mt-2 text-[12px] text-[#7e8ca5]">
                          Submitted: {formatDateTime(candidateSubmissionQuery.data.submittedAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[20px] font-semibold text-[#384862]">
                          {candidateSubmissionQuery.data.autoScore}/
                          {candidateSubmissionQuery.data.autoScoreTotal}
                        </p>
                        <p className="mt-1 text-[12px] text-[#7e8ca5]">Auto-scored marks</p>
                        {candidateSubmissionQuery.data.pendingManualReview ? (
                          <p className="mt-2 text-[12px] text-[#8b6c1a]">
                            {candidateSubmissionQuery.data.pendingManualReview} text answer
                            {candidateSubmissionQuery.data.pendingManualReview > 1 ? "s" : ""}{" "}
                            pending manual review
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </Card>

                  {candidateSubmissionQuery.data.incidents.length ? (
                    <Card className="rounded-[14px] border border-[#fff1c9] bg-[#fffaf0] px-5 py-4 shadow-none">
                      <div className="flex items-center gap-2 text-[#9a6b00]">
                        <CircleAlert className="h-4 w-4" />
                        <p className="text-[14px] font-semibold">Behavioral incidents</p>
                      </div>
                      <div className="mt-3 space-y-2 text-[13px] text-[#7d650f]">
                        {candidateSubmissionQuery.data.incidents.map((incident) => (
                          <p key={incident.id}>
                            {incident.detail} ({formatDateTime(incident.at)})
                          </p>
                        ))}
                      </div>
                    </Card>
                  ) : null}

                  <div className="space-y-3">
                    {candidateSubmissionQuery.data.answers.map((answer, index) => (
                      <Card
                        key={answer.questionId}
                        className="rounded-[14px] border border-[#eef1f6] px-5 py-5 shadow-none"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-3">
                            <p className="text-[13px] font-semibold text-[#6f7d95]">
                              Question {index + 1}
                            </p>
                            <div
                              className="text-[16px] font-semibold leading-7 text-[#384862]"
                              dangerouslySetInnerHTML={{ __html: answer.title }}
                            />
                          </div>
                          <div className="text-right">
                            {answer.pendingManualReview ? (
                              <p className="text-[12px] font-semibold text-[#8b6c1a]">
                                Manual review
                              </p>
                            ) : answer.isCorrect ? (
                              <p className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#16a34a]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Correct
                              </p>
                            ) : (
                              <p className="text-[12px] font-semibold text-[#cf3551]">Incorrect</p>
                            )}
                            <p className="mt-1 text-[12px] text-[#7e8ca5]">
                              {answer.earnedMarks}/{answer.maxMarks}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2 text-[13px] text-[#4b5569]">
                          <div>
                            <p className="font-semibold text-[#384862]">Submitted answer</p>
                            {answer.type === "text" ? (
                              <div
                                className="mt-1 rounded-[10px] bg-[#f8fafc] px-4 py-3 leading-6"
                                dangerouslySetInnerHTML={{
                                  __html:
                                    typeof answer.submittedAnswer === "string" &&
                                    answer.submittedAnswer
                                      ? answer.submittedAnswer
                                      : "<p>No answer submitted.</p>",
                                }}
                              />
                            ) : Array.isArray(answer.submittedAnswer) ? (
                              <ul className="mt-1 list-disc pl-5">
                                {answer.submittedAnswer.length ? (
                                  answer.submittedAnswer.map((item) => (
                                    <li key={item}>{stripHtml(item)}</li>
                                  ))
                                ) : (
                                  <li>No answer submitted.</li>
                                )}
                              </ul>
                            ) : (
                              <p className="mt-1">
                                {answer.submittedAnswer
                                  ? stripHtml(answer.submittedAnswer)
                                  : "No answer submitted."}
                              </p>
                            )}
                          </div>

                          {answer.correctAnswers.length ? (
                            <div>
                              <p className="font-semibold text-[#384862]">Correct answer</p>
                              <ul className="mt-1 list-disc pl-5">
                                {answer.correctAnswers.map((item) => (
                                  <li key={item}>{stripHtml(item)}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      ) : null}
    </EmployerShell>
  );
}
