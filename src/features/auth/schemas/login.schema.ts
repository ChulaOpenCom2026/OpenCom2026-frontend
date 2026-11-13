import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "อย่างน้อย 8 ตัวอักษร"),
});

export type LoginValues = z.infer<typeof loginSchema>;
