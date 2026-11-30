import { Plus } from "lucide-react";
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
// coordinates; otherwise a plain dashed line. Hovering this connector (a NAMED
// group, so it doesn't react to the surrounding layout's group) hides the pill
// and reveals the "+" to insert a place here.
export function Connector({ onInsert, from, to }: ConnectorProps) {
  const leg = useTravelLeg(from, to);
  return (
    <div className="group/leg relative flex min-h-[38px] items-center justify-center gap-2.5 py-1.5">
      <span
        className="absolute inset-y-0 left-1/2 w-0 -translate-x-1/2 border-l-2 border-dashed border-slate-300"
        aria-hidden="true"
      />
      {leg && (
        <span
          className="relative z-[1] inline-flex items-center gap-1 rounded-full border border-[#eef2f6] bg-slate-50 px-2 py-0.5 text-[13px] text-slate-500 transition-opacity group-hover/leg:opacity-0"
          title={`${MODE_LABEL[leg.mode]} · ${formatMinutes(leg.minutes)} · ${formatKm(leg.km)}`}
        >
          <span aria-hidden="true">{MODE_ICON[leg.mode]}</span>
          {formatMinutes(leg.minutes)} · {formatKm(leg.km)}
        </span>
      )}
      <button
        type="button"
        className="absolute left-1/2 top-1/2 z-[2] flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-gradient-to-b from-teal-400 to-teal-600 text-white opacity-0 shadow-[0_2px_5px_rgba(13,148,136,0.45),inset_0_1px_1.5px_rgba(255,255,255,0.55),inset_0_-1px_2px_rgba(0,0,0,0.18)] outline-none transition-[opacity,transform,box-shadow] hover:scale-110 hover:from-teal-300 hover:to-teal-500 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-teal-300/70 active:scale-95 active:shadow-[0_1px_2px_rgba(13,148,136,0.4),inset_0_1px_3px_rgba(0,0,0,0.3)] group-hover/leg:opacity-100"
        aria-label="Insert place here"
        onClick={onInsert}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
