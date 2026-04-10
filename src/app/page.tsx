import Link from "next/link";
import { AkijLogo } from "@/components/layout/akij-logo";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-4 py-10">
      <div className="w-full max-w-[560px] rounded-[20px] border border-[#dfe4ee] bg-white px-8 py-10 text-center shadow-[0_24px_60px_-45px_rgba(31,41,64,0.35)]">
        <div className="flex justify-center">
          <AkijLogo />
        </div>

        <h1 className="mt-8 text-[32px] font-semibold text-[#33425b]">
          Akij Assessment Platform
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-[#6f7d95]">
          Choose how you want to enter the platform.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/employer/login"
            className="flex h-[52px] items-center justify-center rounded-[12px] bg-[linear-gradient(90deg,#5f34f4_0%,#6e35f9_100%)] px-6 text-[16px] font-semibold text-white transition hover:opacity-95"
          >
            Employer Login
          </Link>
          <Link
            href="/candidate/login"
            className="flex h-[52px] items-center justify-center rounded-[12px] border border-[#dfe4ee] bg-white px-6 text-[16px] font-semibold text-[#40506a] transition hover:bg-[#f7f8fc]"
          >
            Candidate Login
          </Link>
        </div>
      </div>
    </main>
  );
}
