"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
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

function getSafeRedirect(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }
  return trimmed;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginValues) {
    clearErrors("root");
    login.mutate(values, {
      onSuccess: () => {
        toast.success("เข้าสู่ระบบสำเร็จ");
        router.push(redirectTo ?? "/");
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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-16 pb-6">
      <div className="flex flex-col gap-4">
        <FormSection title="บัญชี">
          <TextField
            number="01"
            label="username:"
            typeAnnotation="string ="
            type="text"
            autoComplete="username"
            placeholder="OpenComm67"
            error={errors.username}
            onClear={() => setValue("username", "", { shouldValidate: true, shouldDirty: true })}
            {...register("username")}
          />
          <TextField
            number="02"
            label="password:"
            typeAnnotation="string ="
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password}
            {...register("password")}
          />
        </FormSection>

        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            errors.root ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            {errors.root ? (
              <p
                key={errors.root.message}
                role="alert"
                className="animate-[auth-error-in_340ms_cubic-bezier(0.22,1,0.36,1)_both] pl-10 text-[12px] leading-[1.6] font-bold text-lotus-pink motion-reduce:animate-none"
              >
                {`// ${errors.root.message}`}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className="animate-[auth-section-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
        style={{ animationDelay: "110ms" }}
      >
        <Button type="submit" disabled={login.isPending} className={pixelButtonClass}>
          {login.isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
              <span>กำลังเข้าสู่ระบบ...</span>
            </span>
          ) : (
            "เข้าสู่ระบบ"
          )}
        </Button>
      </div>
    </form>
  );
}
