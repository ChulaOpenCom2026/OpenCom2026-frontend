"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  EDUCATION_LEVEL_OPTIONS,
  REGION_OPTIONS,
  TITLE_OPTIONS,
} from "../schemas/options";
import { registerSchema, type RegisterValues } from "../schemas/register.schema";
import { FormSection, pixelButtonClass } from "./field-shell";
import { SchoolField } from "./school-field";
import { setPendingEmail, startResendCooldown } from "../pending-email";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  function onSubmit(values: RegisterValues) {
    // TODO: connect to the register API (not connected yet)
    console.log("register", values);
    // The confirmation mail was just sent, so the resend cooldown starts now.
    setPendingEmail(values.email);
    startResendCooldown();
    router.push("/auth/verify-email");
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

      <Button
        type="submit"
        className={pixelButtonClass}
      >
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
        <span className="mx-3">ลงทะเบียน</span>
        <Star className="size-[18px]" strokeWidth={2} aria-hidden />
      </Button>
    </form>
  );
}
