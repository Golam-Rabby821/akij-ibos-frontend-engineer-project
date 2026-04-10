import { NextResponse } from "next/server";
import { submissionRequestSchema } from "@/lib/schemas";
import { submitCandidateExam } from "@/lib/server-db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ examId: string }> },
) {
  try {
    const { examId } = await params;
    const parsed = submissionRequestSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid exam submission request." },
        { status: 400 },
      );
    }

    const submission = await submitCandidateExam({
      examId,
      candidateEmail: parsed.data.candidateEmail,
      answers: parsed.data.answers,
      incidents: parsed.data.incidents,
      autoSubmitted: parsed.data.autoSubmitted,
    });

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to submit exam." },
      { status: 400 },
    );
  }
}
