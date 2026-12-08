"use client";

import Image from "next/image";
import { useState } from "react";
import type { FieldError } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Option } from "../schemas/options";
import { FieldShell } from "./field-shell";

type SelectFieldProps = {
  number: string;
  name: string;
  label: string;
  typeAnnotation: string;
  placeholder: string;
  options: readonly Option[];
  value: string | undefined;
  onChange: (value: string) => void;
  error?: FieldError;
};

export function SelectField({
  number,
  name,
  label,
  typeAnnotation,
  placeholder,
  options,
  value,
  onChange,
  error,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const isActive = open || focused;
  const hasError = Boolean(error);

  return (
    <FieldShell
      number={number}
      label={label}
      typeAnnotation={typeAnnotation}
      htmlFor={name}
      error={error?.message}
      focused={isActive}
      quoted={false}
    >
      <Select
        items={options}
        value={value ?? null}
        onValueChange={(v) => v && onChange(v)}
        onOpenChange={setOpen}
      >
        <SelectTrigger
          id={name}
          aria-invalid={hasError}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn(
            "h-12 w-full cursor-pointer justify-between rounded-lg border bg-deep-midnight px-4 py-2 text-[16px] leading-[1.6] font-light text-white shadow-none transition-[border-color,box-shadow,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-[size=default]:h-12 data-placeholder:text-dreamy-sky focus-visible:ring-0 aria-invalid:ring-0 dark:bg-deep-midnight dark:hover:bg-deep-midnight motion-reduce:transition-none [&>svg]:hidden",
            hasError
              ? "border-lotus-pink shadow-[0_0_0_3px_rgba(253,143,171,0.16)] aria-invalid:border-lotus-pink"
              : isActive
                ? "border-moonlit-lavender shadow-[0_0_0_3px_rgba(193,163,251,0.2)] focus-visible:border-moonlit-lavender"
                : "border-transparent hover:border-dreamy-sky/30",
          )}
        >
          <SelectValue placeholder={placeholder} />
          <Image
            src="/images/auth/chevron-down.svg"
            alt=""
            width={24}
            height={24}
            unoptimized
            className={cn(
              "block shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </SelectTrigger>

        <SelectContent
          alignItemWithTrigger={false}
          sideOffset={4}
          className="rounded-lg bg-white p-0 text-deep-ocean shadow-lg ring-0 duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="h-10 cursor-pointer rounded-none px-4 py-2 text-[16px] leading-[1.6] font-light text-deep-ocean transition-colors duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] focus:bg-dreamy-sky/20 focus:text-deep-ocean"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}
