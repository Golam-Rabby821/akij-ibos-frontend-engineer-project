import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/schemas";
import { loginEmployer } from "@/lib/server-db";

export async function POST(request: Request) {
  try {
    const parsed = loginSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Invalid employer login request." },
        { status: 400 },
      );
    }

    const session = await loginEmployer(parsed.data.email, parsed.data.password);
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to login employer." },
      { status: 401 },
    );
  }
}
