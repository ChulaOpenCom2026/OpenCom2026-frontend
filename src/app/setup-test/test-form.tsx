"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  name: z.string().trim().min(2, "กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร"),
});

type FormValues = z.infer<typeof formSchema>;

export default function TestForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  function onSubmit(data: FormValues) {
    toast.success(`ตรวจข้อมูลผ่าน: ${data.name}`);
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-lg border p-4"
    >
      <h2 className="text-lg font-semibold">ทดสอบฟอร์ม</h2>

      <div className="space-y-2">
        <label htmlFor="test-name" className="text-sm font-medium">
          ชื่อสำหรับทดสอบ
        </label>

        <Input
          id="test-name"
          placeholder="ลองกรอก Karn"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "test-name-error" : undefined}
          {...register("name")}
        />

        {errors.name && (
          <p
            id="test-name-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        ตรวจข้อมูล
      </Button>
    </form>
  );
}