import type { DestinationResult } from "@tripper/shared";

// Photon (komoot) is an OSM geocoder built for type-ahead: it prefix-matches, so
// "par" → Paris, "haw" → Hawaii. Nominatim's /search does not, which is why the
// destination autocomplete uses Photon rather than the place/nearby providers.
const ENDPOINT = "https://photon.komoot.io/api/";
const USER_AGENT = "tripper/0.1 (trip planner; contact: https://github.com/dreamweiver/tripper)";

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] }; // [lon, lat]
  properties?: {
    name?: string;
    country?: string;
    type?: string; // "city" | "town" | "state" | "country" | "street" | …
  };
}

// Photon place "type" → destination rank (lower = listed first). Types not
// listed (street, house, district, locality, other, …) aren't trip
// destinations, so they're filtered out.
const DEST_RANK: Record<string, number> = {
  city: 0,
  town: 0,
  village: 0,
  state: 1,
  region: 1,
  province: 1,
  county: 1,
  country: 2,
};

// Destination autocomplete for the "Where to?" field: cities, regions and
// countries only, each labelled "City, Country" (or just the country/region),
// city-first, de-duplicated.
export async function searchDestinations(query: string): Promise<DestinationResult[]> {
  const params = new URLSearchParams({ q: query, lang: "en", limit: "12" });
  const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Photon ${res.status}`);
  const body = (await res.json()) as { features?: PhotonFeature[] };

  const seen = new Set<string>();
  const ranked: Array<{ result: DestinationResult; rank: number }> = [];
  for (const f of body.features ?? []) {
    const p = f.properties ?? {};
    const coords = f.geometry?.coordinates;
    const rank = p.type ? DEST_RANK[p.type] : undefined;
    if (rank === undefined || !p.name || !coords) continue;
    const name = p.name.trim();
    const country = p.country?.trim();
    // Countries stand alone; a city/region gets its country appended for context.
    const label = rank === 2 || !country || country === name ? name : `${name}, ${country}`;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    // Photon coordinates are [lon, lat].
    ranked.push({ result: { label, lat: coords[1], lon: coords[0] }, rank });
  }
  // Stable sort keeps Photon's relevance order within each rank tier.
  ranked.sort((a, b) => a.rank - b.rank);
  return ranked.slice(0, 6).map((x) => x.result);
}
