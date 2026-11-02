"use client";

import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import TestForm from "./test-form";

export default function SetupTestPage() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["setup-test"],
    queryFn: async () => {
      return { message: "React Query พร้อมใช้งาน" };
    },
  });

  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <h1 className="text-2xl font-bold">
        ทดสอบ Frontend Setup
      </h1>

      {isPending && <p>กำลังโหลด...</p>}
      {isError && <p>โหลดข้อมูลไม่สำเร็จ</p>}
      {data && <p>{data.message}</p>}

      <Button
        onClick={() => toast.success("Sonner พร้อมใช้งาน")}
      >
        ทดสอบแจ้งเตือน
      </Button>
      <TestForm />
    </main>
  );
}