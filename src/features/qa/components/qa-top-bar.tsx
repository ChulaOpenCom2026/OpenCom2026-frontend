"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";

const DEFAULT_AVATAR_INITIAL = "ฟ";

function getUserInitial(nickname?: string | null, firstName?: string | null): string {
  const source = (nickname?.trim() || firstName?.trim() || "").trim();
  if (!source) {
    return DEFAULT_AVATAR_INITIAL;
  }
  return Array.from(source)[0] ?? DEFAULT_AVATAR_INITIAL;
}

export function QaTopBar() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const avatarInitial = getUserInitial(user?.nickname, user?.first_name);

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <header className="relative z-20 flex h-12 w-full items-center justify-between px-6">
      <button
        type="button"
        onClick={handleBack}
        aria-label="ย้อนกลับ"
        className={
          "flex size-10 shrink-0 cursor-pointer items-center justify-center bg-azure-blue " +
          "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] " +
          "transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] " +
          "hover:-translate-y-0.5 hover:brightness-[1.04] " +
          "active:translate-y-[3px] active:brightness-95 active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-1px_0_0_0_var(--color-twilight-indigo),inset_0_-1px_0_0_var(--color-twilight-indigo)] " +
          "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-white " +
          "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0"
        }
      >
        <Image
          src="/images/qa/arrow-left.svg"
          alt=""
          width={16}
          height={16}
          unoptimized
          loading="eager"
          className="block size-4 shrink-0"
        />
      </button>

      <div
        aria-label={user?.nickname ? `โปรไฟล์ของ ${user.nickname}` : "โปรไฟล์ผู้ใช้"}
        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-twilight-indigo bg-dreamy-sky p-2"
      >
        <span className="font-sans text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-deep-ocean select-none">
          {avatarInitial}
        </span>
      </div>
    </header>
  );
}
