"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { BehavioralIncident } from "@/types/assessment";
import { assessmentApi } from "@/services/assessment-api";

type AnswerMap = Record<string, string | string[]>;

type PendingSubmissionPayload = {
  examId: string;
  candidateEmail: string;
  answers: AnswerMap;
  incidents: BehavioralIncident[];
  autoSubmitted: boolean;
  queuedAt: string;
};

function buildPendingSubmissionKey(candidateEmail: string, examId: string) {
  return `akij-pending-submission:${candidateEmail}:${examId}`;
}

function loadPendingSubmission(key: string) {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as PendingSubmissionPayload;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

export function useOfflineExamSubmission({
  examId,
  candidateEmail,
  onResolved,
}: {
  examId: string;
  candidateEmail: string;
  onResolved: (autoSubmitted: boolean, queued: boolean) => void;
}) {
  const pendingKey = useMemo(
    () => buildPendingSubmissionKey(candidateEmail, examId),
    [candidateEmail, examId],
  );
  const [pendingSync, setPendingSync] = useState(() => Boolean(loadPendingSubmission(pendingKey)));
  const [syncError, setSyncError] = useState<string | null>(null);

  const flushPendingSubmission = useCallback(async () => {
    const pending = loadPendingSubmission(pendingKey);

    if (!pending) {
      setPendingSync(false);
      return false;
    }

    try {
      await assessmentApi.submitExam({
        examId: pending.examId,
        candidateEmail: pending.candidateEmail,
        answers: pending.answers,
        incidents: pending.incidents,
        autoSubmitted: pending.autoSubmitted,
      });

      if (typeof window !== "undefined") {
        window.localStorage.removeItem(pendingKey);
      }

      setPendingSync(false);
      setSyncError(null);
      return true;
    } catch (error) {
      setPendingSync(true);
      setSyncError(error instanceof Error ? error.message : "Unable to sync queued submission.");
      return false;
    }
  }, [pendingKey]);

  useEffect(() => {
    const handleOnline = async () => {
      const pending = loadPendingSubmission(pendingKey);
      const didFlush = await flushPendingSubmission();

      if (pending && didFlush) {
        onResolved(pending.autoSubmitted, false);
      }
    };

    if (typeof window !== "undefined" && window.navigator.onLine) {
      void handleOnline();
    }

    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [flushPendingSubmission, onResolved, pendingKey]);

  const submit = useCallback(
    async (payload: {
      answers: AnswerMap;
      incidents: BehavioralIncident[];
      autoSubmitted: boolean;
    }) => {
      if (typeof window !== "undefined" && !window.navigator.onLine) {
        const queuedPayload: PendingSubmissionPayload = {
          examId,
          candidateEmail,
          answers: payload.answers,
          incidents: payload.incidents,
          autoSubmitted: payload.autoSubmitted,
          queuedAt: new Date().toISOString(),
        };

        window.localStorage.setItem(pendingKey, JSON.stringify(queuedPayload));
        setPendingSync(true);
        setSyncError(null);
        onResolved(payload.autoSubmitted, true);
        return { queued: true as const };
      }

      try {
        await assessmentApi.submitExam({
          examId,
          candidateEmail,
          answers: payload.answers,
          incidents: payload.incidents,
          autoSubmitted: payload.autoSubmitted,
        });

        if (typeof window !== "undefined") {
          window.localStorage.removeItem(pendingKey);
        }

        setPendingSync(false);
        setSyncError(null);
        onResolved(payload.autoSubmitted, false);
        return { queued: false as const };
      } catch (error) {
        setSyncError(error instanceof Error ? error.message : "Unable to submit exam.");
        throw error;
      }
    },
    [candidateEmail, examId, onResolved, pendingKey],
  );

  return {
    submit,
    pendingSync,
    syncError,
  };
}
