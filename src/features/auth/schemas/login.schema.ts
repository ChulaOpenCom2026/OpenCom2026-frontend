import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "กรุณากรอก Username"),
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export type LoginValues = z.infer<typeof loginSchema>;
