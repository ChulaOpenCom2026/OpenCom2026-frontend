import type { ReactNode } from "react";

type FieldShellProps = {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

export function FieldShell({ label, htmlFor, error, hint, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm leading-normal font-medium text-white">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs leading-normal text-lotus-pink">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-normal text-dreamy-sky/70">{hint}</p>
      ) : null}
    </div>
  );
}
//rounded-2xl border border-lotus-pink/30 bg-deep-ocean/60 p-5 shadow-lg shadow-deep-midnight/40
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 ">
      <h1 className="border-l-4 border-lotus-pink pl-3 text-2xl leading-snug font-bold tracking-tight text-white">
        {title}
      </h1>
      {children}
    </section>
  );
}

// Pixel-style pink button (Figma "Style=Filled, Color=Pink"): 4px navy outline + 8px bevel
export const pixelButtonClass =
  "mx-1 h-14 w-[calc(100%-8px)] rounded-none border-0 bg-lotus-pink text-base font-bold text-white " +
  "shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-8px_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink-shadow)] " +
  "transition-transform hover:bg-lotus-pink hover:brightness-105 active:translate-y-0.5 active:shadow-[-4px_0_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),0_4px_0_0_var(--color-deep-ocean),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]";

// Pixel-style outline button (Figma "Style=Outline, Color=Pink"): 4px darker-pink outline,
// white fill, 8px pink bevel on the right and bottom, pink label
export const pixelOutlineButtonClass =
  "mx-1 h-14 w-[calc(100%-8px)] rounded-none border-0 bg-white text-base font-bold text-lotus-pink " +
  "shadow-[-4px_0_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),0_4px_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink),inset_0_-8px_0_0_var(--color-lotus-pink)] " +
  "transition-transform hover:bg-blush-dawn active:translate-y-0.5 " +
  "active:shadow-[-4px_0_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),0_4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)]";

export const inputClass =
  "h-10 border-transparent bg-deep-midnight px-3 text-white placeholder:text-dreamy-sky/50 dark:bg-deep-midnight";
