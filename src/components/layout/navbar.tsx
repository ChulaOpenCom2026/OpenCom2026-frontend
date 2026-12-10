"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

export type NavPage = "Home" | "Q&A" | "Workshop" | "Map" | "Ticket";

interface NavItem {
  page: NavPage;
  label: string;
  href: string;
  activeIcon: string;
  inactiveIcon: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    page: "Home",
    label: "Home",
    href: "/",
    activeIcon: "/images/navbar/house-active.svg",
    inactiveIcon: "/images/navbar/house-inactive.svg",
  },
  {
    page: "Q&A",
    label: "Q&A",
    href: "/qa",
    activeIcon: "/images/navbar/qa-active.svg",
    inactiveIcon: "/images/navbar/qa-inactive.svg",
  },
  {
    page: "Workshop",
    label: "Workshop",
    href: "/workshops",
    activeIcon: "/images/navbar/workshop-active.svg",
    inactiveIcon: "/images/navbar/workshop-inactive.svg",
  },
  {
    page: "Map",
    label: "Map",
    href: "/event-map",
    activeIcon: "/images/navbar/map-active.svg",
    inactiveIcon: "/images/navbar/map-inactive.svg",
  },
  {
    page: "Ticket",
    label: "My Ticket",
    href: "/my-ticket",
    activeIcon: "/images/navbar/ticket-active.svg",
    inactiveIcon: "/images/navbar/ticket-inactive.svg",
  },
] as const;

const HIDDEN_ROUTE_PREFIXES = ["/auth", "/admin"] as const;

function resolvePageFromPathname(pathname: string): NavPage | null {
  if (pathname === "/") {
    return "Home";
  }

  for (const item of NAV_ITEMS) {
    if (item.href !== "/" && (pathname === item.href || pathname.startsWith(`${item.href}/`))) {
      return item.page;
    }
  }

  return null;
}

export interface NavigationBarProps {
  /** Explicitly control the active tab; defaults to matching the current route pathname. */
  page?: NavPage;
  /** Optional handler for controlled usage (renders buttons instead of links when provided). */
  onPageChange?: (page: NavPage) => void;
  className?: string;
}

interface NavigationBarViewProps {
  activePage: NavPage | null;
  onPageChange?: (page: NavPage) => void;
  className?: string;
}

function NavigationBarView({ activePage, onPageChange, className }: NavigationBarViewProps) {
  const [propellerPulse, setPropellerPulse] = useState(0);

  function triggerPropellerPulse(targetPage: NavPage) {
    if (targetPage !== activePage) {
      setPropellerPulse((count) => count + 1);
    }
  }

  return (
    <nav
      aria-label="Primary navigation"
      className={cn("relative h-[80px] w-[386px] shrink-0 select-none", className)}
    >
      {/* Submarine curved left nose accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[80px] w-[96px]"
      >
        <Image
          src="/images/navbar/nose-ellipse.svg"
          alt=""
          width={96}
          height={80}
          unoptimized
          className="block shrink-0"
        />
      </div>

      {/* Main submarine pill hull */}
      <div className="relative z-10 ml-[16px] flex h-[80px] w-[354px] items-center justify-between overflow-clip rounded-full bg-gradient-to-r from-deep-ocean to-deep-midnight px-6 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.page;
          const tabClassName = cn(
            "relative inline-flex shrink-0 cursor-pointer items-center rounded-full before:absolute before:-inset-[3px] before:content-[''] border-2 border-solid p-2 transition-[background-color,border-color,transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none",
            isActive
              ? "border-lotus-pink bg-blush-dawn"
              : "border-dreamy-sky bg-twilight-indigo hover:brightness-110"
          );

          const tabContent = (
            <>
              <span className="relative flex size-6 shrink-0 items-center justify-center">
                <Image
                  src={item.inactiveIcon}
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className={cn(
                    "block shrink-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isActive ? "scale-90 opacity-0" : "scale-100 opacity-100"
                  )}
                />
                <Image
                  src={item.activeIcon}
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className={cn(
                    "absolute inset-0 block shrink-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isActive ? "scale-100 opacity-100" : "scale-90 opacity-0"
                  )}
                />
              </span>
              <span
                aria-hidden={!isActive}
                className={cn(
                  "grid transition-[grid-template-columns,margin-left,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  isActive
                    ? "ml-2 grid-cols-[1fr] opacity-100"
                    : "ml-0 grid-cols-[0fr] opacity-0"
                )}
              >
                <span className="overflow-hidden">
                  <span className="block font-sans text-xs leading-[1.6] font-bold whitespace-nowrap text-deep-ocean">
                    {item.label}
                  </span>
                </span>
              </span>
            </>
          );

          if (onPageChange) {
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  triggerPropellerPulse(item.page);
                  onPageChange(item.page);
                }}
                aria-label={isActive ? undefined : item.label}
                aria-current={isActive ? "page" : undefined}
                className={tabClassName}
              >
                {tabContent}
              </button>
            );
          }

          return (
            <Link
              key={item.page}
              href={item.href}
              onClick={() => triggerPropellerPulse(item.page)}
              aria-label={isActive ? undefined : item.label}
              aria-current={isActive ? "page" : undefined}
              className={tabClassName}
            >
              {tabContent}
            </Link>
          );
        })}
      </div>

      {/* Submarine propeller shaft & blades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[38px] left-[370px] h-[4px] w-[12px] bg-morning-blue"
      />
      <div
        key={propellerPulse}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[16px] left-[378px] h-[48px] w-[8px] origin-center",
          propellerPulse > 0 &&
            "animate-[navbar-propeller-spin_450ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
        )}
      >
        <Image
          src="/images/navbar/propeller-blade.svg"
          alt=""
          width={8}
          height={24}
          unoptimized
          className="block shrink-0"
        />
        <Image
          src="/images/navbar/propeller-blade.svg"
          alt=""
          width={8}
          height={24}
          unoptimized
          className="block shrink-0"
        />
      </div>
    </nav>
  );
}

function RouteAwareNavigationBar({
  onPageChange,
  className,
}: Omit<NavigationBarProps, "page">) {
  const pathname = usePathname();
  const activePage = resolvePageFromPathname(pathname);

  return (
    <NavigationBarView
      activePage={activePage}
      onPageChange={onPageChange}
      className={className}
    />
  );
}

export function NavigationBar({ page, onPageChange, className }: NavigationBarProps) {
  if (page !== undefined) {
    return (
      <NavigationBarView
        activePage={page}
        onPageChange={onPageChange}
        className={className}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <NavigationBarView
          activePage={null}
          onPageChange={onPageChange}
          className={className}
        />
      }
    >
      <RouteAwareNavigationBar onPageChange={onPageChange} className={className} />
    </Suspense>
  );
}

function FloatingNavbarContent() {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();

  if (
    !user ||
    pathname.startsWith("/lost-found/") ||
    HIDDEN_ROUTE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    return null;
  }

  const activePage = resolvePageFromPathname(pathname);

  return (
    <>
      {/* Reserve the space the fixed bar covers (80px bar + 24px offset) so page content can scroll clear of it */}
      <div aria-hidden="true" className="h-28 shrink-0" />
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-2">
        {/* The bar is 386px wide; scale steps keep it inside 400 / 374 / 349px and narrower viewports */}
        <div className="animate-[navbar-float-in_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
          <NavigationBarView
            activePage={activePage}
            className="pointer-events-auto origin-bottom max-[400px]:scale-[0.94] max-[374px]:scale-[0.9] max-[349px]:scale-[0.8]"
          />
        </div>
      </div>
    </>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={null}>
      <FloatingNavbarContent />
    </Suspense>
  );
}
