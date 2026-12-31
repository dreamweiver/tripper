import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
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

  const inputRef = useRef<HTMLInputElement>(null);
  // Remember what opened the dialog so focus can return there on close.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  return (
    <DialogPrimitive.Root open onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[1000] bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener?.focus();
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-1/2 z-[1001] flex h-[min(480px,82dvh)] w-[calc(100%-2rem)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-hidden rounded-[14px] bg-white p-[18px] shadow-[0_16px_48px_rgba(0,0,0,0.28)]"
        >
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="text-[19px] font-bold">{title}</DialogPrimitive.Title>
            <button
              type="button"
              aria-label="Close"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-none bg-transparent text-[22px] leading-none text-slate-600 hover:bg-[#f0f0f0] hover:text-[#333]"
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
              ref={inputRef}
            />
            <button
              type="submit"
              className="flex-none cursor-pointer rounded-[10px] border-none bg-teal-700 px-4 py-2.5 text-base font-semibold text-white hover:bg-teal-800"
            >
              Search
            </button>
          </form>

          <div
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain"
            aria-live="polite"
          >
            {loading && <Spinner label="Searching…" />}
            {seeding && <Spinner label="Finding eateries…" />}
            {error && (
              <p className="mx-0.5 my-1 text-[15px] text-slate-600" role="alert">
                {error}
              </p>
            )}
            {!loading && !seeding && !error && searched && results.length === 0 && (
              <p className="mx-0.5 my-1 text-[15px] text-slate-600">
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
                        <span className="text-sm font-medium text-teal-700">{r.nameEn}</span>
                      )}
                      {(r.address || r.distance !== undefined) && (
                        <span className="text-sm font-normal text-slate-600">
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
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
