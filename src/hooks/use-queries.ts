"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { assessmentApi } from "@/services/assessment-api";
import type { CreateExamInput } from "@/types/assessment";

export function useEmployerExamsQuery(enabled = true) {
  return useQuery({
    queryKey: ["employer-exams"],
    queryFn: () => assessmentApi.getEmployerExams(),
    enabled,
  });
}

export function useCandidateExamsQuery(candidateEmail?: string) {
  return useQuery({
    queryKey: ["candidate-exams", candidateEmail],
    queryFn: () => assessmentApi.getCandidateExams(candidateEmail ?? ""),
    enabled: Boolean(candidateEmail),
  });
}

export function useCandidateExamQuery(examId?: string, candidateEmail?: string) {
  return useQuery({
    queryKey: ["candidate-exam", examId, candidateEmail],
    queryFn: () => assessmentApi.getCandidateExam(examId ?? "", candidateEmail ?? ""),
    enabled: Boolean(examId && candidateEmail),
  });
}

export function useCreateExamMutation() {
  return useMutation({
    mutationFn: (payload: CreateExamInput) => assessmentApi.createExam(payload),
  });
}

export function useDeleteExamMutation() {
  return useMutation({
    mutationFn: (examId: string) => assessmentApi.deleteExam(examId),
  });
}

export function useEmployerExamCandidatesQuery(examId?: string) {
  return useQuery({
    queryKey: ["employer-exam-candidates", examId],
    queryFn: () => assessmentApi.getEmployerExamCandidates(examId ?? ""),
    enabled: Boolean(examId),
  });
}

export function useEmployerCandidateSubmissionQuery(
  examId?: string,
  candidateEmail?: string,
) {
  return useQuery({
    queryKey: ["employer-candidate-submission", examId, candidateEmail],
    queryFn: () =>
      assessmentApi.getEmployerCandidateSubmissionDetail(examId ?? "", candidateEmail ?? ""),
    enabled: Boolean(examId && candidateEmail),
  });
}
