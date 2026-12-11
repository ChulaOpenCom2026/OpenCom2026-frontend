"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import type { FieldError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useSchools, type School } from "../hooks/use-schools";
import { FieldShell, QuotedRow, inputBoxClass } from "./field-shell";

const MAX_RESULTS = 50;

const OTHER_SCHOOL: School = {
  id: -1,
  name: "อื่น ๆ",
  province: "ระบุชื่อโรงเรียนด้วยตนเอง",
};

type SchoolFieldProps = {
  number: string;
  name: string;
  label: string;
  typeAnnotation?: string;
  placeholder: string;
  value: string | undefined;
  onChange: (value: string) => void;
  error?: FieldError;
};

export function SchoolField({
  number,
  name,
  label,
  typeAnnotation = "string =",
  placeholder,
  value,
  onChange,
  error,
}: SchoolFieldProps) {
  const [wanted, setWanted] = useState(false);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [customFocused, setCustomFocused] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<School | null>(null);
  const [isOther, setIsOther] = useState(false);
  const customInputRef = useRef<HTMLInputElement | null>(null);
  const focusCustomOnCloseRef = useRef(false);
  const { data: schools = [], isLoading, isError } = useSchools(wanted);

  const isActive = open || focused;
  const hasError = Boolean(error);
  const comboboxHasError = hasError && !isOther;
  const customHasError = hasError && isOther;
  const errorMessage = error ? (isOther ? "กรุณากรอกชื่อโรงเรียน" : error.message) : undefined;

  // Substring match on school name or province; only render the first results
  const results = useMemo(() => {
    const q = query
      .trim()
      .replace(/^โรงเรียน/, "")
      .toLowerCase();
    if (!q) return schools.slice(0, MAX_RESULTS);
    const out: School[] = [];
    for (const s of schools) {
      if (`${s.name} ${s.province}`.toLowerCase().includes(q)) {
        out.push(s);
        if (out.length >= MAX_RESULTS) break;
      }
    }
    return out;
  }, [schools, query]);

  const normalizedQuery = query.trim().replace(/\s+/g, "");
  const isOtherQuery = normalizedQuery.length > 0 && "อื่นๆ".includes(normalizedQuery);

  const selected = isOther
    ? OTHER_SCHOOL
    : picked && picked.name === value
      ? picked
      : null;

  const customValue = isOther ? (value ?? "") : "";
  const hasCustomValue = customValue.length > 0;
  const customInputId = `${name}-custom`;

  const clearIconSrc = comboboxHasError
    ? "/images/auth/circle-x-error.svg"
    : isActive
      ? "/images/auth/circle-x-focused.svg"
      : "/images/auth/circle-x-default.svg";

  const customClearIconSrc = customHasError
    ? "/images/auth/circle-x-error.svg"
    : customFocused
      ? "/images/auth/circle-x-focused.svg"
      : "/images/auth/circle-x-default.svg";

  function handleSelectOther() {
    const typed = query.trim();
    const prefill = !isOther && results.length === 0 && !isOtherQuery ? typed : "";

    focusCustomOnCloseRef.current = true;
    setIsOther(true);
    setPicked(OTHER_SCHOOL);
    setOpen(false);
    setQuery("");
    if (!isOther) {
      onChange(prefill);
    }
  }

  return (
    <FieldShell
      number={number}
      label={label}
      typeAnnotation={typeAnnotation}
      htmlFor={isOther ? customInputId : name}
      error={errorMessage}
      focused={isActive || customFocused}
      quoted={!isOther}
      extra={
        <div
          aria-hidden={!isOther}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isOther
              ? "-mb-1 grid-rows-[1fr] opacity-100"
              : "pointer-events-none grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="pt-2 pb-1">
              <QuotedRow focused={customFocused} hasError={customHasError}>
                <div
                  className={cn(
                    inputBoxClass,
                    customHasError
                      ? "border-lotus-pink shadow-[0_0_0_3px_rgba(253,143,171,0.16)]"
                      : customFocused
                        ? "border-moonlit-lavender shadow-[0_0_0_3px_rgba(193,163,251,0.2)]"
                        : "border-transparent hover:border-dreamy-sky/30",
                  )}
                >
                  <Input
                    ref={customInputRef}
                    id={customInputId}
                    type="text"
                    tabIndex={isOther ? 0 : -1}
                    value={customValue}
                    aria-label="ระบุชื่อโรงเรียน"
                    aria-invalid={customHasError}
                    placeholder="ระบุชื่อโรงเรียน เช่น โรงเรียน..."
                    onChange={(event) => onChange(event.target.value)}
                    onFocus={() => setCustomFocused(true)}
                    onBlur={() => setCustomFocused(false)}
                    className="h-auto flex-1 rounded-none border-0 bg-transparent p-0 text-[16px] leading-[1.6] font-light text-white shadow-none placeholder:text-dreamy-sky focus-visible:border-0 focus-visible:ring-0 aria-invalid:border-0 aria-invalid:ring-0 md:text-[16px] dark:bg-transparent"
                  />

                  <button
                    type="button"
                    tabIndex={isOther && hasCustomValue ? 0 : -1}
                    aria-hidden={!isOther || !hasCustomValue}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onChange("");
                      customInputRef.current?.focus();
                    }}
                    aria-label="ล้างชื่อโรงเรียนที่กรอก"
                    className={cn(
                      "flex h-5 shrink-0 items-center justify-center overflow-hidden transition-[opacity,transform,width,margin] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                      isOther && hasCustomValue
                        ? "ml-0 w-5 scale-100 cursor-pointer opacity-100 hover:scale-110 active:scale-90"
                        : "pointer-events-none -ml-2 w-0 scale-75 opacity-0",
                    )}
                  >
                    <Image
                      src={customClearIconSrc}
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="block shrink-0"
                    />
                  </button>
                </div>
              </QuotedRow>
            </div>
          </div>
        </div>
      }
    >
      <Combobox.Root<School>
        items={results}
        filter={null}
        value={selected}
        open={open}
        onValueChange={(school) => {
          setIsOther(false);
          setPicked(school);
          onChange(school?.name ?? "");
        }}
        onInputValueChange={(text) => setQuery(text)}
        itemToStringLabel={(school) => school.name}
        itemToStringValue={(school) => String(school.id)}
        isItemEqualToValue={(a, b) => a.id === b.id}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (nextOpen) setWanted(true);
          else setQuery("");
        }}
      >
        <div className="relative w-full">
          <Combobox.Trigger
            id={name}
            aria-invalid={comboboxHasError}
            onPointerEnter={() => setWanted(true)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={cn(
              inputBoxClass,
              "cursor-pointer text-left text-[16px] leading-[1.6] font-light text-white outline-none",
              selected && "pr-11",
              comboboxHasError
                ? "border-lotus-pink shadow-[0_0_0_3px_rgba(253,143,171,0.16)]"
                : isActive
                  ? "border-moonlit-lavender shadow-[0_0_0_3px_rgba(193,163,251,0.2)]"
                  : "border-transparent hover:border-dreamy-sky/30",
            )}
          >
            <span className="flex-1 truncate">
              <Combobox.Value>
                {(school: School | null) =>
                  school ? (
                    school.name
                  ) : (
                    <span className="text-dreamy-sky">{placeholder}</span>
                  )
                }
              </Combobox.Value>
            </span>
          </Combobox.Trigger>

          <button
            type="button"
            tabIndex={selected ? 0 : -1}
            aria-hidden={!selected}
            onClick={() => {
              setIsOther(false);
              setPicked(null);
              onChange("");
            }}
            aria-label="ล้างชื่อโรงเรียน"
            className={cn(
              "absolute top-1/2 right-4 flex size-5 -translate-y-1/2 items-center justify-center transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              selected
                ? "scale-100 cursor-pointer opacity-100 hover:scale-110 active:scale-90"
                : "pointer-events-none scale-75 opacity-0",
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
        </div>

        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="isolate z-50">
            <Combobox.Popup
              finalFocus={() => {
                if (focusCustomOnCloseRef.current) {
                  focusCustomOnCloseRef.current = false;
                  return customInputRef.current;
                }
                return true;
              }}
              className="flex max-h-80 w-(--anchor-width) origin-(--transform-origin) flex-col overflow-hidden rounded-lg bg-white text-deep-ocean shadow-lg transition-[opacity,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:-translate-y-1.5 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 motion-reduce:transition-none"
            >
              <div className="relative border-b border-deep-ocean/10 p-2">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-morning-blue"
                  aria-hidden
                />
                <Combobox.Input
                  placeholder="ค้นหาชื่อโรงเรียนหรือจังหวัด"
                  autoComplete="off"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !isLoading && results.length === 0) {
                      event.preventDefault();
                      handleSelectOther();
                    }
                  }}
                  className="h-9 w-full rounded-md border border-dreamy-sky/60 bg-transparent pr-3 pl-8 text-[14px] text-deep-ocean transition-colors duration-200 outline-none placeholder:text-morning-blue focus-visible:border-moonlit-lavender"
                />
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <Combobox.Empty className="px-4 py-3 text-[14px] text-deep-ocean/60 empty:hidden">
                  {isLoading
                    ? "กำลังโหลดรายชื่อโรงเรียน..."
                    : isError
                      ? 'โหลดรายชื่อโรงเรียนไม่สำเร็จ — เลือก "อื่น ๆ" ด้านล่างเพื่อกรอกเอง'
                      : isOtherQuery
                        ? 'เลือก "อื่น ๆ" ด้านล่างเพื่อกรอกชื่อโรงเรียนเอง'
                        : 'ไม่พบโรงเรียนที่ค้นหา — เลือก "อื่น ๆ" ด้านล่างเพื่อกรอกเอง'}
                </Combobox.Empty>
                <Combobox.List>
                  {(school: School) => (
                    <Combobox.Item
                      key={school.id}
                      value={school}
                      className="flex cursor-pointer flex-col px-4 py-2 text-[16px] leading-[1.4] font-light text-deep-ocean transition-colors duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] outline-hidden select-none data-highlighted:bg-dreamy-sky/20"
                    >
                      <span>{school.name}</span>
                      <span className="text-[12px] text-twilight-indigo/70">{school.province}</span>
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </div>
              <div className="border-t border-deep-ocean/10 p-1">
                <button
                  type="button"
                  onClick={handleSelectOther}
                  className={cn(
                    "flex w-full cursor-pointer flex-col rounded-md px-3 py-2 text-left text-[16px] leading-[1.4] font-light text-deep-ocean transition-colors duration-180 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none hover:bg-dreamy-sky/20 focus-visible:bg-dreamy-sky/20",
                    isOther && "bg-dreamy-sky/15 font-normal",
                  )}
                >
                  <span>{OTHER_SCHOOL.name}</span>
                  <span className="text-[12px] text-twilight-indigo/70">
                    {OTHER_SCHOOL.province}
                  </span>
                </button>
              </div>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </FieldShell>
  );
}
