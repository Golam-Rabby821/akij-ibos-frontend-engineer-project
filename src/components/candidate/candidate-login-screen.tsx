"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { AuthShell } from "@/components/layout/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHydrated } from "@/hooks/use-hydrated";
import { loginSchema } from "@/lib/schemas";
import { assessmentApi } from "@/services/assessment-api";
import { useSessionStore } from "@/store/session-store";

type LoginValues = z.infer<typeof loginSchema>;

export function CandidateLoginScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const setCandidateSession = useSessionStore((state) => state.setCandidateSession);
  const [forgotOpen, setForgotOpen] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const emailValue = useWatch({ control: form.control, name: "email" }) ?? "";

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.has("email") || params.has("password")) {
      router.replace("/candidate/login");
    }
  }, [hydrated, router]);

  const mutation = useMutation({
    mutationFn: (values: LoginValues) =>
      assessmentApi.loginCandidate(values.email, values.password),
    onSuccess: (session) => {
      setCandidateSession(session);
      router.push("/candidate/dashboard");
    },
  });

  return (
    <AuthShell>
      <AuthCard title="Sign In">
            {hydrated ? (
              <form
                className="flex flex-col gap-7"
                onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
              >
                <div>
                  <label className="mb-3 block text-[14px] font-semibold leading-[130%] text-[#40506a]">
                    Email
                  </label>
                  <Input
                    type="email"
                    placeholder="Your primary email address"
                    className="h-[48px] rounded-[10px] border-[#d7ddea] bg-white px-4 text-[14px] placeholder:text-[#9aa8bf] focus:border-[#6a44f8]"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email ? (
                    <p className="mt-2 text-xs text-[#ef4444]">
                      {form.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-3 block text-[14px] font-semibold leading-[130%] text-[#40506a]">
                    Password
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter your password"
                    className="h-[48px] rounded-[10px] border-[#d7ddea] bg-white px-4 text-[14px] placeholder:text-[#9aa8bf] focus:border-[#6a44f8]"
                    {...form.register("password")}
                  />

                  <div className="mt-2 flex justify-between">
                    {form.formState.errors.password ? (
                      <p className="text-xs text-[#ef4444]">
                        {form.formState.errors.password.message}
                      </p>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => setForgotOpen(true)}
                      className="cursor-pointer text-[14px] leading-[150%] text-[#40506a]"
                    >
                      Forget Password?
                    </button>
                  </div>
                </div>

                {mutation.error ? (
                  <div className="rounded-[10px] border border-[#ffd7db] bg-[#fff2f4] px-4 py-3 text-xs text-[#cf3551]">
                    {mutation.error.message}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  className="h-[58px] w-full rounded-[12px] text-[16px] font-semibold leading-[150%]"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? "Submitting..." : "Submit"}
                </Button>
              </form>
            ) : (
              <div className="flex flex-col gap-7">
                <div>
                  <label className="mb-3 block text-[14px] font-semibold leading-[130%] text-[#40506a]">
                    Email
                  </label>
                  <Input
                    type="email"
                    disabled
                    placeholder="Your primary email address"
                    className="h-[48px] rounded-[10px] border-[#d7ddea] bg-white px-4 text-[14px] placeholder:text-[#9aa8bf]"
                  />
                </div>
                <div>
                  <label className="mb-3 block text-[14px] font-semibold leading-[130%] text-[#40506a]">
                    Password
                  </label>
                  <Input
                    type="password"
                    disabled
                    placeholder="Enter your password"
                    className="h-[48px] rounded-[10px] border-[#d7ddea] bg-white px-4 text-[14px] placeholder:text-[#9aa8bf]"
                  />
                  <div className="mt-2 flex justify-end">
                    <span className="text-[14px] leading-[150%] text-[#40506a]">
                      Forget Password?
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  disabled
                  className="h-[58px] w-full rounded-[12px] text-[16px] font-semibold leading-[150%] opacity-70"
                >
                  Submit
                </Button>
              </div>
            )}
      </AuthCard>

      <ForgotPasswordDialog
        open={forgotOpen}
        role="candidate"
        defaultEmail={emailValue}
        onClose={() => setForgotOpen(false)}
      />
    </AuthShell>
  );
}
