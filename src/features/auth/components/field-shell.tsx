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
      <label htmlFor={htmlFor} className="font-mono text-sm font-semibold text-white">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="font-mono text-xs text-lotus-pink">
          {error}
        </p>
      ) : hint ? (
        <p className="font-mono text-xs text-dreamy-sky/70">{hint}</p>
      ) : null}
    </div>
  );
}
//rounded-2xl border border-lotus-pink/30 bg-deep-ocean/60 p-5 shadow-lg shadow-deep-midnight/40
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 ">
      <h1 className="border-l-4 border-lotus-pink pl-3 text-2xl leading-tight font-bold text-white">
        {title}
      </h1>
      {children}
    </section>
  );
}

export const inputClass =
  "h-10 border-transparent bg-deep-midnight px-3 text-white placeholder:text-dreamy-sky/50 dark:bg-deep-midnight";
