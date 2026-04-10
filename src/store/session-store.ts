"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  BasicInfoFormValues,
  Question,
  UserSession,
} from "@/types/assessment";
import { buildBasicInfoDefaults } from "@/lib/mock-db";

type DraftState = {
  basicInfo: BasicInfoFormValues;
  questions: Question[];
};

interface SessionState {
  employer: UserSession | null;
  candidate: UserSession | null;
  draft: DraftState;
  setEmployerSession: (session: UserSession | null) => void;
  setCandidateSession: (session: UserSession | null) => void;
  setDraftBasicInfo: (basicInfo: BasicInfoFormValues) => void;
  upsertDraftQuestion: (question: Question) => void;
  removeDraftQuestion: (questionId: string) => void;
  resetDraft: () => void;
}

const emptyDraft = (): DraftState => ({
  basicInfo: buildBasicInfoDefaults(),
  questions: [],
});

const fallbackStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      employer: null,
      candidate: null,
      draft: emptyDraft(),
      setEmployerSession: (employer) => set({ employer }),
      setCandidateSession: (candidate) => set({ candidate }),
      setDraftBasicInfo: (basicInfo) =>
        set((state) => ({
          draft: {
            ...state.draft,
            basicInfo,
          },
        })),
      upsertDraftQuestion: (question) =>
        set((state) => {
          const exists = state.draft.questions.some((item) => item.id === question.id);

          return {
            draft: {
              ...state.draft,
              questions: exists
                ? state.draft.questions.map((item) =>
                    item.id === question.id ? question : item,
                  )
                : [...state.draft.questions, question],
            },
          };
        }),
      removeDraftQuestion: (questionId) =>
        set((state) => ({
          draft: {
            ...state.draft,
            questions: state.draft.questions.filter((item) => item.id !== questionId),
          },
        })),
      resetDraft: () => set({ draft: emptyDraft() }),
    }),
    {
      name: "akij-assessment-session",
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? fallbackStorage : window.localStorage,
      ),
      partialize: (state) => ({
        employer: state.employer,
        candidate: state.candidate,
        draft: state.draft,
      }),
    },
  ),
);
