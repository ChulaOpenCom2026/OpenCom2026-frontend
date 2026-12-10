"use client";

import type { ReactNode } from "react";
import { SponsorFooter } from "@/components/layout/footer";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { cn } from "@/lib/utils";
import styles from "./event-map.module.css";

export function EventMapFrame({ backHref, children }: { backHref: string; children: ReactNode }) {
  const { data: user } = useCurrentUser();

  return (
    <div className={cn(styles.page, user && "-mb-28")}>
      <TopBar user={user} time={user ? "Back" : "Guest"} backHref={backHref} />
      {children}
      <SponsorFooter className="mt-8" reserveNavbarSpace={Boolean(user)} />
    </div>
  );
}
