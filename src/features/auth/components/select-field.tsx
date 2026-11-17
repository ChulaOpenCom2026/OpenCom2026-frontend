"use client";

import type { FieldError } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Option } from "../schemas/options";
import { FieldShell, inputClass } from "./field-shell";

type SelectFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  options: readonly Option[];
  value: string | undefined;
  onChange: (value: string) => void;
  error?: FieldError;
};

export function SelectField({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
  error,
}: SelectFieldProps) {
  return (
    <FieldShell label={label} htmlFor={name} error={error?.message}>
      <Select
        items={options}
        value={value ?? null}
        onValueChange={(v) => v && onChange(v)}
      >
        <SelectTrigger
          id={name}
          aria-invalid={!!error}
          className={`${inputClass} w-full justify-between`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldShell>
  );
}
