"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  GRADE_OPTIONS,
  PREFIX_OPTIONS,
  REGION_OPTIONS,
} from "../schemas/options";
import { registerSchema, type RegisterValues } from "../schemas/register.schema";
import { FormSection } from "./field-shell";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

export function RegisterForm() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterValues) {
    // TODO: send OTP / call the register API once the backend is ready
    console.log("register (mock):", { email: values.email });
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
          label="username"
          autoComplete="username"
          placeholder="OpenComm67"
          error={errors.username}
          {...register("username")}
        />
        <TextField
          label="password"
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
          name="prefix"
          render={({ field }) => (
            <SelectField
              name="prefix"
              label="prefix"
              placeholder="เลือกคำนำหน้า"
              options={PREFIX_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.prefix}
            />
          )}
        />
        <TextField
          label="firstName"
          autoComplete="given-name"
          placeholder="ชื่อจริง"
          error={errors.firstName}
          {...register("firstName")}
        />
        <TextField
          label="lastName"
          autoComplete="family-name"
          placeholder="นามสกุล"
          error={errors.lastName}
          {...register("lastName")}
        />
        <TextField
          label="nickname"
          placeholder="ชื่อเล่น"
          error={errors.nickname}
          {...register("nickname")}
        />
      </FormSection>

      <FormSection title="การศึกษา">
        <Controller
          control={control}
          name="grade"
          render={({ field }) => (
            <SelectField
              name="grade"
              label="grade"
              placeholder="เลือกระดับชั้น"
              options={GRADE_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.grade}
            />
          )}
        />
        <TextField
          label="school"
          placeholder="ชื่อโรงเรียน"
          error={errors.school}
          {...register("school")}
        />
        <Controller
          control={control}
          name="region"
          render={({ field }) => (
            <SelectField
              name="region"
              label="region"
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
          label="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0671234589"
          error={errors.phone}
          {...register("phone")}
        />
        <TextField
          label="emergencyTel"
          type="tel"
          inputMode="tel"
          placeholder="0871234589"
          error={errors.emergencyTel}
          {...register("emergencyTel")}
        />
      </FormSection>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full bg-lotus-pink text-base font-bold text-deep-ocean hover:bg-lotus-pink/90"
      >
        ถัดไป
      </Button>
    </form>
  );
}
