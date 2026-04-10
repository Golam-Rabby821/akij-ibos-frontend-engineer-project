import { NextResponse } from "next/server";
import { createExamRequestSchema } from "@/lib/schemas";
import { createExam, getEmployerExams } from "@/lib/server-db";

export async function GET() {
  const exams = await getEmployerExams();
  return NextResponse.json(exams);
}

export async function POST(request: Request) {
  try {
    const parsed = createExamRequestSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid exam creation request." },
        { status: 400 },
      );
    }

    const exam = await createExam(parsed.data);
    return NextResponse.json(exam, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to create exam." },
      { status: 400 },
    );
  }
}
