"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { FieldError } from "react-hook-form";
import { cn } from "@/lib/utils";
import { useSchools, type School } from "../hooks/use-schools";
import { FieldShell, inputBoxClass } from "./field-shell";

const MAX_RESULTS = 50;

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
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<School | null>(null);
  const { data: schools = [], isLoading, isError } = useSchools(wanted);

  const isActive = open || focused;
  const hasError = Boolean(error);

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

  const selected = picked && picked.name === value ? picked : null;
  const clearIconSrc = hasError
    ? "/images/auth/circle-x-error.svg"
    : isActive
      ? "/images/auth/circle-x-focused.svg"
      : "/images/auth/circle-x-default.svg";

  return (
    <FieldShell
      number={number}
      label={label}
      typeAnnotation={typeAnnotation}
      htmlFor={name}
      error={error?.message}
      focused={isActive}
      quoted
    >
      <Combobox.Root<School>
        items={results}
        filter={null}
        value={selected}
        onValueChange={(school) => {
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
            aria-invalid={hasError}
            onPointerEnter={() => setWanted(true)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={cn(
              inputBoxClass,
              "cursor-pointer text-left text-[16px] leading-[1.6] font-light text-white outline-none",
              selected && "pr-11",
              hasError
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
            <Combobox.Popup className="flex max-h-80 w-(--anchor-width) origin-(--transform-origin) flex-col overflow-hidden rounded-lg bg-white text-deep-ocean shadow-lg transition-[opacity,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:-translate-y-1.5 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 motion-reduce:transition-none">
              <div className="relative border-b border-deep-ocean/10 p-2">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-morning-blue"
                  aria-hidden
                />
                <Combobox.Input
                  placeholder="ค้นหาชื่อโรงเรียนหรือจังหวัด"
                  autoComplete="off"
                  className="h-9 w-full rounded-md border border-dreamy-sky/60 bg-transparent pr-3 pl-8 text-[14px] text-deep-ocean transition-colors duration-200 outline-none placeholder:text-morning-blue focus-visible:border-moonlit-lavender"
                />
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <Combobox.Empty className="px-4 py-3 text-[14px] text-deep-ocean/60 empty:hidden">
                  {isLoading
                    ? "กำลังโหลดรายชื่อโรงเรียน..."
                    : isError
                      ? "โหลดรายชื่อโรงเรียนไม่สำเร็จ"
                      : "ไม่พบโรงเรียนที่ค้นหา"}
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
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </FieldShell>
  );
}
