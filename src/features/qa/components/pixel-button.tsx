import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type PixelButtonColor = "pink" | "blue" | "white";
type PixelButtonSize = "md" | "sm";

const COLOR_STYLES: Record<PixelButtonColor, Record<PixelButtonSize, string>> = {
  pink: {
    md:
      "bg-lotus-pink text-white " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-2px_0_0_var(--color-lotus-pink-shadow)]",
    sm:
      "bg-lotus-pink text-white " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-4px_0_0_var(--color-lotus-pink-shadow)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-1px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-1px_0_0_var(--color-lotus-pink-shadow)]",
  },
  blue: {
    md:
      "bg-azure-blue text-white " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-twilight-indigo),inset_0_-6px_0_0_var(--color-twilight-indigo)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-twilight-indigo),inset_0_-2px_0_0_var(--color-twilight-indigo)]",
    sm:
      "bg-azure-blue text-white " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-1px_0_0_0_var(--color-twilight-indigo),inset_0_-1px_0_0_var(--color-twilight-indigo)]",
  },
  white: {
    md:
      "bg-white text-deep-ocean " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-dreamy-sky),inset_0_-2px_0_0_var(--color-dreamy-sky)]",
    sm:
      "bg-white text-deep-ocean " +
      "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] " +
      "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-1px_0_0_0_var(--color-dreamy-sky),inset_0_-1px_0_0_var(--color-dreamy-sky)]",
  },
};

const SIZE_STYLES: Record<PixelButtonSize, string> = {
  md: "h-12 px-6 py-3 text-[16px] leading-[1.6]",
  sm: "h-10 px-4 py-2 text-[14px] leading-[1.6]",
};

const BASE_STYLES =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none font-bold whitespace-nowrap select-none " +
  "transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "hover:-translate-y-0.5 hover:brightness-[1.04] active:translate-y-[3px] active:brightness-95 " +
  "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink " +
  "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

export interface QaPixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: PixelButtonColor;
  size?: PixelButtonSize;
  children: ReactNode;
}

export function QaPixelButton({
  color = "pink",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: QaPixelButtonProps) {
  return (
    <button
      type={type}
      className={cn(BASE_STYLES, SIZE_STYLES[size], COLOR_STYLES[color][size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export interface QaPixelLinkButtonProps {
  href: string;
  color?: PixelButtonColor;
  size?: PixelButtonSize;
  className?: string;
  children: ReactNode;
}

export function QaPixelLinkButton({
  href,
  color = "white",
  size = "md",
  className,
  children,
}: QaPixelLinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(BASE_STYLES, SIZE_STYLES[size], COLOR_STYLES[color][size], className)}
    >
      {children}
    </Link>
  );
}
