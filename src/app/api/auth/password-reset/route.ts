import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/schemas";
import { requestPasswordReset } from "@/lib/server-db";

export async function POST(request: Request) {
  try {
    const parsed = forgotPasswordSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid password reset request." },
        { status: 400 },
      );
    }

    const result = await requestPasswordReset(parsed.data.role, parsed.data.email);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to process password reset request.",
      },
      { status: 400 },
    );
  }
}

