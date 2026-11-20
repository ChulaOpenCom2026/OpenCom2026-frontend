"use client";

import { Combobox } from "@base-ui/react/combobox";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { FieldError } from "react-hook-form";
import { useSchools, type School } from "../hooks/use-schools";
import { FieldShell, inputClass } from "./field-shell";

const MAX_RESULTS = 50;

type SchoolFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  value: string | undefined;
  onChange: (value: string) => void;
  error?: FieldError;
};

export function SchoolField({
  name,
  label,
  placeholder,
  value,
  onChange,
  error,
}: SchoolFieldProps) {
  const [wanted, setWanted] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<School | null>(null);
  const { data: schools = [], isLoading, isError } = useSchools(wanted);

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

  return (
    <FieldShell label={label} htmlFor={name} error={error?.message}>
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
        onOpenChange={(open) => {
          if (open) setWanted(true);
          else setQuery("");
        }}
      >
        <Combobox.Trigger
          id={name}
          aria-invalid={!!error}
          onPointerEnter={() => setWanted(true)}
          className={`${inputClass} flex w-full items-center gap-2 rounded-lg border text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive`}
        >
          <Search className="size-4 shrink-0 text-dreamy-sky" aria-hidden />
          <span className="flex-1 truncate">
            <Combobox.Value>
              {(school: School | null) =>
                school ? (
                  school.name
                ) : (
                  <span className="text-dreamy-sky/50">{placeholder}</span>
                )
              }
            </Combobox.Value>
          </span>
          <ChevronDown
            className="size-4 shrink-0 text-dreamy-sky"
            aria-hidden
          />
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} className="isolate z-50">
            <Combobox.Popup className="flex max-h-80 w-(--anchor-width) flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
              <div className="relative border-b border-foreground/10 p-2">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Combobox.Input
                  placeholder="ค้นหาชื่อโรงเรียนหรือจังหวัด"
                  autoComplete="off"
                  className="h-9 w-full rounded-md border border-input bg-transparent pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-1">
                <Combobox.Empty className="px-2 py-2 text-sm text-muted-foreground empty:hidden">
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
                      className="flex cursor-default flex-col rounded-md px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                    >
                      <span>{school.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {school.province}
                      </span>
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
