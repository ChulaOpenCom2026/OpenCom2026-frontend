"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { clearPendingEmail } from "../pending-email";
import { AuthHeader } from "./auth-header";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

const triggerClass =
  "h-[44px] w-[160px] max-w-[50%] flex-none cursor-pointer rounded-none border-0 bg-deep-midnight px-6 py-3 font-sans text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-white/70 shadow-none transition-[background-color,color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white active:scale-[0.98] focus-visible:border-transparent! focus-visible:ring-0! focus-visible:outline-none! focus-visible:inset-ring-2 focus-visible:inset-ring-lotus-pink data-active:bg-twilight-indigo data-active:text-lotus-pink data-active:hover:text-lotus-pink data-active:shadow-none dark:data-active:bg-twilight-indigo dark:data-active:text-lotus-pink motion-reduce:transition-none after:hidden";

type AuthTab = "register" | "login";

export function AuthTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmedParam = searchParams.get("confirmed");
  const errorParam = searchParams.get("error");
  const tabParam = searchParams.get("tab");

  const initialTab: AuthTab =
    tabParam === "login" || confirmedParam === "true" ? "login" : "register";
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const handledConfirmRef = useRef(false);

  useEffect(() => {
    if (handledConfirmRef.current || !confirmedParam) return;
    handledConfirmRef.current = true;

    if (confirmedParam === "true") {
      clearPendingEmail();
      toast.success("ยืนยันอีเมลสำเร็จ กรุณาเข้าสู่ระบบ");
      router.replace("/auth?tab=login");
      return;
    }

    if (confirmedParam === "false") {
      toast.error(errorParam || "ไม่สามารถยืนยันอีเมลได้ กรุณาลองใหม่อีกครั้ง");
      router.replace("/auth");
    }
  }, [confirmedParam, errorParam, router]);

  return (
    <div className="flex flex-1 flex-col">
      <AuthHeader title={activeTab === "register" ? "ลงทะเบียนเข้างาน" : "เข้าสู่ระบบ"} />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "register" || value === "login") {
            setActiveTab(value);
          }
        }}
        className="relative flex flex-1 flex-col gap-0 overflow-hidden bg-twilight-indigo"
      >
        <Image
          src="/images/auth/form-bg.png"
          alt=""
          fill
          priority
          unoptimized
          className="pointer-events-none object-cover object-center select-none"
        />

        <TabsList className="relative z-10 h-auto w-full justify-start gap-px rounded-none bg-transparent p-0 group-data-horizontal/tabs:h-auto">
          <TabsTrigger value="register" className={triggerClass}>
            register.ts
          </TabsTrigger>
          <TabsTrigger value="login" className={triggerClass}>
            login.ts
          </TabsTrigger>
        </TabsList>

        <div className="relative z-10 flex-1 px-6 py-6">
          <TabsContent value="register">
            <div
              key="register-panel"
              className="animate-[auth-panel-enter_280ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
            >
              <RegisterForm />
            </div>
          </TabsContent>
          <TabsContent value="login">
            <div
              key="login-panel"
              className="animate-[auth-panel-enter_280ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
            >
              <LoginForm />
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
