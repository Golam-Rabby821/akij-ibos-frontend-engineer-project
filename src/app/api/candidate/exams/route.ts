import { NextResponse } from "next/server";
import { candidateExamQuerySchema } from "@/lib/schemas";
import { getCandidateExams } from "@/lib/server-db";

export async function GET(request: Request) {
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

    const exams = await getCandidateExams(parsed.data.candidateEmail);
    return NextResponse.json(exams);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to load exams." },
      { status: 404 },
    );
  }
}
