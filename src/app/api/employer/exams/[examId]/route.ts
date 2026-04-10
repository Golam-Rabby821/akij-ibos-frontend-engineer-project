import { NextResponse } from "next/server";
import { deleteExam } from "@/lib/server-db";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ examId: string }> },
) {
  try {
    const { examId } = await params;
    const result = await deleteExam(examId);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to delete exam." },
      { status: 404 },
    );
  }
}

