"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useLogin, useRegister } from "../hooks/use-auth";
import {
  EDUCATION_LEVEL_OPTIONS,
  REGION_OPTIONS,
  TITLE_OPTIONS,
} from "../schemas/options";
import { registerSchema, type RegisterValues } from "../schemas/register.schema";
import { FormSection, pixelButtonClass } from "./field-shell";
import { SchoolField } from "./school-field";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

type RegisterFormProps = {
  onSwitchToLogin?: () => void;
};

type ConflictMapping = {
  field?: keyof RegisterValues;
  message: string;
};

function mapConflictError(rawMessage: string): ConflictMapping {
  const lower = rawMessage.toLowerCase();
  if (lower.includes("username")) {
    return { field: "username", message: "Username นี้ถูกใช้งานแล้ว" };
  }
  if (lower.includes("email")) {
    return { field: "email", message: "อีเมลนี้ถูกใช้งานแล้ว" };
  }
  if (lower.includes("phone")) {
    return { field: "phone", message: "เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว" };
  }
  if (lower.includes("full name")) {
    return { field: "firstName", message: "ชื่อ-นามสกุลนี้ถูกลงทะเบียนแล้ว" };
  }
  return { message: "ข้อมูลบางส่วนถูกใช้งานแล้ว" };
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const router = useRouter();
  const registerMutation = useRegister();
  const loginMutation = useLogin();
  const isSubmitting = registerMutation.isPending || loginMutation.isPending;

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    try {
      await registerMutation.mutateAsync(values);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          const mapped = mapConflictError(error.message);
          if (mapped.field) {
            setError(mapped.field, { message: mapped.message });
            setFocus(mapped.field);
          }
          toast.error(mapped.message);
          return;
        }
        if (error.status === 429) {
          toast.error("ทำรายการบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่");
          return;
        }
        toast.error(error.message);
        return;
      }

      toast.error("ลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      return;
    }

    // Backend confirms the email immediately on registration; sign in to establish the session cookie.
    try {
      await loginMutation.mutateAsync({
        username: values.username,
        password: values.password,
      });
      toast.success("ลงทะเบียนสำเร็จ");
      router.push("/");
      router.refresh();
    } catch {
      toast.success("ลงทะเบียนสำเร็จ กรุณาเข้าสู่ระบบ");
      onSwitchToLogin?.();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <FormSection title="บัญชี">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="opencomm@cu.com"
          error={errors.email}
          {...register("email")}
        />
        <TextField
          label="Username"
          autoComplete="username"
          placeholder="OpenComm67"
          error={errors.username}
          {...register("username")}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="อย่างน้อย 8 ตัวอักษร"
          error={errors.password}
          {...register("password")}
        />
      </FormSection>

      <FormSection title="ข้อมูลส่วนตัว">
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <SelectField
              name="title"
              label="Title"
              placeholder="เลือกคำนำหน้า"
              options={TITLE_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.title}
            />
          )}
        />
        <TextField
          label="First Name"
          autoComplete="given-name"
          placeholder="ชื่อจริง"
          error={errors.firstName}
          {...register("firstName")}
        />
        <TextField
          label="Last Name"
          autoComplete="family-name"
          placeholder="นามสกุล"
          error={errors.lastName}
          {...register("lastName")}
        />
        <TextField
          label="Nickname"
          placeholder="ชื่อเล่น"
          error={errors.nickname}
          {...register("nickname")}
        />
      </FormSection>

      <FormSection title="การศึกษา">
        <Controller
          control={control}
          name="educationLevel"
          render={({ field }) => (
            <SelectField
              name="educationLevel"
              label="Education-Level"
              placeholder="เลือกระดับการศึกษา"
              options={EDUCATION_LEVEL_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.educationLevel}
            />
          )}
        />
        <Controller
          control={control}
          name="school"
          render={({ field }) => (
            <SchoolField
              name="school"
              label="School"
              placeholder="พิมพ์ค้นหาชื่อโรงเรียน"
              value={field.value}
              onChange={field.onChange}
              error={errors.school}
            />
          )}
        />
        <Controller
          control={control}
          name="region"
          render={({ field }) => (
            <SelectField
              name="region"
              label="Region"
              placeholder="เลือกภูมิภาค"
              options={REGION_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.region}
            />
          )}
        />
      </FormSection>

      <FormSection title="ช่องทางการติดต่อ">
        <TextField
          label="Phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0671234589"
          error={errors.phone}
          {...register("phone")}
        />
        <TextField
          label="EmergencyTel"
          type="tel"
          inputMode="tel"
          placeholder="0871234589"
          error={errors.emergencyTel}
          {...register("emergencyTel")}
        />
      </FormSection>

      <Button type="submit" disabled={isSubmitting} className={pixelButtonClass}>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
        <span className="mx-3">{isSubmitting ? "กำลังลงทะเบียน..." : "ลงทะเบียน"}</span>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
      </Button>
    </form>
  );
}
