import { Plus, ChevronDown, Check } from "lucide-react";
import {
  autoMode,
  minutesForMode,
  formatKm,
  formatMinutes,
  TRAVEL_MODES,
  type TravelMode,
} from "@tripper/shared";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../components/ui/dropdown-menu";
import { useTripStore } from "../../stores/tripStore";
import { useTravelRoute } from "./hooks/useTravelRoute";

interface Coord {
  lat: number;
  lon: number;
}

interface ConnectorProps {
  onInsert: () => void;
  from?: Coord;
  to?: Coord;
  // Stop ids for the two ends of this leg, used to persist the chosen mode.
  fromId?: string;
  toId?: string;
}

const MODE_ICON: Record<TravelMode, string> = { walk: "🚶", cycle: "🚴", taxi: "🚕" };
const MODE_LABEL: Record<TravelMode, string> = { walk: "Walk", cycle: "Cycle", taxi: "Taxi" };

// Vertical link between two stops. Shows the quickest travel mode + time +
// distance (real road route via /api/route) when both endpoints have
// coordinates, with a small switcher to pick another mode (persisted per leg);
// otherwise a plain dashed line. Hovering this connector (a NAMED group, so it
// doesn't react to the surrounding layout's group) reveals the "+" to insert a
// place here.
export function Connector({ onInsert, from, to, fromId, toId }: ConnectorProps) {
  const route = useTravelRoute(from, to);
  const legKey = fromId && toId ? `${fromId}>${toId}` : undefined;
  const savedMode = useTripStore((s) => (legKey ? s.legModes[legKey] : undefined));
  const setLegMode = useTripStore((s) => s.setLegMode);
  const mode: TravelMode | null = route ? (savedMode ?? autoMode(route.km)) : null;

  const pickMode = (m: TravelMode) => {
    if (legKey) setLegMode(legKey, m);
  };

  return (
    <div className="group/leg relative flex min-h-[38px] items-center justify-start gap-1.5 py-1.5 pl-[calc(50%+18px)] [@media(hover:hover)_and_(min-width:900px)]:justify-center [@media(hover:hover)_and_(min-width:900px)]:pl-0">
      <span
        className="absolute inset-y-0 left-1/2 w-0 -translate-x-1/2 border-l-2 border-dashed border-slate-300"
        aria-hidden="true"
      />
      {route && mode && (
        <>
          {/* Pill fades on hover (revealing the "+"); the switcher stays
              visible so it's always reachable. */}
          <span
            className="relative z-[1] inline-flex items-center gap-1 rounded-full border border-[#eef2f6] bg-slate-50 px-2 py-0.5 text-[13px] text-slate-500 transition-opacity [@media(hover:hover)_and_(min-width:900px)]:group-hover/leg:opacity-0"
            title={`${MODE_LABEL[mode]} · ${formatMinutes(minutesForMode(mode, route))} · ${formatKm(route.km)}`}
          >
            <span aria-hidden="true">{MODE_ICON[mode]}</span>
            {formatMinutes(minutesForMode(mode, route))} · {formatKm(route.km)}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="relative z-[1] inline-flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300/70"
              aria-label="Change travel mode"
            >
              <ChevronDown className="h-3 w-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="min-w-[9rem]">
              {TRAVEL_MODES.map((m) => (
                <DropdownMenuItem
                  key={m}
                  onSelect={() => pickMode(m)}
                  className="justify-between gap-3"
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true">{MODE_ICON[m]}</span>
                    {MODE_LABEL[m]}
                    <span className="text-muted-foreground">
                      {formatMinutes(minutesForMode(m, route))}
                    </span>
                  </span>
                  {m === mode && <Check className="h-4 w-4 text-teal-700" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
      <button
        type="button"
        className="absolute left-1/2 top-1/2 z-[2] flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 [@media(hover:hover)_and_(min-width:900px)]:h-6 [@media(hover:hover)_and_(min-width:900px)]:w-6 items-center justify-center rounded-full border border-white/70 bg-gradient-to-b from-teal-400 to-teal-600 text-white [@media(hover:hover)_and_(min-width:900px)]:opacity-0 shadow-[0_2px_5px_rgba(13,148,136,0.45),inset_0_1px_1.5px_rgba(255,255,255,0.55),inset_0_-1px_2px_rgba(0,0,0,0.18)] outline-none transition-[opacity,transform,box-shadow] hover:scale-110 hover:from-teal-300 hover:to-teal-500 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-teal-300/70 active:scale-95 active:shadow-[0_1px_2px_rgba(13,148,136,0.4),inset_0_1px_3px_rgba(0,0,0,0.3)] [@media(hover:hover)_and_(min-width:900px)]:group-hover/leg:opacity-100"
        aria-label="Insert place here"
        onClick={onInsert}
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
