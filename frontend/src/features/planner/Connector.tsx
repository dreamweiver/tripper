import { formatKm, formatMinutes, type TravelMode } from "@tripper/shared";
import { useTravelLeg } from "./hooks/useTravelLeg";

interface Coord {
  lat: number;
  lon: number;
}

interface ConnectorProps {
  onInsert: () => void;
  from?: Coord;
  to?: Coord;
}

const MODE_ICON: Record<TravelMode, string> = { walk: "🚶", taxi: "🚕" };
const MODE_LABEL: Record<TravelMode, string> = { walk: "Walk", taxi: "Taxi" };

// Vertical link between two stops. Shows the quickest travel mode + time +
// distance (real road route via /api/route) when both endpoints have
// coordinates; otherwise a plain dashed line. The hover "+" (always in the DOM
// for accessibility) inserts a place here.
export function Connector({ onInsert, from, to }: ConnectorProps) {
  const leg = useTravelLeg(from, to);
  return (
    <div className="group relative flex min-h-[38px] items-center justify-center gap-2.5 py-1.5">
      <span
        className="absolute inset-y-0 left-1/2 w-0 -translate-x-1/2 border-l-2 border-dashed border-slate-300"
        aria-hidden="true"
      />
      {leg && (
        <span
          className="relative z-[1] inline-flex items-center gap-1 rounded-full border border-[#eef2f6] bg-slate-50 px-2 py-0.5 text-[13px] text-slate-500 transition-opacity group-hover:opacity-0"
          title={`${MODE_LABEL[leg.mode]} · ${formatMinutes(leg.minutes)} · ${formatKm(leg.km)}`}
        >
          <span aria-hidden="true">{MODE_ICON[leg.mode]}</span>
          {formatMinutes(leg.minutes)} · {formatKm(leg.km)}
        </span>
      )}
      <button
        type="button"
        className="absolute left-1/2 top-1/2 z-[2] flex h-[22px] w-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-teal-600 leading-none text-white opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
        aria-label="Insert place here"
        onClick={onInsert}
      >
        +
      </button>
    </div>
  );
}
