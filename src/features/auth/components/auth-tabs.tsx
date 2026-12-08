"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { clearPendingEmail } from "../pending-email";
import { AuthHeader, type AuthTransitionDirection } from "./auth-header";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

const triggerClass =
  "relative z-10 h-full w-full flex-none cursor-pointer rounded-none border-0 bg-transparent px-6 py-3 font-sans text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-white/70 shadow-none transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white active:scale-[0.97] focus-visible:border-transparent! focus-visible:ring-0! focus-visible:outline-none! focus-visible:inset-ring-2 focus-visible:inset-ring-lotus-pink data-active:bg-transparent data-active:text-lotus-pink data-active:hover:text-lotus-pink data-active:shadow-none dark:data-active:bg-transparent dark:data-active:text-lotus-pink motion-reduce:transition-none after:hidden";

const panelAnimationByDirection: Record<AuthTransitionDirection, string> = {
  initial: "animate-[auth-panel-enter_420ms_cubic-bezier(0.22,1,0.36,1)_both]",
  right: "animate-[auth-panel-from-right_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
  left: "animate-[auth-panel-from-left_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
};

const AUTH_BUBBLES = [
  { left: "12%", top: "38%", size: 8, duration: "9.2s", delay: "-1.6s" },
  { left: "86%", top: "32%", size: 11, duration: "10.8s", delay: "-4.8s" },
  { left: "22%", top: "74%", size: 10, duration: "11.4s", delay: "-3.1s" },
  { left: "78%", top: "68%", size: 7, duration: "8.6s", delay: "-6.2s" },
  { left: "50%", top: "86%", size: 9, duration: "9.8s", delay: "-2.3s" },
] as const;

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
  const [direction, setDirection] = useState<AuthTransitionDirection>("initial");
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

  function handleTabChange(value: unknown) {
    if (value !== "register" && value !== "login") return;
    if (value === activeTab) return;
    setDirection(value === "login" ? "right" : "left");
    setActiveTab(value);
  }

  return (
    <div className="flex flex-1 flex-col">
      <AuthHeader
        title={activeTab === "register" ? "ลงทะเบียนเข้างาน" : "เข้าสู่ระบบ"}
        direction={direction}
      />

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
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

        {/* Soft ambient underwater shimmer & rising bubbles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 z-[1] h-56 w-80 -translate-x-1/2 animate-[auth-sunbeam-drift_7s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(165,200,248,0.28)_0%,rgba(165,200,248,0)_72%)] select-none motion-reduce:animate-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
        >
          {AUTH_BUBBLES.map((bubble, idx) => (
            <span
              key={idx}
              style={{
                left: bubble.left,
                top: bubble.top,
                width: bubble.size,
                height: bubble.size,
                animationDuration: bubble.duration,
                animationDelay: bubble.delay,
              }}
              className="absolute animate-[auth-bubble-rise_9.5s_ease-in-out_infinite] rounded-full border border-white/25 bg-white/8 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)] will-change-transform motion-reduce:hidden"
            />
          ))}
        </div>

        <TabsList className="relative z-10 grid h-[44px] w-[min(321px,100%)] grid-cols-2 gap-px rounded-none bg-transparent p-0 group-data-horizontal/tabs:h-[44px]">
          {/* Base inactive tab surfaces preserving the 1px seam */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-2 gap-px"
          >
            <div className="bg-deep-midnight" />
            <div className="bg-deep-midnight" />
          </div>

          {/* Smooth sliding active tab highlight */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 bottom-0 left-0 w-[calc(50%-0.5px)] bg-twilight-indigo transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none",
              activeTab === "login" ? "translate-x-[calc(100%+1px)]" : "translate-x-0",
            )}
          >
            <span className="absolute inset-x-0 top-0 h-[2px] bg-lotus-pink/90 shadow-[0_1px_10px_rgba(253,143,171,0.45)]" />
          </div>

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
              className={cn(
                "will-change-transform motion-reduce:animate-none",
                panelAnimationByDirection[direction],
              )}
            >
              <RegisterForm />
            </div>
          </TabsContent>
          <TabsContent value="login">
            <div
              key="login-panel"
              className={cn(
                "will-change-transform motion-reduce:animate-none",
                panelAnimationByDirection[direction],
              )}
            >
              <LoginForm />
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
