import type { ApiError } from "@/lib/api/client";

/** Thai message for an API error. `field` tells the form which input to highlight. */
export function describeAuthError(error: ApiError): {
  message: string;
  field?: "email" | "username";
} {
  const text = error.message.toLowerCase();

  switch (error.code) {
    case "CONFLICT":
      if (text.includes("username")) return { message: "ชื่อผู้ใช้นี้ถูกใช้แล้ว", field: "username" };
      if (text.includes("email")) return { message: "อีเมลนี้ลงทะเบียนแล้ว", field: "email" };
      return { message: "ข้อมูลซ้ำกับที่มีอยู่แล้ว" };
    case "UNAUTHENTICATED":
      if (text.includes("not confirmed")) {
        return { message: "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ (ตรวจสอบกล่องจดหมายของคุณ)" };
      }
      return { message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
    case "VALIDATION_ERROR":
      return { message: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง" };
    case "TOO_MANY_REQUESTS":
      return { message: "ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่" };
    case "NETWORK_ERROR":
      return { message: "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง" };
    default:
      return { message: "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" };
  }
}
