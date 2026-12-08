"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useRegister } from "../hooks/use-auth";
import { setPendingEmail, startResendCooldown } from "../pending-email";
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

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();
  const isSubmitting = registerMutation.isPending;

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  function clearField(field: keyof RegisterValues) {
    setValue(field, "" as never, { shouldValidate: true, shouldDirty: true });
  }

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

    setPendingEmail(values.email.trim().toLowerCase());
    startResendCooldown();
    router.push("/auth/verify-email");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-10 pb-6">
      <div className="flex flex-col gap-8">
        <FormSection title="บัญชี" delayMs={0}>
          <TextField
            number="01"
            label="email:"
            typeAnnotation="string ="
            type="email"
            autoComplete="email"
            placeholder="opencomm@cu.com"
            error={errors.email}
            onClear={() => clearField("email")}
            {...register("email")}
          />
          <TextField
            number="02"
            label="username:"
            typeAnnotation="string ="
            autoComplete="username"
            placeholder="OpenComm67"
            helper="// ภาษาอังกฤษและตัวเลข 4-20 ตัว"
            error={errors.username}
            onClear={() => clearField("username")}
            {...register("username")}
          />
          <TextField
            number="03"
            label="password:"
            typeAnnotation="string ="
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            helper="// อย่างน้อย 8 ตัวอักษร"
            error={errors.password}
            {...register("password")}
          />
        </FormSection>

        <FormSection title="ข้อมูลส่วนตัว" subtitle="(กรอกเป็นภาษาไทย)" delayMs={70}>
          <Controller
            control={control}
            name="title"
            render={({ field }) => (
              <SelectField
                number="04"
                name="title"
                label="prefix:"
                typeAnnotation="PrefixType ="
                placeholder="เลือกคำนำหน้า"
                options={TITLE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                error={errors.title}
              />
            )}
          />
          <TextField
            number="05"
            label="firstName:"
            typeAnnotation="string ="
            autoComplete="given-name"
            placeholder="สมชาย"
            error={errors.firstName}
            onClear={() => clearField("firstName")}
            {...register("firstName")}
          />
          <TextField
            number="06"
            label="lastName:"
            typeAnnotation="string ="
            autoComplete="family-name"
            placeholder="ใจดี"
            error={errors.lastName}
            onClear={() => clearField("lastName")}
            {...register("lastName")}
          />
          <TextField
            number="07"
            label="nickname:"
            typeAnnotation="string ="
            placeholder="โอเพนคอม"
            error={errors.nickname}
            onClear={() => clearField("nickname")}
            {...register("nickname")}
          />
        </FormSection>

        <FormSection title="การศึกษา" delayMs={140}>
          <Controller
            control={control}
            name="educationLevel"
            render={({ field }) => (
              <SelectField
                number="08"
                name="educationLevel"
                label="grade:"
                typeAnnotation="GradeType ="
                placeholder="เลือกระดับชั้น"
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
                number="09"
                name="school"
                label="school:"
                typeAnnotation="string ="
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
                number="10"
                name="region"
                label="region:"
                typeAnnotation="RegionType ="
                placeholder="เลือกภูมิภาค"
                options={REGION_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                error={errors.region}
              />
            )}
          />
        </FormSection>

        <FormSection title="ช่องทางการติดต่อ" delayMs={210}>
          <TextField
            number="11"
            label="phone:"
            typeAnnotation="TelString ="
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0671234589"
            error={errors.phone}
            onClear={() => clearField("phone")}
            {...register("phone")}
          />
          <TextField
            number="12"
            label="emergencyTel:"
            typeAnnotation="TelString ="
            type="tel"
            inputMode="tel"
            placeholder="0671234589"
            helper="// เบอร์ฉุกเฉินที่สามารถติดต่อได้"
            error={errors.emergencyTel}
            onClear={() => clearField("emergencyTel")}
            {...register("emergencyTel")}
          />
        </FormSection>
      </div>

      <div
        className="animate-[auth-section-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
        style={{ animationDelay: "260ms" }}
      >
        <Button type="submit" disabled={isSubmitting} className={pixelButtonClass}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
              <span>กำลังส่งอีเมลยืนยัน...</span>
            </span>
          ) : (
            "ส่งอีเมลยืนยัน"
          )}
        </Button>
      </div>
    </form>
  );
}
