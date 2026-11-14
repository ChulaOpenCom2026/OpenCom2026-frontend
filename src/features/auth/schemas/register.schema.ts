import { z } from "zod";
import { GRADE_OPTIONS, PREFIX_OPTIONS, REGION_OPTIONS } from "./options";

const phone = z.string().regex(/^0\d{9}$/, "เบอร์โทรต้องมี 10 หลัก ขึ้นต้นด้วย 0");

// NOTE: fields may change once the backend schema is final.
export const registerSchema = z.object({
  // account
  email: z.email("รูปแบบอีเมลไม่ถูกต้อง"),
  username: z
    .string()
    .min(4, "อย่างน้อย 4 ตัวอักษร")
    .max(20, "ไม่เกิน 20 ตัวอักษร")
    .regex(/^[A-Za-z0-9_]+$/, "ใช้ได้เฉพาะ A-Z, 0-9 และ _"),
  password: z.string().min(8, "อย่างน้อย 8 ตัวอักษร"),
  // personal info
  prefix: z.enum(PREFIX_OPTIONS, "กรุณาเลือกคำนำหน้า"),
  firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
  nickname: z.string().trim().min(1, "กรุณากรอกชื่อเล่น"),
  // education
  grade: z.enum(GRADE_OPTIONS, "กรุณาเลือกระดับชั้น"),
  school: z.string().trim().min(1, "กรุณากรอกชื่อโรงเรียน"),
  region: z.enum(REGION_OPTIONS, "กรุณาเลือกภูมิภาค"),
  // contact
  phone,
  emergencyTel: phone,
});

export type RegisterValues = z.infer<typeof registerSchema>;
