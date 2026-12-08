"use client";

import { EyeOff } from "lucide-react";
import Image from "next/image";
import { type ComponentProps, useCallback, useRef, useState } from "react";
import type { FieldError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FieldShell, inputBoxClass } from "./field-shell";

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  number: string;
  name: string;
  label: string;
  typeAnnotation?: string;
  helper?: string;
  error?: FieldError;
  onClear?: () => void;
};

export function TextField({
  number,
  name,
  label,
  typeAnnotation = "string =",
  helper,
  error,
  type,
  ref,
  onChange,
  onFocus,
  onBlur,
  onClear,
  className,
  ...props
}: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hasValue, setHasValue] = useState(() => Boolean(props.value ?? props.defaultValue));
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isPassword = type === "password";
  const hasError = Boolean(error);

  const mergedRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (node) {
        setHasValue(node.value.length > 0);
      }
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && "current" in ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  function handleClear() {
    const el = inputRef.current;
    if (onClear) {
      onClear();
    } else if (el) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setHasValue(false);
    el?.focus();
  }

  const clearIconSrc = hasError
    ? "/images/auth/circle-x-error.svg"
    : focused
      ? "/images/auth/circle-x-focused.svg"
      : "/images/auth/circle-x-default.svg";

  const borderClass = hasError
    ? "border-lotus-pink shadow-[0_0_0_3px_rgba(253,143,171,0.16)]"
    : focused
      ? "border-moonlit-lavender shadow-[0_0_0_3px_rgba(193,163,251,0.2)]"
      : "border-transparent hover:border-dreamy-sky/30";

  return (
    <FieldShell
      number={number}
      label={label}
      typeAnnotation={typeAnnotation}
      htmlFor={name}
      error={error?.message}
      helper={helper}
      focused={focused}
      quoted
    >
      <div className={cn(inputBoxClass, borderClass)}>
        <Input
          ref={mergedRef}
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          aria-invalid={hasError}
          onChange={(event) => {
            setHasValue(event.target.value.length > 0);
            onChange?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className={cn(
            "h-auto flex-1 rounded-none border-0 bg-transparent p-0 text-[16px] leading-[1.6] font-light text-white shadow-none placeholder:text-dreamy-sky focus-visible:border-0 focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0 md:text-[16px] dark:bg-transparent",
            className,
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            className={cn(
              "flex size-5 shrink-0 cursor-pointer items-center justify-center transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 active:scale-90 motion-reduce:transition-none",
              hasError
                ? "text-lotus-pink"
                : focused
                  ? "text-moonlit-lavender"
                  : "text-dreamy-sky",
            )}
          >
            <span
              key={visible ? "visible" : "hidden"}
              className="flex size-5 animate-[auth-icon-pop_220ms_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-center motion-reduce:animate-none"
            >
              {visible ? (
                <EyeOff className="size-5" strokeWidth={1.75} aria-hidden />
              ) : (
                <Image
                  src="/images/auth/eye.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="block shrink-0"
                />
              )}
            </span>
          </button>
        ) : (
          <button
            type="button"
            tabIndex={hasValue ? 0 : -1}
            aria-hidden={!hasValue}
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
            aria-label={`ล้าง${label}`}
            className={cn(
              "flex h-5 shrink-0 items-center justify-center overflow-hidden transition-[opacity,transform,width,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              hasValue
                ? "ml-0 w-5 scale-100 cursor-pointer opacity-100 hover:scale-110 active:scale-90"
                : "pointer-events-none -ml-2 w-0 scale-75 opacity-0",
            )}
          >
            <Image
              src={clearIconSrc}
              alt=""
              width={20}
              height={20}
              unoptimized
              className="block shrink-0"
            />
          </button>
        )}
      </div>
    </FieldShell>
  );
}
