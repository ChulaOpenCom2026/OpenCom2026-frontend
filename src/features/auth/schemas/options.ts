// Option lists from the Figma dropdowns. `value` is what the backend API accepts.
export type Option<T extends string = string> = { value: T; label: string };

export const TITLE_OPTIONS = [
  { value: "นาย", label: "นาย" },
  { value: "นาง", label: "นาง" },
  { value: "นางสาว", label: "นางสาว" },
  { value: "เด็กชาย", label: "เด็กชาย" },
  { value: "เด็กหญิง", label: "เด็กหญิง" },
  { value: "อื่นๆ", label: "อื่น ๆ" },
] as const satisfies readonly Option[];

export const EDUCATION_LEVEL_OPTIONS = [
  { value: "primary", label: "ประถมศึกษา" },
  { value: "lower_secondary", label: "มัธยมศึกษาตอนต้น" },
  { value: "upper_secondary", label: "มัธยมศึกษาตอนปลาย / ปวช." },
  { value: "vocational", label: "อนุปริญญา / ปวส." },
  { value: "other", label: "อื่น ๆ" },
] as const satisfies readonly Option[];

export const REGION_OPTIONS = [
  { value: "northern", label: "ภาคเหนือ" },
  { value: "central", label: "ภาคกลาง" },
  { value: "northeastern", label: "ภาคตะวันออกเฉียงเหนือ" },
  { value: "eastern", label: "ภาคตะวันออก" },
  { value: "western", label: "ภาคตะวันตก" },
  { value: "southern", label: "ภาคใต้" },
] as const satisfies readonly Option[];

type Values<T extends readonly Option[]> = T[number]["value"];

export type Title = Values<typeof TITLE_OPTIONS>;
export type EducationLevel = Values<typeof EDUCATION_LEVEL_OPTIONS>;
export type Region = Values<typeof REGION_OPTIONS>;

export const TITLE_VALUES = TITLE_OPTIONS.map((o) => o.value) as [Title, ...Title[]];
export const EDUCATION_LEVEL_VALUES = EDUCATION_LEVEL_OPTIONS.map((o) => o.value) as [
  EducationLevel,
  ...EducationLevel[],
];
export const REGION_VALUES = REGION_OPTIONS.map((o) => o.value) as [Region, ...Region[]];
