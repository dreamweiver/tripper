import { useEffect } from "react";
import { useAuth } from "@clerk/react";
import { useTripStore } from "../../stores/tripStore";
import { syncOnce } from "./syncer";

const DEBOUNCE_MS = 1500;

/**
 * Keeps trips in sync with the server while signed in: once on sign-in, then
 * shortly after every change, and again when the tab regains focus or comes
 * back online. Local storage stays the cache the UI reads from.
 */
export function useTripSync(): void {
  const { userId, getToken } = useAuth();

  useEffect(() => {
    if (!userId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let again = false;
    let cancelled = false;

    const run = async (pull: boolean) => {
      if (running) {
        again = true;
        return;
      }
      running = true;
      try {
        await syncOnce({ userId, getToken: () => getToken(), pull });
      } catch {
        // Offline or server hiccup: the next change or focus event retries.
      } finally {
        running = false;
      }
      if (again && !cancelled) {
        again = false;
        void run(false);
      }
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void run(false), DEBOUNCE_MS);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void run(true);
    };

    void run(true);
    const unsubscribe = useTripStore.subscribe(schedule);
    window.addEventListener("online", schedule);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener("online", schedule);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId, getToken]);
}
