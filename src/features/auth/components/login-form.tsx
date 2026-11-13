"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginValues } from "../schemas/login.schema";
import { FormSection } from "./field-shell";
import { TextField } from "./text-field";

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    // TODO: call the login API once the backend is ready
    console.log("login (mock):", { email: values.email });
    toast.info("ยังไม่ได้เชื่อม Backend (โหมดทดสอบ)");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <FormSection title="บัญชี">
        <TextField
          label="email"
          type="email"
          autoComplete="email"
          placeholder="opencomm@cu.com"
          error={errors.email}
          {...register("email")}
        />
        <TextField
          label="password"
          type="password"
          autoComplete="current-password"
          placeholder="อย่างน้อย 8 ตัวอักษร"
          error={errors.password}
          {...register("password")}
        />
      </FormSection>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full bg-lotus-pink text-base font-bold text-deep-ocean hover:bg-lotus-pink/90"
      >
        เข้าสู่ระบบ
      </Button>
    </form>
  );
}
