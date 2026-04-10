"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AnswerMap = Record<string, string | string[]>;

function buildDraftKey(candidateEmail: string, examId: string) {
  return `akij-candidate-draft:${candidateEmail}:${examId}`;
}

function loadDraftSnapshot(draftKey: string): {
  answers: AnswerMap;
  currentIndex: number;
} {
  if (typeof window === "undefined") {
    return { answers: {}, currentIndex: 0 };
  }

  const raw = window.localStorage.getItem(draftKey);

  if (!raw) {
    return { answers: {}, currentIndex: 0 };
  }

  try {
    const parsed = JSON.parse(raw) as {
      answers?: AnswerMap;
      currentIndex?: number;
    };

    return {
      answers: parsed.answers ?? {},
      currentIndex: parsed.currentIndex ?? 0,
    };
  } catch {
    window.localStorage.removeItem(draftKey);
    return { answers: {}, currentIndex: 0 };
  }
}

export function useExamDraft(candidateEmail: string, examId: string) {
  const draftKey = useMemo(
    () => buildDraftKey(candidateEmail, examId),
    [candidateEmail, examId],
  );
  const initialDraft = useMemo(() => loadDraftSnapshot(draftKey), [draftKey]);
  const [answers, setAnswers] = useState<AnswerMap>(initialDraft.answers);
  const [currentIndex, setCurrentIndex] = useState(initialDraft.currentIndex);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      draftKey,
      JSON.stringify({
        answers,
        currentIndex,
      }),
    );
  }, [answers, currentIndex, draftKey]);

  const updateAnswer = useCallback((questionId: string, next: string | string[]) => {
    setAnswers((current) => ({
      ...current,
      [questionId]: next,
    }));
  }, []);

  const clearAnswer = useCallback((questionId: string) => {
    setAnswers((current) => {
      const next = { ...current };
      delete next[questionId];
      return next;
    });
  }, []);

  const resetDraft = useCallback(() => {
    setAnswers({});
    setCurrentIndex(0);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(draftKey);
    }
  }, [draftKey]);

  return {
    answers,
    currentIndex,
    setCurrentIndex,
    updateAnswer,
    clearAnswer,
    resetDraft,
  };
}

