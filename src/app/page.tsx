import Link from "next/link";
import { AppFooter } from "@/components/layout/app-footer";
import { AkijLogo } from "@/components/layout/akij-logo";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7fb]">
      <main className="flex flex-1 items-center justify-center px-4 py-10">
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
              className={buttonVariants({
                variant: "primary",
              })}
            >
              Employer Login
            </Link>
            <Link
              href="/candidate/login"
              className={buttonVariants({
                variant: "neutral",
              })}
            >
              Candidate Login
            </Link>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
