import { ExamSessionClient } from "@/components/candidate/exam-session-client";

export default async function CandidateExamPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;

  return <ExamSessionClient examId={examId} />;
}
