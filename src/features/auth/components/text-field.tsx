"use client";

import type { ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { FieldError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { FieldShell, inputClass } from "./field-shell";

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  name: string;
  label: string;
  hint?: string;
  error?: FieldError;
};

export function TextField({ name, label, hint, error, type, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <FieldShell label={label} htmlFor={name} error={error?.message} hint={hint}>
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          aria-invalid={!!error}
          className={inputClass}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            className="absolute inset-y-0 right-3 text-dreamy-sky"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
    </FieldShell>
  );
}
