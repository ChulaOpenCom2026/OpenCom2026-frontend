"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useLogin } from "../hooks/use-auth";
import { loginSchema, type LoginValues } from "../schemas/login.schema";
import { FormSection, pixelButtonClass } from "./field-shell";
import { TextField } from "./text-field";

function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
    if (error.status === 403) return "ข้อมูลโปรไฟล์ยังไม่สมบูรณ์ กรุณาติดต่อผู้ดูแลระบบ";
    if (error.status === 429) return "พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่";
    return error.message;
  }
  return "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
}

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginValues) {
    clearErrors("root");
    login.mutate(values, {
      onSuccess: () => {
        toast.success("เข้าสู่ระบบสำเร็จ");
        router.push("/");
        router.refresh();
      },
      onError: (error) => {
        const message = getLoginErrorMessage(error);
        setError("root", { message });
        toast.error(message);
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <FormSection title="บัญชี">
        <TextField
          label=""
          type="text"
          autoComplete="username"
          placeholder="Username"
          error={errors.username}
          {...register("username")}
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

      {errors.root && (
        <p role="alert" className="-mt-4 text-center text-sm text-lotus-pink">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" disabled={login.isPending} className={pixelButtonClass}>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
        <span className="mx-3">{login.isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}</span>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
      </Button>
    </form>
  );
}
