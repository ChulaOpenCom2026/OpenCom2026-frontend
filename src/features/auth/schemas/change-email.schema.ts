import { z } from "zod";

export const changeEmailSchema = z.object({
  email: z.email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "อย่างน้อย 8 ตัวอักษร"),
});

export type ChangeEmailValues = z.infer<typeof changeEmailSchema>;
