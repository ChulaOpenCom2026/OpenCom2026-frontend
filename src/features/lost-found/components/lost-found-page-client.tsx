"use client";

import Image from "next/image";
import { SponsorFooter } from "@/components/layout/footer";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ContactSection } from "@/features/contact/components/contact-section";
import { TopBar } from "@/features/landing/components/top-bar";
import { cn } from "@/lib/utils";
import { LostFoundSection } from "./lost-found-section";

export function LostFoundPageClient() {
  const { data: user } = useCurrentUser();
  const isLoggedIn = Boolean(user);

  return (
    <main
      className={cn(
        "relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean text-white",
        isLoggedIn && "max-lg:-mb-28",
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <Image
          src="/images/landing/background.png"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-top"
        />
      </div>

      <div
        className={cn(
          "relative z-20 flex w-full flex-col items-center gap-6",
          isLoggedIn ? "pb-[152px] lg:pb-0" : "pb-0",
        )}
      >
        <TopBar
          user={user}
          time={isLoggedIn ? "Back" : "Guest"}
          backHref={isLoggedIn ? "/" : "/?view=home"}
          sticky
        />

        <LostFoundSection contactSectionId="contact-section" />

        <ContactSection id="contact-section" />
        <SponsorFooter />
      </div>
    </main>
  );
}
