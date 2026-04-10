import { NextResponse } from "next/server";
import { getEmployerCandidateSubmissionDetail } from "@/lib/server-db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ examId: string; candidateEmail: string }> },
) {
  try {
    const { examId, candidateEmail } = await params;
    const detail = await getEmployerCandidateSubmissionDetail(
      examId,
      decodeURIComponent(candidateEmail),
    );
    return NextResponse.json(detail);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to load candidate submission.",
      },
      { status: 404 },
    );
  }
}

