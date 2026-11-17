"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { describeAuthError } from "../auth-messages";
import { useLogin } from "../hooks/use-auth-mutations";
import { loginSchema, type LoginValues } from "../schemas/login.schema";
import { FormSection } from "./field-shell";
import { TextField } from "./text-field";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginValues) {
    login.mutate(values, {
      onSuccess: () => {
        toast.success("เข้าสู่ระบบสำเร็จ");
        router.push("/");
      },
      onError: (error) => toast.error(describeAuthError(error).message),
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <FormSection title="บัญชี">
        <TextField
          label=""
          type="email"
          autoComplete="email"
          placeholder="Email"
          error={errors.email}
          {...register("email")}
        />
        <TextField
          label=""
          type="password"
          autoComplete="current-password"
          placeholder="Password"
          error={errors.password}
          {...register("password")}
        />
      </FormSection>
      <Button
        type="submit"
        disabled={login.isPending}
        className="h-11 w-full bg-lotus-pink text-base font-bold text-deep-ocean hover:bg-lotus-pink/90"
      >
        {login.isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </Button>
    </form>
  );
}
