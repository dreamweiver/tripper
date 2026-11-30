import { tripTitle, type Trip } from "@tripper/shared";
import { formatTripDates } from "../trips/formatTripDates";
import { formatDayLabel } from "./formatDayLabel";
import { categoryLabel } from "./categoryImage";
import type { PlannerDay } from "./hooks/usePlannerEvents";

interface PrintItineraryProps {
  trip: Trip;
  days: PlannerDay[];
  className?: string;
}

// A simple, print-friendly rendering of the timeline (left side only — no map,
// no photos). Hidden on screen; the print stylesheet reveals it and hides the
// interactive planner so "Export PDF" (browser Print → Save as PDF) yields a
// clean, selectable-text document.
export function PrintItinerary({ trip, days, className }: PrintItineraryProps) {
  return (
    <div className={className}>
      <header className="mb-4">
        <h1 className="text-[22px] font-extrabold">{tripTitle(trip)}</h1>
        <p className="mt-1 text-[13px] text-[#444]">
          {trip.destination} · {formatTripDates(trip.startDate, trip.endDate)} · {days.length} days
        </p>
      </header>
      {days.map((day) => (
        <section key={day.dayIndex} className="mb-[14px]">
          <h2 className="mb-1.5 border-b border-[#ddd] pb-[3px] text-[15px] font-bold">
            Day {day.dayIndex + 1} — {formatDayLabel(trip.startDate, day.dayIndex)}
          </h2>
          {day.events.length === 0 ? (
            <p className="m-0 text-[13px] text-[#888]">Nothing planned yet.</p>
          ) : (
            <ol className="m-0 list-none p-0">
              {day.events.map((e) => {
                const label = categoryLabel(e.category);
                return (
                  <li key={e.id} className="flex gap-2.5 py-1">
                    {e.time && (
                      <span className="w-[52px] flex-none text-[13px] font-semibold text-teal-600">
                        {e.time}
                      </span>
                    )}
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm">
                        {e.title}
                        {e.nameEn && e.nameEn !== e.title && (
                          <span className="text-teal-600"> · {e.nameEn}</span>
                        )}
                        {label && <span className="text-[#666]"> — {label}</span>}
                      </span>
                      {e.address && <span className="text-xs text-[#777]">{e.address}</span>}
                      {e.notes.length > 0 && (
                        <ul className="mt-0.5 pl-[18px] text-xs text-[#555]">
                          {e.notes.map((note, i) => (
                            <li key={i}>{note}</li>
                          ))}
                        </ul>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
