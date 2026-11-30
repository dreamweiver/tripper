import type { DestinationResult } from "@tripper/shared";

// Autocomplete suggestions for the "Where to?" field (cities + countries).
export async function fetchDestinations(query: string): Promise<DestinationResult[]> {
  const res = await fetch(`/api/destinations?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`destinations ${res.status}`);
  return (await res.json()) as DestinationResult[];
}
