import { z } from "zod";
import { EDUCATION_LEVEL_VALUES, REGION_VALUES, TITLE_VALUES } from "./options";

const phone = z.string().trim().regex(/^0\d{9}$/, "เบอร์โทรต้องมี 10 หลัก ขึ้นต้นด้วย 0");

export const registerSchema = z.object({
  // account
  email: z.string().trim().pipe(z.email("รูปแบบอีเมลไม่ถูกต้อง")),
  username: z
    .string()
    .trim()
    .min(4, "อย่างน้อย 4 ตัวอักษร")
    .max(20, "ไม่เกิน 20 ตัวอักษร")
    .regex(/^[A-Za-z0-9._]+$/, "ใช้ได้เฉพาะ A-Z, 0-9, . และ _"),
  password: z.string().min(8, "อย่างน้อย 8 ตัวอักษร").max(72, "ไม่เกิน 72 ตัวอักษร"),
  // personal info
  title: z.enum(TITLE_VALUES, "กรุณาเลือกคำนำหน้า"),
  firstName: z.string().trim().min(1, "กรุณากรอกชื่อ"),
  lastName: z.string().trim().min(1, "กรุณากรอกนามสกุล"),
  nickname: z.string().trim().min(1, "กรุณากรอกชื่อเล่น"),
  // education
  educationLevel: z.enum(EDUCATION_LEVEL_VALUES, "กรุณาเลือกระดับการศึกษา"),
  school: z
    .string({ error: "กรุณาเลือกโรงเรียน" })
    .trim()
    .min(1, "กรุณาเลือกโรงเรียน"),
  region: z.enum(REGION_VALUES, "กรุณาเลือกภูมิภาค"),
  // contact
  phone,
  emergencyTel: phone,
});

export type RegisterValues = z.infer<typeof registerSchema>;
