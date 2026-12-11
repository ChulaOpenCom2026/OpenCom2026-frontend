import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type QuotedRowProps = {
  focused?: boolean;
  hasError?: boolean;
  children: ReactNode;
};

export function QuotedRow({ focused = false, hasError = false, children }: QuotedRowProps) {
  const quoteColor = hasError
    ? "text-lotus-pink"
    : focused
      ? "text-moonlit-lavender"
      : "text-morning-blue";

  return (
    <div className="flex w-full items-center gap-1">
      <span
        aria-hidden="true"
        className={cn(
          "shrink-0 font-mono text-[16px] leading-none select-none transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          focused && !hasError && "-translate-x-0.5",
          quoteColor,
        )}
      >
        “
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      <span
        aria-hidden="true"
        className={cn(
          "shrink-0 font-mono text-[16px] leading-none select-none transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          focused && !hasError && "translate-x-0.5",
          quoteColor,
        )}
      >
        ”
      </span>
    </div>
  );
}

type FieldShellProps = {
  number: string;
  label: string;
  typeAnnotation: string;
  htmlFor?: string;
  error?: string;
  helper?: string;
  focused?: boolean;
  quoted?: boolean;
  extra?: ReactNode;
  children: ReactNode;
};

export function FieldShell({
  number,
  label,
  typeAnnotation,
  htmlFor,
  error,
  helper,
  focused = false,
  quoted = true,
  extra,
  children,
}: FieldShellProps) {
  const hasError = Boolean(error);
  const hasMessage = Boolean(error || helper);

  const numberColor = hasError
    ? "font-light text-lotus-pink"
    : focused
      ? "font-bold text-moonlit-lavender"
      : "font-light text-morning-blue";

  const labelColor = hasError ? "text-lotus-pink" : "text-white";

  const typeColor = hasError
    ? "text-lotus-pink"
    : focused
      ? "text-moonlit-lavender"
      : "text-dreamy-sky";

  const helperColor = focused ? "text-moonlit-lavender" : "text-dreamy-sky";

  return (
    <div className="flex w-full items-start gap-4">
      <span
        aria-hidden="true"
        className={cn(
          "w-6 shrink-0 origin-left text-[16px] leading-[1.6] tabular-nums select-none transition-[color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          focused && !hasError && "translate-x-0.5 scale-105",
          numberColor,
        )}
      >
        {number}
      </span>

      <div className="flex min-w-0 flex-1 max-w-[296px] flex-col gap-2">
        <label
          htmlFor={htmlFor}
          className="flex items-baseline gap-1 text-[16px] leading-[1.6] whitespace-nowrap"
        >
          <span
            className={cn(
              "font-bold transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              labelColor,
            )}
          >
            {label}
          </span>
          <span
            className={cn(
              "font-light transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              typeColor,
            )}
          >
            {typeAnnotation}
          </span>
        </label>

        <div className="flex flex-col">
          {quoted ? (
            <QuotedRow focused={focused} hasError={hasError}>
              {children}
            </QuotedRow>
          ) : (
            <div className="w-full px-[13px]">{children}</div>
          )}

          {extra}

          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              hasMessage ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="overflow-hidden">
              {error ? (
                <p
                  key={error}
                  role="alert"
                  className="animate-[auth-error-in_340ms_cubic-bezier(0.22,1,0.36,1)_both] px-4 pt-1 text-[12px] leading-[1.6] font-bold text-lotus-pink motion-reduce:animate-none"
                >
                  {error}
                </p>
              ) : helper ? (
                <p
                  className={cn(
                    "px-4 pt-1 text-[12px] leading-[1.6] font-bold transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    helperColor,
                  )}
                >
                  {helper}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type FormSectionProps = {
  title: string;
  subtitle?: string;
  delayMs?: number;
  children: ReactNode;
};

export function FormSection({ title, subtitle, delayMs = 0, children }: FormSectionProps) {
  return (
    <section
      className="flex animate-[auth-section-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col gap-4 will-change-transform motion-reduce:animate-none"
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      <h2 className="pl-10 text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-morning-blue">
        {`// ${title}`}
        {subtitle ? (
          <span className="ml-1 text-[16px] leading-[1.6] font-bold">{subtitle}</span>
        ) : null}
      </h2>
      {children}
    </section>
  );
}

// Primary pixel-style pink button (Figma 150:524 / 356:2457): 56px tall, 4px deep-ocean outline + 8px bevel
export const pixelButtonClass =
  "mx-1 h-14 w-[calc(100%-8px)] cursor-pointer rounded-none border-0 bg-lotus-pink px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-white " +
  "shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-8px_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink-shadow)] " +
  "transition-[transform,filter,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-lotus-pink hover:brightness-105 active:translate-y-0.5 " +
  "active:shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)] " +
  "disabled:hover:translate-y-0 disabled:active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

// Verify Email primary pixel button (Figma 358:3730): 48px tall, 4px deep-ocean outline + 6px bevel
export const pixelActionButtonClass =
  "mx-1 h-12 w-[calc(100%-8px)] cursor-pointer rounded-none border-0 bg-lotus-pink px-6 py-3 text-[16px] leading-[1.6] font-bold text-white " +
  "shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-6px_0_0_var(--color-lotus-pink-shadow),inset_-6px_0_0_0_var(--color-lotus-pink-shadow)] " +
  "transition-[transform,filter,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-lotus-pink hover:brightness-105 active:translate-y-0.5 " +
  "active:shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)] " +
  "disabled:hover:translate-y-0 disabled:active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

// Verify Email cooldown pixel button (Figma 358:3599): 48px tall, sea-anemone fill, 4px lotus-pink outline
export const pixelCooldownButtonClass =
  "mx-1 h-12 w-[calc(100%-8px)] cursor-not-allowed rounded-none border-0 bg-lotus-pink-shadow px-6 py-3 text-[16px] leading-[1.6] font-bold text-lotus-pink transition-[background-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-lotus-pink-shadow disabled:opacity-100 motion-reduce:transition-none " +
  "shadow-[-4px_0_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),0_4px_0_0_var(--color-lotus-pink)]";

// Verify Email outline pixel button (Figma 161:518 / 358:3649): 48px tall, white fill, 4px sea-anemone outline + 6px lotus-pink bevel
export const pixelOutlineButtonClass =
  "mx-1 h-12 w-[calc(100%-8px)] cursor-pointer rounded-none border-0 bg-white px-6 py-3 text-[16px] leading-[1.6] font-bold text-lotus-pink " +
  "shadow-[-4px_0_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),0_4px_0_0_var(--color-lotus-pink-shadow),inset_-6px_0_0_0_var(--color-lotus-pink),inset_0_-6px_0_0_var(--color-lotus-pink)] " +
  "transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-blush-dawn active:translate-y-0.5 " +
  "active:shadow-[-4px_0_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),0_4px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink),inset_0_-3px_0_0_var(--color-lotus-pink)] " +
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0";

export const inputBoxClass =
  "flex h-12 w-full items-center justify-between gap-2 rounded-lg border bg-deep-midnight px-4 py-2 transition-[border-color,box-shadow,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
