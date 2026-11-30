import { useEffect, useRef, useState } from "react";
import type { DestinationResult } from "@tripper/shared";
import { useDebouncedValue } from "../planner/hooks/useDebouncedValue";
import { fetchDestinations } from "./destinationsApi";

// Minimum characters before we query — keeps requests off the first keystrokes
// and matches the "type ~3 chars" UX.
const MIN_CHARS = 3;

interface DestinationSearchState {
  results: DestinationResult[];
  loading: boolean;
}

// Debounced type-ahead for the destination field. Only runs while `enabled`
// (the field is focused/open) and the trimmed query is at least MIN_CHARS.
// loading/results are derived (not stored via setState in the effect) so the
// fetch effect only sets state from its async callback.
export function useDestinationSearch(query: string, enabled: boolean): DestinationSearchState {
  const debounced = useDebouncedValue(query.trim(), 300);
  const active = enabled && debounced.length >= MIN_CHARS;
  // The query the stored results belong to, so we can tell "fetched" from "stale".
  const [done, setDone] = useState<{ query: string; results: DestinationResult[] }>({
    query: "",
    results: [],
  });
  // Monotonic id so only the latest in-flight response is applied.
  const reqId = useRef(0);

  useEffect(() => {
    if (!active || done.query === debounced) return;
    const id = ++reqId.current;
    let cancelled = false;
    void (async () => {
      try {
        const results = await fetchDestinations(debounced);
        if (!cancelled && id === reqId.current) setDone({ query: debounced, results });
      } catch {
        if (!cancelled && id === reqId.current) setDone({ query: debounced, results: [] });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [active, debounced, done.query]);

  const matched = active && done.query === debounced;
  return { results: matched ? done.results : [], loading: active && !matched };
}
