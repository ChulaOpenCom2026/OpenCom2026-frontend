import { useQuery } from "@tanstack/react-query";

export type School = { id: number; name: string; province: string };

// Static list of secondary schools (public/schools.json), loaded once on first use
async function fetchSchools(): Promise<School[]> {
  const res = await fetch("/schools.json");
  if (!res.ok) throw new Error("Failed to load schools");
  const rows: { n: string; p: string }[] = await res.json();
  return rows.map((row, id) => ({ id, name: row.n, province: row.p }));
}

export function useSchools(enabled: boolean) {
  return useQuery({
    queryKey: ["schools"],
    queryFn: fetchSchools,
    enabled,
    staleTime: Infinity,
  });
}
