"use client";

import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { forgotPasswordSchema } from "@/lib/schemas";
import { assessmentApi } from "@/services/assessment-api";

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordDialog({
  open,
  role,
  defaultEmail,
  onClose,
}: {
  open: boolean;
  role: "employer" | "candidate";
  defaultEmail: string;
  onClose: () => void;
}) {
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      role,
      email: defaultEmail,
    },
  });

  useEffect(() => {
    form.reset({
      role,
      email: defaultEmail,
    });
  }, [defaultEmail, form, role]);

  const mutation = useMutation({
    mutationFn: (values: ForgotPasswordValues) =>
      assessmentApi.requestPasswordReset(values.role, values.email),
  });

  return (
    <Modal
      open={open}
      title="Forgot Password"
      description="Enter your account email to request a password reset."
      onClose={onClose}
      cardClassName="max-w-[520px] rounded-[18px] border border-[#dfe4ee] p-6 shadow-none"
      overlayClassName="bg-[#1f1f1f]/45"
    >
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <div>
          <label className="mb-2 block text-[14px] font-medium text-[#35435d]">Email</label>
          <Input
            type="email"
            className="h-[44px] rounded-[10px] border-[#d7ddea] bg-white px-4 text-[14px] focus:border-[#6a44f8]"
            {...form.register("email")}
          />
          {form.formState.errors.email ? (
            <p className="mt-2 text-xs text-[#ef4444]">
              {form.formState.errors.email.message}
            </p>
          ) : null}
        </div>

        {mutation.error ? (
          <div className="rounded-[10px] border border-[#ffd7db] bg-[#fff2f4] px-4 py-3 text-xs text-[#cf3551]">
            {mutation.error.message}
          </div>
        ) : null}

        {mutation.data ? (
          <div className="rounded-[10px] border border-[#cde4ff] bg-[#f4f9ff] px-4 py-3 text-xs text-[#245c94]">
            {mutation.data.message}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="neutral"
            onClick={onClose}
            className="h-[40px] rounded-[10px] border border-[#dfe4ee] bg-white px-5 text-[14px] font-semibold text-[#41506a] hover:bg-[#f7f8fc]"
          >
            Close
          </Button>
          <Button
            type="submit"
            disabled={mutation.isPending}
            className="h-[40px] rounded-[10px] bg-[linear-gradient(90deg,#5f34f4_0%,#6e35f9_100%)] px-5 text-[14px] font-semibold text-white hover:opacity-95"
          >
            {mutation.isPending ? "Sending..." : "Request Reset"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
