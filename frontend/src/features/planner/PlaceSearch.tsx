import { useEffect, useState } from "react";
import type { PlaceResult } from "@tripper/shared";
import { usePlaceSearch } from "./hooks/usePlaceSearch";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { Spinner } from "./Spinner";

// Compact distance label: "120 m" under 1 km, "1.2 km" beyond.
function formatDistance(metres: number): string {
  return metres < 1000 ? `${metres} m` : `${(metres / 1000).toFixed(1)} km`;
}

interface PlaceSearchProps {
  onClose: () => void;
  onPick: (place: PlaceResult) => void;
  title?: string; // dialog heading, e.g. "Add a place" or "Add an eatery"
  initialResults?: PlaceResult[]; // prefilled results (e.g. nearby eateries)
  initialLoading?: boolean; // seed results are still being fetched in the bg
  bias?: { lat: number; lon: number }; // location bias for manual searches
}

// Rendered only while open, and remounted per open (parent supplies a `key`),
// so all state starts fresh each time — no results persist across opens.
export function PlaceSearch({
  onClose,
  onPick,
  title = "Add a place",
  initialResults,
  initialLoading = false,
  bias,
}: PlaceSearchProps) {
  const { results, loading, error, searched, search } = usePlaceSearch(initialResults, bias);
  const [query, setQuery] = useState("");
  // Type-ahead: run the search a short beat after the user stops typing (min 2
  // chars) so results update as they type without a request per keystroke. The
  // hook dedupes, so pressing Enter/Search first won't cause a second fetch.
  const debouncedQuery = useDebouncedValue(query, 350);
  useEffect(() => {
    if (debouncedQuery.trim().length < 2) return;
    void search(debouncedQuery);
  }, [debouncedQuery, search]);
  // Seed fetch still running and the user hasn't searched or received any seed
  // results yet — show a spinner in place of the (empty) result list.
  const seeding = initialLoading && !searched && results.length === 0;

  // Lock page scroll while the modal is open so scrolling inside the dialog
  // (or over the backdrop) doesn't bleed through to the timeline behind it.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center overscroll-contain bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[82vh] w-full max-w-[440px] flex-col gap-3 overflow-y-auto overscroll-contain rounded-[14px] bg-white p-[18px] shadow-[0_16px_48px_rgba(0,0,0,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            className="cursor-pointer rounded-md border-none bg-transparent px-1 text-[22px] leading-none text-[#888] hover:bg-[#f0f0f0] hover:text-[#333]"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void search(query);
          }}
        >
          <input
            type="search"
            aria-label="Search for a place"
            className="min-w-0 flex-1 rounded-[10px] border border-[#d5d5d5] px-3 py-2.5 text-base outline-none focus:border-teal-600 focus:shadow-[0_0_0_3px_rgba(13,148,136,0.15)]"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a place"
            autoFocus
          />
          <button
            type="submit"
            className="flex-none cursor-pointer rounded-[10px] border-none bg-teal-600 px-4 py-2.5 text-base font-semibold text-white hover:bg-[#0b8177]"
          >
            Search
          </button>
        </form>

        {loading && <Spinner label="Searching…" />}
        {seeding && <Spinner label="Finding eateries…" />}
        {error && (
          <p className="mx-0.5 my-1 text-[15px] text-[#888]" role="alert">
            {error}
          </p>
        )}
        {!loading && !seeding && !error && searched && results.length === 0 && (
          <p className="mx-0.5 my-1 text-[15px] text-[#888]">
            No places found{query.trim() ? ` for “${query}”` : ""}
          </p>
        )}

        {!seeding && (
          <ul className="m-0 flex list-none flex-col p-0">
            {results.map((r) => (
              <li key={`${r.name}-${r.lat}-${r.lon}`}>
                <button
                  type="button"
                  className="flex w-full cursor-pointer flex-col gap-0.5 rounded-lg border-none bg-transparent px-2 py-2.5 text-left hover:bg-[#f4f7f7]"
                  onClick={() => onPick(r)}
                >
                  <span className="text-base font-semibold text-[#1a1a1a]">{r.name}</span>
                  {r.nameEn && (
                    <span className="text-sm font-medium text-teal-600">{r.nameEn}</span>
                  )}
                  {(r.address || r.distance !== undefined) && (
                    <span className="text-sm font-normal text-[#8a8a8a]">
                      {[r.distance !== undefined ? formatDistance(r.distance) : null, r.address]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
