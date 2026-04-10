import { NextResponse } from "next/server";
import { candidateExamQuerySchema } from "@/lib/schemas";
import { getCandidateExam } from "@/lib/server-db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ examId: string }> },
) {
  const { searchParams } = new URL(request.url);

  try {
    const parsed = candidateExamQuerySchema.safeParse({
      candidateEmail: searchParams.get("candidateEmail") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid candidate exam query." },
        { status: 400 },
      );
    }

    const { examId } = await params;
    const exam = await getCandidateExam(examId, parsed.data.candidateEmail);
    return NextResponse.json(exam);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to load exam." },
      { status: 404 },
    );
  }
}
