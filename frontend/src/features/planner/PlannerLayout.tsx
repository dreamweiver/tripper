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
      <div className="flex border-b border-[#ccc] text-xs min-[900px]:hidden" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "timeline"}
          className={
            tab === "timeline"
              ? "border-b-2 border-teal-600 font-semibold"
              : "flex-1 cursor-pointer p-1.5 text-center"
          }
          onClick={() => setTab("timeline")}
        >
          Timeline
        </button>
        <button
          role="tab"
          aria-selected={tab === "map"}
          className={
            tab === "map"
              ? "border-b-2 border-teal-600 font-semibold"
              : "flex-1 cursor-pointer p-1.5 text-center"
          }
          onClick={() => setTab("map")}
        >
          Map
        </button>
      </div>
      <div className="flex min-h-0 flex-1">
        <div
          className="flex-[1.2] overflow-auto px-7 py-5 max-[899px]:group-data-[active=map]:hidden min-[900px]:px-12 min-[900px]:py-7"
          data-panel="timeline"
        >
          {timeline}
        </div>
        <div
          className="relative flex flex-1 items-center justify-center bg-[#eef3f7] text-[#8aa] max-[899px]:group-data-[active=timeline]:hidden"
          data-panel="map"
        >
          {map}
        </div>
      </div>
    </div>
  );
}
