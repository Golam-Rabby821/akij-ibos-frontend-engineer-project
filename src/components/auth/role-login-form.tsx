"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/lib/schemas";
import { assessmentApi } from "@/services/assessment-api";
import { useSessionStore } from "@/store/session-store";
import type { Role } from "@/types/assessment";

const roleMeta: Record<
  Role,
  {
    title: string;
    description: string;
    demoEmail: string;
    demoPassword: string;
    imageUrl: string;
    nextPath: string;
  }
> = {
  employer: {
    title: "Employer access",
    description:
      "Create exam windows, define question sets, and track candidate readiness from one place.",
    demoEmail: "hr@akij.com",
    demoPassword: "demo123",
    imageUrl:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
    nextPath: "/employer/dashboard",
  },
  candidate: {
    title: "Candidate access",
    description:
      "Review assigned exams, enter the secured assessment flow, and submit within the timer window.",
    demoEmail: "sarah@candidate.com",
    demoPassword: "demo123",
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    nextPath: "/candidate/dashboard",
  },
};

type LoginValues = z.infer<typeof loginSchema>;

export function RoleLoginForm({ role }: { role: Role }) {
  const router = useRouter();
  const meta = roleMeta[role];
  const setEmployerSession = useSessionStore((state) => state.setEmployerSession);
  const setCandidateSession = useSessionStore((state) => state.setCandidateSession);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: meta.demoEmail,
      password: meta.demoPassword,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: LoginValues) =>
      role === "employer"
        ? assessmentApi.loginEmployer(values.email, values.password)
        : assessmentApi.loginCandidate(values.email, values.password),
    onSuccess: (session) => {
      if (role === "employer") {
        setEmployerSession(session);
      } else {
        setCandidateSession(session);
      }
      router.push(meta.nextPath);
    },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="overflow-hidden">
        <div className="relative h-full min-h-[360px]">
          <Image
            src={meta.imageUrl}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/50" />
          <div className="absolute inset-0 flex flex-col justify-end p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">
              {role === "employer" ? "Hiring command center" : "Exam command center"}
            </p>
            <h1 className="mt-3 max-w-lg text-4xl font-semibold leading-tight">
              {meta.title}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">
              {meta.description}
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Demo login
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Continue as a {role}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              The authentication flow is mocked end to end and persisted locally.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p>
              <span className="font-semibold text-slate-950">Email:</span>{" "}
              {meta.demoEmail}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-slate-950">Password:</span>{" "}
              {meta.demoPassword}
            </p>
          </div>

          <form
            className="space-y-4"
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          >
            <Field label="Email" error={form.formState.errors.email?.message}>
              <Input type="email" {...form.register("email")} />
            </Field>
            <Field label="Password" error={form.formState.errors.password?.message}>
              <Input type="password" {...form.register("password")} />
            </Field>

            {mutation.error ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {mutation.error.message}
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Signing in..." : "Sign in"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <Link
            href="/"
            className="inline-flex text-sm font-medium text-slate-600 hover:text-slate-950"
          >
            Back to role switcher
          </Link>
        </div>
      </Card>
    </div>
  );
}
