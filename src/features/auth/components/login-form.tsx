"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginValues } from "../schemas/login.schema";
import { FormSection, pixelButtonClass } from "./field-shell";
import { TextField } from "./text-field";

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  function onSubmit(values: LoginValues) {
    // TODO: connect to the login API (not connected yet)
    console.log("login", values);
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
        className={pixelButtonClass}
      >
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
        <span className="mx-3">เข้าสู่ระบบ</span>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
      </Button>
    </form>
  );
}
