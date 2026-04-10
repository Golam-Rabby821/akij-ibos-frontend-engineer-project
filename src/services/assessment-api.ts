"use client";

import type {
  BehavioralIncident,
  CandidateExamCard,
  CreateExamInput,
  EmployerCandidateSubmissionDetail,
  EmployerCandidateSummary,
  EmployerExamCard,
  Submission,
  UserSession,
} from "@/types/assessment";

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json()) as T | { message?: string };

  if (!response.ok) {
    throw new Error(
      typeof payload === "object" && payload && "message" in payload
        ? (payload.message ?? "Request failed.")
        : "Request failed.",
    );
  }

  return payload as T;
}

export const assessmentApi = {
  loginEmployer(email: string, password: string): Promise<UserSession> {
    return request("/api/auth/employer/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  loginCandidate(email: string, password: string): Promise<UserSession> {
    return request("/api/auth/candidate/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  requestPasswordReset(role: "employer" | "candidate", email: string): Promise<{ message: string }> {
    return request("/api/auth/password-reset", {
      method: "POST",
      body: JSON.stringify({ role, email }),
    });
  },

  getEmployerExams(): Promise<EmployerExamCard[]> {
    return request("/api/employer/exams");
  },

  createExam(input: CreateExamInput) {
    return request("/api/employer/exams", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  deleteExam(examId: string): Promise<{ success: boolean }> {
    return request(`/api/employer/exams/${examId}`, {
      method: "DELETE",
    });
  },

  getEmployerExamCandidates(examId: string): Promise<EmployerCandidateSummary[]> {
    return request(`/api/employer/exams/${examId}/candidates`);
  },

  getEmployerCandidateSubmissionDetail(
    examId: string,
    candidateEmail: string,
  ): Promise<EmployerCandidateSubmissionDetail> {
    return request(
      `/api/employer/exams/${examId}/candidates/${encodeURIComponent(candidateEmail)}`,
    );
  },

  getCandidateExams(candidateEmail: string): Promise<CandidateExamCard[]> {
    return request(`/api/candidate/exams?candidateEmail=${encodeURIComponent(candidateEmail)}`);
  },

  getCandidateExam(examId: string, candidateEmail: string): Promise<CandidateExamCard> {
    return request(
      `/api/candidate/exams/${examId}?candidateEmail=${encodeURIComponent(candidateEmail)}`,
    );
  },

  submitExam(input: {
    examId: string;
    candidateEmail: string;
    answers: Record<string, string | string[]>;
    incidents: BehavioralIncident[];
    autoSubmitted: boolean;
  }): Promise<Submission> {
    return request(`/api/candidate/exams/${input.examId}/submit`, {
      method: "POST",
      body: JSON.stringify({
        candidateEmail: input.candidateEmail,
        answers: input.answers,
        incidents: input.incidents,
        autoSubmitted: input.autoSubmitted,
      }),
    });
  },
};
