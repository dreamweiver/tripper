import { useState, type ReactNode } from "react";
import { CalendarDays, Map as MapIcon } from "lucide-react";

interface PlannerLayoutProps {
  timeline: ReactNode;
  map: ReactNode;
}

// Single responsive shell. On wide screens CSS shows timeline + map side by
// side and hides the tabs; on narrow screens the tabs switch between them.
// Both panels are always in the DOM; the active tab drives visibility on narrow
// screens via a data attribute (group-data variants gated to <900px), while the
// wide-screen breakpoint always shows both.
export function PlannerLayout({ timeline, map }: PlannerLayoutProps) {
  const [tab, setTab] = useState<"timeline" | "map">("timeline");
  return (
    <div className="group flex h-full flex-col" data-active={tab}>
      <div className="px-4 py-2 min-[480px]:px-5 min-[900px]:hidden">
        <div
          className="flex gap-1 rounded-2xl border border-white/70 bg-white/50 p-1 shadow-sm backdrop-blur-md"
          role="tablist"
          aria-label="Planner view"
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            const next = tab === "timeline" ? "map" : "timeline";
            setTab(next);
            document.getElementById(`planner-tab-${next}`)?.focus();
          }}
        >
          {(["timeline", "map"] as const).map((t) => {
            const Icon = t === "timeline" ? CalendarDays : MapIcon;
            return (
              <button
                key={t}
                id={`planner-tab-${t}`}
                type="button"
                role="tab"
                aria-selected={tab === t}
                aria-controls={`planner-panel-${t}`}
                tabIndex={tab === t ? 0 : -1}
                className={
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1 " +
                  (tab === t
                    ? "border-teal-200 bg-gradient-to-b from-teal-100 to-teal-200/80 text-teal-900 shadow-sm"
                    : "border-transparent text-slate-600 hover:bg-white/60")
                }
                onClick={() => setTab(t)}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {t === "timeline" ? "Timeline" : "Map"}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <div
          className="flex-[1.2] overflow-auto bg-background px-4 pb-5 pt-0 group-data-[active=map]:hidden min-[480px]:px-7 min-[900px]:px-12 min-[900px]:pb-7 min-[900px]:group-data-[active=map]:block"
          id="planner-panel-timeline"
          role="tabpanel"
          aria-label="Timeline"
          data-panel="timeline"
        >
          {timeline}
        </div>
        <div
          className="relative flex flex-1 items-center justify-center bg-[#eef3f7] text-[#8aa] group-data-[active=timeline]:hidden min-[900px]:group-data-[active=timeline]:flex"
          id="planner-panel-map"
          role="tabpanel"
          aria-label="Map"
          data-panel="map"
        >
          {map}
        </div>
      </div>
    </div>
  );
}
