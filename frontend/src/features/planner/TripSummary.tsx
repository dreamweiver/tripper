import { forwardRef, type ReactNode } from "react";
import { tripTitle, type Trip } from "@tripper/shared";
import { useDestinationImage } from "../trips/useDestinationImage";
import { formatTripDates } from "../trips/formatTripDates";

interface TripSummaryProps {
  trip: Trip;
  dayCount: number;
  // One flag per day: true when the day has at least one real place.
  plannedDays: boolean[];
  onSelectDay: (dayIndex: number) => void;
  // Optional overlay slot (top-right), e.g. the trip options menu.
  menu?: ReactNode;
}

// forwardRef exposes the sticky root <section> so the planner can measure its
// height and offset day-scroll targets to land just below it.
export const TripSummary = forwardRef<HTMLElement, TripSummaryProps>(function TripSummary(
  { trip, dayCount, plannedDays, onSelectDay, menu },
  ref,
) {
  const image = useDestinationImage(trip);
  const plannedCount = plannedDays.filter(Boolean).length;
  const pct = dayCount > 0 ? Math.round((plannedCount / dayCount) * 100) : 0;
  const daysLabel = dayCount === 1 ? "1 day" : `${dayCount} days`;

  return (
    <div className="sticky top-0 z-20 bg-background pb-3 pt-2 min-[900px]:pb-[18px] min-[900px]:pt-4">
      <section
        ref={ref}
        className="relative isolate block min-h-[128px] min-[900px]:min-h-[200px] overflow-hidden rounded-2xl text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)]"
      >
        <img
          className="absolute inset-0 z-0 h-full w-full bg-slate-300 object-cover"
          src={image.src}
          alt=""
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 z-[1] bg-gradient-to-b from-[rgba(15,23,42,0.15)] from-0% via-[rgba(15,23,42,0.32)] via-[42%] to-[rgba(15,23,42,0.78)] to-100%"
          aria-hidden="true"
        />
        {menu && <div className="absolute right-3 top-3 z-[3]">{menu}</div>}
        <div className="relative z-[2] flex min-h-[128px] flex-col gap-1.5 px-4 py-3 min-[900px]:min-h-[200px] min-[900px]:gap-2.5 min-[900px]:px-5 min-[900px]:py-[18px]">
          <h1 className="m-0 text-lg font-extrabold leading-[1.2] [text-shadow:0_1px_4px_rgba(0,0,0,0.45)] min-[900px]:text-2xl">
            {tripTitle(trip)}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-white/[0.92] min-[900px]:text-[15px] [text-shadow:0_1px_3px_rgba(0,0,0,0.4)]">
            <span className="font-semibold text-white">📍 {trip.destination}</span>
            <span>🗓 {formatTripDates(trip.startDate, trip.endDate)}</span>
            <span>· {daysLabel}</span>
          </div>

          <div className="mt-auto flex flex-col gap-1 min-[900px]:gap-1.5">
            <div className="flex items-baseline justify-between text-sm text-white/[0.88] [text-shadow:0_1px_3px_rgba(0,0,0,0.4)]">
              <span>Days planned</span>
              <span className="font-bold text-teal-300">
                {plannedCount} / {dayCount} · {pct}%
              </span>
            </div>
            <div
              className="flex gap-1"
              role="group"
              aria-label={`Trip planning progress: ${plannedCount} of ${dayCount} days planned. Select a day to jump to it`}
            >
              {plannedDays.map((planned, i) => (
                <button
                  key={i}
                  type="button"
                  className="h-3 flex-1 cursor-pointer rounded-full border-none bg-white/[0.32] p-0 [transition:background_0.15s,transform_0.1s] hover:scale-y-[1.35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 data-[planned=true]:bg-teal-300"
                  data-planned={planned}
                  aria-label={`Day ${i + 1}${planned ? " — planned" : " — no stops yet"}`}
                  title={`Day ${i + 1}`}
                  onClick={() => onSelectDay(i)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
});
