"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CandidateShell } from "@/components/candidate/candidate-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TestCompletedIcon, TestTimeoutIcon } from "@/components/ui/figma-icon";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { useBehavioralTracking } from "@/hooks/use-behavioral-tracking";
import { useCountdown } from "@/hooks/use-countdown";
import { useExamDraft } from "@/hooks/use-exam-draft";
import { useOfflineExamSubmission } from "@/hooks/use-offline-exam-submission";
import { useCandidateExamQuery } from "@/hooks/use-queries";
import { useHydrated } from "@/hooks/use-hydrated";
import { useOfflineStatus } from "@/hooks/use-offline-status";
import { useSessionStore } from "@/store/session-store";
import type { Question } from "@/types/assessment";

function formatTimerLabel(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function OptionControl({
  checked,
  type,
}: {
  checked: boolean;
  type: "radio" | "checkbox";
}) {
  if (type === "radio") {
    return (
      <span
        className={`flex h-[20px] w-[20px] items-center justify-center rounded-full border transition ${
          checked ? "border-[#6d43f7]" : "border-[#abb4c5]"
        }`}
      >
        <span
          className={`h-[10px] w-[10px] rounded-full transition ${
            checked ? "bg-[#6d43f7]" : "bg-transparent"
          }`}
        />
      </span>
    );
  }

  return (
    <span
      className={`flex h-[20px] w-[20px] items-center justify-center rounded-[5px] border transition ${
        checked ? "border-[#6d43f7] bg-[#6d43f7]" : "border-[#abb4c5] bg-white"
      }`}
    >
      <span className={`h-[8px] w-[8px] rounded-[2px] ${checked ? "bg-white" : "bg-transparent"}`} />
    </span>
  );
}

function QuestionOption({
  label,
  checked,
  type,
  onSelect,
}: {
  label: string;
  checked: boolean;
  type: "radio" | "checkbox";
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full cursor-pointer items-center gap-4 rounded-[10px] border border-[#dbe1ec] bg-white px-[16px] py-[14px] text-left transition hover:border-[#c7d0df]"
    >
      <OptionControl checked={checked} type={type} />
      <span
        className="text-[16px] leading-[1.35] text-[#46536a]"
        dangerouslySetInnerHTML={{ __html: label }}
      />
    </button>
  );
}

function TextAnswerBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <RichTextEditor
      value={value}
      onChange={onChange}
      placeholder="Type questions here.."
      minHeight={170}
      className="rounded-[12px] border-[#dbe1ec]"
    />
  );
}

function CompletionState({
  candidateName,
  onBack,
}: {
  candidateName: string;
  onBack: () => void;
}) {
  return (
    <Card className="mx-auto flex min-h-[360px] max-w-[1240px] flex-col items-center justify-center rounded-[28px] border border-[#dbe1ec] px-6 py-16 text-center shadow-none">
      <TestCompletedIcon className="h-[70px] w-[70px]" />
      <h1 className="mt-4 text-[24px] font-semibold text-[#384862]">Test Completed</h1>
      <p className="mt-4 max-w-[980px] text-[18px] leading-[1.5] text-[#6b7a92]">
        Congratulations! {candidateName}, You have completed your MCQ Exam for
        Probationary Officer. Thank you for participating.
      </p>
      <Button
        type="button"
        variant="neutral"
        onClick={onBack}
        className="mt-10 h-[54px] rounded-[14px] border border-[#dbe1ec] bg-white px-9 text-[16px] font-semibold text-[#384862] hover:bg-[#f8f9fc]"
      >
        Back to Dashboard
      </Button>
    </Card>
  );
}

function TimeoutModal({
  candidateName,
  onBack,
}: {
  candidateName: string;
  onBack: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#1f2940]/35 px-4">
      <div className="w-full max-w-[730px] rounded-[24px] bg-white px-8 py-12 text-center shadow-[0_30px_100px_-55px_rgba(31,41,64,0.65)]">
        <div className="mx-auto flex h-[74px] w-[74px] items-center justify-center">
          <TestTimeoutIcon className="h-[74px] w-[74px]" />
        </div>
        <h2 className="mt-4 text-[22px] font-semibold text-[#384862]">Timeout!</h2>
        <p className="mt-4 text-[18px] leading-[1.5] text-[#6b7a92]">
          Dear {candidateName}, Your exam time has been finished. Thank you for
          participating.
        </p>
        <Button
          type="button"
          variant="neutral"
          onClick={onBack}
          className="mt-10 h-[54px] rounded-[14px] border border-[#dbe1ec] bg-white px-9 text-[16px] font-semibold text-[#384862] hover:bg-[#f8f9fc]"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}

export function ExamSessionClient({ examId }: { examId: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const candidate = useSessionStore((state) => state.candidate);
  const setCandidateSession = useSessionStore((state) => state.setCandidateSession);

  useEffect(() => {
    if (hydrated && !candidate) {
      router.replace("/candidate/login");
    }
  }, [candidate, hydrated, router]);

  if (!hydrated || !candidate) {
    return null;
  }

  return (
    <CandidateExamSession
      key={`${candidate.email}:${examId}`}
      candidateName={candidate.name}
      candidateEmail={candidate.email}
      examId={examId}
      onLogout={() => {
        setCandidateSession(null);
        router.push("/candidate/login");
      }}
    />
  );
}

function CandidateExamSession({
  candidateName,
  candidateEmail,
  examId,
  onLogout,
}: {
  candidateName: string;
  candidateEmail: string;
  examId: string;
  onLogout: () => void;
}) {
  const router = useRouter();
  const query = useCandidateExamQuery(examId, candidateEmail);
  const offline = useOfflineStatus();
  const { incidents } = useBehavioralTracking();
  const { answers, currentIndex, setCurrentIndex, updateAnswer, clearAnswer, resetDraft } =
    useExamDraft(candidateEmail, examId);
  const [completed, setCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const expiredRef = useRef(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionQueued, setSubmissionQueued] = useState(false);
  const { submit, pendingSync, syncError } = useOfflineExamSubmission({
    examId,
    candidateEmail,
    onResolved: (autoSubmitted, queued) => {
      resetDraft();
      setSubmissionQueued(queued);
      setSubmitError(null);
      if (autoSubmitted) {
        setTimedOut(true);
      } else {
        setCompleted(true);
      }
    },
  });
  const mutation = useMutation({
    mutationFn: (autoSubmitted: boolean) =>
      submit({
        answers,
        incidents,
        autoSubmitted,
      }),
    onError: (error) => {
      setSubmitError(error instanceof Error ? error.message : "Unable to submit exam.");
    },
  });

  const handleExpire = useCallback(() => {
    if (expiredRef.current || mutation.isPending || mutation.isSuccess || !query.data) {
      return;
    }

    expiredRef.current = true;
    mutation.mutate(true);
  }, [mutation, query.data]);

  const countdown = useCountdown(query.data?.durationMinutes ?? 30, handleExpire);

  const exam = query.data;
  const questions = exam?.questions ?? [];
  const safeIndex = Math.max(0, Math.min(currentIndex, Math.max(questions.length - 1, 0)));
  const currentQuestion = questions[safeIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isLastQuestion = safeIndex === Math.max(questions.length - 1, 0);
  const timerLabel = formatTimerLabel(countdown.remainingMs);

  const handleBackToDashboard = useCallback(() => {
    router.push("/candidate/dashboard");
  }, [router]);

  const handleAdvance = useCallback(() => {
    if (!exam) {
      return;
    }

    if (isLastQuestion) {
      mutation.mutate(false);
      return;
    }

    setCurrentIndex((value) =>
      Math.min(Math.max(0, value) + 1, exam.questions.length - 1),
    );
  }, [exam, isLastQuestion, mutation, setCurrentIndex]);

  const handleSkip = useCallback(() => {
    if (!currentQuestion) {
      return;
    }

    clearAnswer(currentQuestion.id);

    if (isLastQuestion) {
      mutation.mutate(false);
      return;
    }

    setCurrentIndex((value) =>
      Math.min(Math.max(0, value) + 1, questions.length - 1),
    );
  }, [clearAnswer, currentQuestion, isLastQuestion, mutation, questions.length, setCurrentIndex]);

  const renderQuestionBody = (question: Question) => {
    if (question.type === "text") {
      return (
        <TextAnswerBox
          value={typeof currentAnswer === "string" ? currentAnswer : ""}
          onChange={(value) => updateAnswer(question.id, value)}
        />
      );
    }

    const selectedValues = Array.isArray(currentAnswer)
      ? currentAnswer
      : typeof currentAnswer === "string"
        ? [currentAnswer]
        : [];
    const optionType = question.type === "radio" ? "radio" : "checkbox";

    return (
      <div className="space-y-4">
        {question.options.map((option) => {
          const checked = selectedValues.includes(option);

          return (
            <QuestionOption
              key={option}
              label={option}
              checked={checked}
              type={optionType}
              onSelect={() => {
                if (question.type === "radio") {
                  updateAnswer(question.id, option);
                  return;
                }

                updateAnswer(
                  question.id,
                  checked
                    ? selectedValues.filter((item) => item !== option)
                    : [...selectedValues, option],
                );
              }}
            />
          );
        })}
      </div>
    );
  };

  if (query.isLoading) {
    return (
      <CandidateShell
        session={{ email: candidateEmail, name: candidateName }}
        centeredTitle="Akij Resource"
        onLogout={onLogout}
      >
        <Card className="mx-auto max-w-[1120px] rounded-[26px] border border-[#dbe1ec] px-6 py-20 text-center text-[15px] text-[#6b7a92] shadow-none">
          Loading exam...
        </Card>
      </CandidateShell>
    );
  }

  if (query.error || !exam) {
    return (
      <CandidateShell
        session={{ email: candidateEmail, name: candidateName }}
        centeredTitle="Akij Resource"
        onLogout={onLogout}
      >
        <Card className="mx-auto max-w-[1120px] rounded-[26px] border border-[#ffd7db] bg-[#fff2f4] px-6 py-16 text-center text-[15px] text-[#cf3551] shadow-none">
          {query.error?.message ?? "Exam could not be loaded."}
        </Card>
      </CandidateShell>
    );
  }

  if (exam.submission || completed) {
    return (
      <CandidateShell
        session={{ email: candidateEmail, name: candidateName }}
        centeredTitle="Akij Resource"
        onLogout={onLogout}
      >
        <CompletionState candidateName={candidateName} onBack={handleBackToDashboard} />
      </CandidateShell>
    );
  }

  if (!currentQuestion) {
    return (
      <CandidateShell
        session={{ email: candidateEmail, name: candidateName }}
        centeredTitle="Akij Resource"
        onLogout={onLogout}
      >
        <Card className="mx-auto max-w-[1120px] rounded-[26px] border border-[#dbe1ec] px-6 py-16 text-center text-[15px] text-[#6b7a92] shadow-none">
          This exam does not contain any questions yet.
        </Card>
      </CandidateShell>
    );
  }

  return (
    <CandidateShell
      session={{ email: candidateEmail, name: candidateName }}
      centeredTitle="Akij Resource"
      onLogout={onLogout}
    >
      <div className="relative mx-auto max-w-[1120px] space-y-6 md:space-y-7">
        {submitError ? (
          <Card className="rounded-[18px] border border-[#ffd7db] bg-[#fff2f4] px-5 py-4 text-sm text-[#cf3551] shadow-none">
            {submitError}
          </Card>
        ) : null}

        {offline ? (
          <Card className="rounded-[18px] border border-[#ffe2b7] bg-[#fff8ed] px-5 py-4 text-sm text-[#a26118] shadow-none">
            You are offline. Your answers are saved locally and the final submission
            will be queued for sync when the connection returns.
          </Card>
        ) : null}

        {pendingSync || submissionQueued ? (
          <Card className="rounded-[18px] border border-[#cde4ff] bg-[#f4f9ff] px-5 py-4 text-sm text-[#245c94] shadow-none">
            Exam submission is stored locally and will sync automatically when the
            internet connection is restored.
          </Card>
        ) : null}

        {syncError ? (
          <Card className="rounded-[18px] border border-[#ffe2b7] bg-[#fff8ed] px-5 py-4 text-sm text-[#a26118] shadow-none">
            {syncError}
          </Card>
        ) : null}

        <Card className="rounded-[20px] border border-[#dbe1ec] px-4 py-4 shadow-none md:rounded-[24px] md:px-6 md:py-4">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-[20px] font-semibold text-[#384862] md:text-[18px]">
              Question ({currentIndex + 1}/{questions.length})
            </h1>
            <div className="flex h-[50px] min-w-[145px] items-center justify-center rounded-[14px] bg-[#f2f4f8] px-5 text-[18px] font-semibold text-[#384862] md:min-w-[208px] md:text-[18px]">
              <span className="hidden md:inline">{timerLabel} left</span>
              <span className="md:hidden">{timerLabel}</span>
            </div>
          </div>
        </Card>

        <Card className="rounded-[20px] border border-[#dbe1ec] px-4 py-5 shadow-none md:rounded-[24px] md:px-5 md:py-5">
          <h2 className="pr-2 text-[22px] font-semibold leading-[1.35] text-[#384862] md:text-[18px]">
            <span dangerouslySetInnerHTML={{ __html: currentQuestion.title }} />
          </h2>

          <div className="mt-6">{renderQuestionBody(currentQuestion)}</div>

          <div className="mt-8 flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-between">
            <Button
              type="button"
              variant="neutral"
              onClick={handleSkip}
              disabled={mutation.isPending}
              className="h-[56px] rounded-[14px] border border-[#dbe1ec] bg-white px-6 text-[16px] font-semibold text-[#384862] hover:bg-[#f8f9fc] md:h-[42px] md:min-w-[168px] md:rounded-[12px]"
            >
              Skip this Question
            </Button>

            <Button
              type="button"
              onClick={handleAdvance}
              disabled={mutation.isPending}
              className="h-[56px] rounded-[14px] bg-[linear-gradient(90deg,#5f34f4_0%,#6e35f9_100%)] px-6 text-[16px] font-semibold text-white hover:opacity-95 md:h-[42px] md:min-w-[170px] md:rounded-[12px]"
            >
              <span className="hidden md:inline">
                {isLastQuestion ? "Submit" : "Save & Continue"}
              </span>
              <span className="md:hidden">Submit</span>
            </Button>
          </div>
        </Card>

        {timedOut ? (
          <TimeoutModal candidateName={candidateName} onBack={handleBackToDashboard} />
        ) : null}
      </div>
    </CandidateShell>
  );
}
