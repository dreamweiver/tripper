import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { tripDayCount, tripTitle } from "@tripper/shared";
import { useTripStore } from "../../stores/tripStore";
import { usePlannerEvents } from "./hooks/usePlannerEvents";
import { PlannerLayout } from "./PlannerLayout";
import { TripSummary } from "./TripSummary";
import { TripMenu } from "./TripMenu";
import { EditTripModal } from "./EditTripModal";
import { PrintItinerary } from "./PrintItinerary";
import { DaySection } from "./DaySection";
import { TripMap, type MapStop } from "./TripMap";
import { buildItineraryMailto } from "./itinerary";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDayLabel, isWeekendDay } from "./formatDayLabel";

export function PlannerScreen() {
  const { id } = useParams();
  const trip = useTripStore((s) => (id ? s.trips.find((t) => t.id === id) : undefined));
  const seedMealsForTrip = useTripStore((s) => s.seedMealsForTrip);

  useDocumentTitle(trip ? `${tripTitle(trip)} · Tripper` : "Trip not found · Tripper");

  const dayCount = trip ? tripDayCount(trip.startDate, trip.endDate) : 0;

  // Accordion: exactly one day expanded at a time to keep the timeline focused.
  const [openDayIndex, setOpenDayIndex] = useState(0);
  // Keep the open day in range if the trip shrank (day deleted / range trimmed).
  // Adjusting state during render (rather than in an effect) is React's
  // recommended way to derive state from props without an extra commit.
  if (dayCount > 0 && openDayIndex > dayCount - 1) setOpenDayIndex(dayCount - 1);
  // Trip options menu → Edit modal.
  const [editOpen, setEditOpen] = useState(false);
  // Transient success banner (e.g. after saving trip dates); auto-dismisses.
  // Keyed by id so repeated saves of the same message re-trigger the timer.
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  // One wrapper ref per day so the top progress bar can scroll a day into view.
  const dayRefs = useRef<Array<HTMLDivElement | null>>([]);
  // The sticky trip-summary header; we measure it so a scrolled-to day lands
  // just below it instead of hidden underneath.
  const summaryRef = useRef<HTMLElement>(null);

  // Selecting a day from the progress bar: expand it, then scroll it just below
  // the sticky summary. rAF lets the accordion expand (layout settle) first, and
  // scroll-margin-top offsets the target by the sticky header's current height.
  const handleSelectDay = (dayIndex: number) => {
    setOpenDayIndex(dayIndex);
    requestAnimationFrame(() => {
      const el = dayRefs.current[dayIndex];
      if (!el) return;
      // The sticky wrapper (section + padding) is what actually covers the list.
      const offset = summaryRef.current?.parentElement?.offsetHeight ?? 0;
      el.style.scrollMarginTop = `${offset}px`;
      el.scrollIntoView({
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  };

  useEffect(() => {
    if (trip) seedMealsForTrip(trip.id, dayCount);
  }, [trip, dayCount, seedMealsForTrip]);

  // Subscribe so the screen re-renders as events change (grouping used by children).
  const days = usePlannerEvents(trip?.id ?? "", dayCount);
  // A day counts as "planned" once it has at least one real place (meals excluded).
  const plannedDays = useMemo(
    () => days.map((d) => d.events.some((e) => e.kind === "place")),
    [days],
  );

  // Stops to plot on the map: the open day's real places that have coords,
  // numbered to match the timeline spine (every place counts, even without
  // coords, so the pin numbers line up with the visible stop numbers).
  const mapStops = useMemo<MapStop[]>(() => {
    const openDay = openDayIndex >= 0 ? days[openDayIndex] : undefined;
    if (!openDay) return [];
    const out: MapStop[] = [];
    let n = 0;
    for (const e of openDay.events) {
      if (e.kind !== "place") continue;
      n += 1;
      if (e.lat !== undefined && e.lon !== undefined) {
        out.push({
          id: e.id,
          number: n,
          title: e.title,
          ...(e.nameEn ? { nameEn: e.nameEn } : {}),
          ...(e.category ? { category: e.category } : {}),
          ...(e.imageUrl ? { imageUrl: e.imageUrl } : {}),
          lat: e.lat,
          lon: e.lon,
        });
      }
    }
    return out;
  }, [days, openDayIndex]);

  if (!trip) {
    return (
      <div>
        <p>Trip not found.</p>
        <Link to="/">Back to trips</Link>
      </div>
    );
  }

  const handleExport = () => window.print();
  const handleShare = () => {
    window.location.href = buildItineraryMailto(trip, days);
  };

  const timeline = (
    <div>
      <TripSummary
        ref={summaryRef}
        trip={trip}
        dayCount={dayCount}
        plannedDays={plannedDays}
        onSelectDay={handleSelectDay}
        menu={
          <TripMenu
            onEdit={() => setEditOpen(true)}
            onExport={handleExport}
            onShareEmail={handleShare}
          />
        }
      />
      {Array.from({ length: dayCount }, (_, dayIndex) => (
        <div
          key={dayIndex}
          ref={(el) => {
            dayRefs.current[dayIndex] = el;
          }}
        >
          {dayIndex > 0 && <hr className="mb-1 mt-5 border-0 border-t border-slate-200" />}
          <DaySection
            tripId={trip.id}
            dayIndex={dayIndex}
            date={formatDayLabel(trip.startDate, dayIndex)}
            weekend={isWeekendDay(trip.startDate, dayIndex)}
            destination={trip.destination}
            expanded={openDayIndex === dayIndex}
            onToggle={() =>
              openDayIndex === dayIndex ? setOpenDayIndex(-1) : handleSelectDay(dayIndex)
            }
          />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="h-full print:hidden">
        <PlannerLayout
          timeline={timeline}
          map={<TripMap stops={mapStops} destination={trip.destination} />}
        />
      </div>
      <PrintItinerary trip={trip} days={days} className="hidden print:block" />
      <EditTripModal
        trip={trip}
        days={days}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          setEditOpen(false);
          setNotice({ id: Date.now(), text: "Trip dates updated" });
        }}
      />
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 print:hidden"
        >
          <div className="rounded-full bg-slate-900/90 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur-sm">
            ✓ {notice.text}
          </div>
        </div>
      )}
    </>
  );
}
