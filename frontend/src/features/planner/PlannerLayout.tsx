import { useState, type ReactNode } from "react";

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
      <div
        className="flex gap-3 border-b border-slate-200 bg-slate-100 px-4 py-3 min-[480px]:gap-4 min-[480px]:px-5 min-[900px]:hidden"
        role="tablist"
        aria-label="Planner view"
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          const next = tab === "timeline" ? "map" : "timeline";
          setTab(next);
          document.getElementById(`planner-tab-${next}`)?.focus();
        }}
      >
        {(["timeline", "map"] as const).map((t) => (
          <button
            key={t}
            id={`planner-tab-${t}`}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-controls={`planner-panel-${t}`}
            tabIndex={tab === t ? 0 : -1}
            className={
              "flex-1 cursor-pointer rounded-md px-3 py-1 text-center text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 " +
              (tab === t
                ? "translate-y-px bg-teal-700 text-white shadow-[inset_0_1px_3px_rgba(0,0,0,0.25)]"
                : "bg-white text-slate-700 shadow-[0_2px_0_#cbd5e1,0_3px_5px_rgba(0,0,0,0.15)] hover:-translate-y-px hover:shadow-[0_3px_0_#cbd5e1,0_4px_6px_rgba(0,0,0,0.18)] active:translate-y-px active:shadow-[0_1px_0_#cbd5e1]")
            }
            onClick={() => setTab(t)}
          >
            {t === "timeline" ? "Timeline" : "Map"}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1">
        <div
          className="flex-[1.2] overflow-auto px-4 pb-5 pt-0 group-data-[active=map]:hidden min-[480px]:px-7 min-[900px]:px-12 min-[900px]:pb-7 min-[900px]:group-data-[active=map]:block"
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
