import { NextResponse } from "next/server";
import { getEmployerExamCandidates } from "@/lib/server-db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ examId: string }> },
) {
  try {
    const { examId } = await params;
    const candidates = await getEmployerExamCandidates(examId);
    return NextResponse.json(candidates);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to load candidates." },
      { status: 404 },
    );
  }
}
