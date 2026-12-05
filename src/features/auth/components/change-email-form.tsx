"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { changeConfirmationEmail } from "../api/email-verification.api";
import { changeEmailSchema, type ChangeEmailValues } from "../schemas/change-email.schema";
import { FormSection, pixelButtonClass } from "./field-shell";
import { TextField } from "./text-field";

type ChangeEmailFormProps = {
  currentEmail: string;
  onChanged: (email: string) => void;
  onCancel: () => void;
};

export function ChangeEmailForm({ currentEmail, onChanged, onCancel }: ChangeEmailFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangeEmailValues>({ resolver: zodResolver(changeEmailSchema) });

  const changeEmail = useMutation({ mutationFn: changeConfirmationEmail });

  function onSubmit(values: ChangeEmailValues) {
    if (values.email.toLowerCase() === currentEmail.toLowerCase()) {
      setError("email", { message: "อีเมลนี้เป็นอีเมลเดิม" });
      return;
    }
    changeEmail.mutate(
      { currentEmail, newEmail: values.email, password: values.password },
      {
        onSuccess: ({ email }) => {
          toast.success(`ส่งลิงก์ยืนยันไปที่ ${email} แล้ว`);
          onChanged(email);
        },
        onError: () => toast.error("เปลี่ยนอีเมลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"),
      },
    );
  }

  return (
    <div className="bg-twilight-indigo px-6 pt-6 pb-8">
      <button
        type="button"
        onClick={onCancel}
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-dreamy-sky hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden />
        back
      </button>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
        <FormSection title="เปลี่ยนอีเมล">
          <TextField
            label="New Email"
            type="email"
            autoComplete="email"
            placeholder="opencomm@cu.com"
            error={errors.email}
            {...register("email")}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="รหัสผ่านที่ใช้ลงทะเบียน"
            hint="อย่างน้อย 8 ตัวอักษร"
            error={errors.password}
            {...register("password")}
          />
        </FormSection>

        <Button type="submit" disabled={changeEmail.isPending} className={pixelButtonClass}>
          <Star className="size-[18px]" strokeWidth={2} aria-hidden />
          <span className="mx-3">{changeEmail.isPending ? "กำลังส่ง..." : "ส่งลิงก์ยืนยัน"}</span>
          <Star className="size-[18px]" strokeWidth={2} aria-hidden />
        </Button>
      </form>
    </div>
  );
}
