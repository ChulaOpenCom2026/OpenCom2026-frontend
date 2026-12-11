"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";
import { UserAvatarMenu } from "./user-avatar-menu";

export type NavPage = "Home" | "Q&A" | "Workshop" | "Map" | "Ticket" | "Admin";
export type NavVariant = "mobile" | "desktop" | "responsive";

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

const ADMIN_NAV_ITEM: NavItem = {
  page: "Admin",
  label: "Admin",
  href: "/admin",
  activeIcon: "/images/navbar/admin-active.svg",
  inactiveIcon: "/images/navbar/admin-inactive.svg",
};

const ADMIN_NAV_ITEMS: readonly NavItem[] = [...NAV_ITEMS, ADMIN_NAV_ITEM];

const HIDDEN_ROUTE_PREFIXES = ["/auth"] as const;

function getNavItems(isAdmin: boolean): readonly NavItem[] {
  return isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS;
}

function isAdminRoute(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function resolvePageFromPathname(pathname: string, isAdmin = false): NavPage | null {
  if (pathname === "/") {
    return "Home";
  }

  for (const item of getNavItems(isAdmin)) {
    if (item.href !== "/" && (pathname === item.href || pathname.startsWith(`${item.href}/`))) {
      return item.page;
    }
  }

  return null;
}

export interface NavigationBarProps {
  /** Explicitly control the active tab; defaults to matching the current route pathname. */
  page?: NavPage;
  /** Show the 6th Admin tab; defaults to matching the signed-in user's role (or true when `page === "Admin"`). */
  isAdmin?: boolean;
  /** Choose between mobile bottom bar, desktop top bar, or automatic responsive switching (default: "responsive"). */
  variant?: NavVariant;
  /** Optional user profile for the desktop navbar avatar & account menu; defaults to the signed-in user. */
  user?: UserProfile | null;
  /** Optional handler for controlled usage (renders buttons instead of links when provided). */
  onPageChange?: (page: NavPage) => void;
  className?: string;
}

interface MobileNavigationBarViewProps {
  activePage: NavPage | null;
  isAdmin?: boolean;
  onPageChange?: (page: NavPage) => void;
  className?: string;
}

interface DesktopNavigationBarViewProps {
  activePage: NavPage | null;
  isAdmin?: boolean;
  user?: UserProfile | null;
  onPageChange?: (page: NavPage) => void;
  className?: string;
}

function NavIconCrossfade({
  activeIcon,
  inactiveIcon,
  isActive,
}: {
  activeIcon: string;
  inactiveIcon: string;
  isActive: boolean;
}) {
  return (
    <span className="relative flex size-6 shrink-0 items-center justify-center">
      <Image
        src={inactiveIcon}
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
        src={activeIcon}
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
  );
}

function MobileNavigationBarView({
  activePage,
  isAdmin = false,
  onPageChange,
  className,
}: MobileNavigationBarViewProps) {
  const [propellerPulse, setPropellerPulse] = useState(0);
  const items = getNavItems(isAdmin);
  const isWideAdminTabActive =
    isAdmin && (activePage === "Workshop" || activePage === "Ticket");
  const hullPaddingClassName =
    !isAdmin || activePage === null
      ? "px-6"
      : isWideAdminTabActive
        ? "px-2.5"
        : "px-[22px]";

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
      <div
        className={cn(
          "relative z-10 ml-[16px] flex h-[80px] w-[354px] items-center justify-between overflow-clip rounded-full bg-gradient-to-r from-deep-ocean to-deep-midnight py-4 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          hullPaddingClassName
        )}
      >
        {items.map((item) => {
          const isActive = activePage === item.page;
          const tabClassName = cn(
            "relative inline-flex shrink-0 cursor-pointer items-center rounded-full before:absolute before:content-[''] border-2 border-solid p-2 transition-[background-color,border-color,transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none",
            isAdmin ? "before:-inset-y-[3px] before:-inset-x-[1px]" : "before:-inset-[3px]",
            isActive
              ? "border-lotus-pink bg-blush-dawn"
              : "border-dreamy-sky bg-twilight-indigo hover:brightness-110"
          );

          const tabContent = (
            <>
              <NavIconCrossfade
                activeIcon={item.activeIcon}
                inactiveIcon={item.inactiveIcon}
                isActive={isActive}
              />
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

/**
 * Desktop Navigation Bar (Figma 777:7088 / 758:6638).
 * Wide submarine pill (1200x80) with OpenCom CU 2026 logo on the left,
 * labeled icon pill tabs in the center, and interactive user avatar on the right.
 */
function DesktopNavigationBarView({
  activePage,
  isAdmin = false,
  user,
  onPageChange,
  className,
}: DesktopNavigationBarViewProps) {
  const [propellerPulse, setPropellerPulse] = useState(0);
  const items = getNavItems(isAdmin);

  function triggerPropellerPulse(targetPage: NavPage) {
    if (targetPage !== activePage) {
      setPropellerPulse((count) => count + 1);
    }
  }

  const logoImage = (
    <Image
      src="/images/landing/opencom-logo.png"
      alt="OpenCom CU 2026"
      width={108}
      height={48}
      unoptimized
      className="block h-[48px] w-[108px] object-contain"
    />
  );

  return (
    <nav
      aria-label="Primary navigation"
      className={cn("relative h-[80px] w-full max-w-[1200px] shrink-0 select-none", className)}
    >
      {/* Submarine curved left nose accent (Figma 758:6639) */}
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

      {/* Main submarine pill hull (Figma 758:6640 — 1168x80 at full 1200px width) */}
      <div className="relative z-10 mx-[16px] flex h-[80px] items-center justify-between gap-4 rounded-full bg-gradient-to-r from-deep-ocean to-deep-midnight px-6 py-4 shadow-[0_10px_28px_rgba(10,20,54,0.28)]">
        {/* Left logo (Figma 758:6764) */}
        {onPageChange ? (
          <button
            type="button"
            onClick={() => {
              triggerPropellerPulse("Home");
              onPageChange("Home");
            }}
            aria-label="ไปหน้าหลัก OpenCom CU 2026"
            className="relative block h-[48px] w-[108px] shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none"
          >
            {logoImage}
          </button>
        ) : (
          <Link
            href="/"
            onClick={() => triggerPropellerPulse("Home")}
            aria-label="ไปหน้าหลัก OpenCom CU 2026"
            className="relative block h-[48px] w-[108px] shrink-0 transition-transform duration-200 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none"
          >
            {logoImage}
          </Link>
        )}

        {/* Center navigation tabs (Figma 758:6769) */}
        <div className="flex items-center gap-2.5 min-[1140px]:gap-4 min-[1220px]:gap-6">
          {items.map((item) => {
            const isActive = activePage === item.page;
            const tabClassName = cn(
              "inline-flex h-[46px] shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 border-solid px-3 py-2 min-[1220px]:px-4 transition-[background-color,border-color,color,transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none",
              isActive
                ? "border-lotus-pink bg-blush-dawn text-deep-ocean"
                : "border-dreamy-sky bg-twilight-indigo text-dreamy-sky hover:brightness-110"
            );

            const tabContent = (
              <>
                <NavIconCrossfade
                  activeIcon={item.activeIcon}
                  inactiveIcon={item.inactiveIcon}
                  isActive={isActive}
                />
                <span className="font-sans text-[14px] leading-[1.6] font-bold whitespace-nowrap min-[1140px]:text-[15px] min-[1220px]:text-[16px]">
                  {item.label}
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
                aria-current={isActive ? "page" : undefined}
                className={tabClassName}
              >
                {tabContent}
              </Link>
            );
          })}
        </div>

        {/* Right circular initial avatar + account menu (Figma 758:6766) */}
        <UserAvatarMenu user={user} />
      </div>

      {/* Submarine propeller shaft & blades (Figma 758:6774..6776) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[38px] right-[4px] h-[4px] w-[12px] bg-morning-blue"
      />
      <div
        key={propellerPulse}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[16px] right-0 h-[48px] w-[8px] origin-center",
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

function NavigationBarSwitcher({
  activePage,
  isAdmin = false,
  variant = "responsive",
  user,
  onPageChange,
  className,
}: {
  activePage: NavPage | null;
  isAdmin?: boolean;
  variant?: NavVariant;
  user?: UserProfile | null;
  onPageChange?: (page: NavPage) => void;
  className?: string;
}) {
  if (variant === "mobile") {
    return (
      <MobileNavigationBarView
        activePage={activePage}
        isAdmin={isAdmin}
        onPageChange={onPageChange}
        className={className}
      />
    );
  }

  if (variant === "desktop") {
    return (
      <DesktopNavigationBarView
        activePage={activePage}
        isAdmin={isAdmin}
        user={user}
        onPageChange={onPageChange}
        className={className}
      />
    );
  }

  return (
    <>
      <MobileNavigationBarView
        activePage={activePage}
        isAdmin={isAdmin}
        onPageChange={onPageChange}
        className={cn("lg:hidden", className)}
      />
      <DesktopNavigationBarView
        activePage={activePage}
        isAdmin={isAdmin}
        user={user}
        onPageChange={onPageChange}
        className={cn("hidden lg:block", className)}
      />
    </>
  );
}

function RouteAwareNavigationBar({
  isAdmin,
  variant = "responsive",
  user,
  onPageChange,
  className,
}: Omit<NavigationBarProps, "page">) {
  const pathname = usePathname();
  const { data: currentUser } = useCurrentUser();
  const resolvedUser = user === undefined ? currentUser : user;
  const showAdmin = isAdmin ?? resolvedUser?.role === "admin";
  const activePage = resolvePageFromPathname(pathname, showAdmin);

  return (
    <NavigationBarSwitcher
      activePage={activePage}
      isAdmin={showAdmin}
      variant={variant}
      user={resolvedUser}
      onPageChange={onPageChange}
      className={className}
    />
  );
}

export function NavigationBar({
  page,
  isAdmin,
  variant = "responsive",
  user,
  onPageChange,
  className,
}: NavigationBarProps) {
  if (page !== undefined) {
    return (
      <NavigationBarSwitcher
        activePage={page}
        isAdmin={isAdmin ?? page === "Admin"}
        variant={variant}
        user={user}
        onPageChange={onPageChange}
        className={className}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <NavigationBarSwitcher
          activePage={null}
          isAdmin={isAdmin ?? false}
          variant={variant}
          user={user}
          onPageChange={onPageChange}
          className={className}
        />
      }
    >
      <RouteAwareNavigationBar
        isAdmin={isAdmin}
        variant={variant}
        user={user}
        onPageChange={onPageChange}
        className={className}
      />
    </Suspense>
  );
}

export function MobileNavigationBar(props: Omit<NavigationBarProps, "variant">) {
  return <NavigationBar {...props} variant="mobile" />;
}

export function DesktopNavigationBar(props: Omit<NavigationBarProps, "variant">) {
  return <NavigationBar {...props} variant="desktop" />;
}

function FloatingNavbarContent() {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();
  const isAdmin = user?.role === "admin";

  if (
    !user ||
    HIDDEN_ROUTE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    ) ||
    (!isAdmin && isAdminRoute(pathname))
  ) {
    return null;
  }

  const activePage = resolvePageFromPathname(pathname, isAdmin);
  const hideMobileNavbar = pathname.startsWith("/lost-found/");

  return (
    <>
      {/* Desktop version: floating top submarine navbar (lg and up, Figma 777:7088) */}
      <div className="pointer-events-none fixed inset-x-0 top-6 z-50 hidden justify-center px-4 lg:flex xl:top-10 xl:px-6">
        <div className="w-full max-w-[1200px] animate-[navbar-desktop-float-in_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
          <DesktopNavigationBarView
            activePage={activePage}
            isAdmin={isAdmin}
            user={user}
            className="pointer-events-auto"
          />
        </div>
      </div>

      {/* Mobile version: reserve bottom space and float compact submarine navbar (< lg) */}
      {!hideMobileNavbar ? (
        <>
          <div aria-hidden="true" className="h-28 shrink-0 lg:hidden" />
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-2 lg:hidden">
            {/* The bar is 386px wide; scale steps keep it inside 400 / 374 / 349px and narrower viewports */}
            <div className="animate-[navbar-float-in_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
              <MobileNavigationBarView
                activePage={activePage}
                isAdmin={isAdmin}
                className="pointer-events-auto origin-bottom max-[400px]:scale-[0.94] max-[374px]:scale-[0.9] max-[349px]:scale-[0.8]"
              />
            </div>
          </div>
        </>
      ) : null}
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
