import { cn } from "../../lib/utils";

interface DayHeaderProps {
  dayIndex: number;
  date: string; // preformatted display string e.g. "WED AUG 12"
  weekend: boolean;
  stopCount: number;
  expanded: boolean;
  onToggle: () => void;
}

export function DayHeader({
  dayIndex,
  date,
  weekend,
  stopCount,
  expanded,
  onToggle,
}: DayHeaderProps) {
  const stops = stopCount === 1 ? "1 stop" : `${stopCount} stops`;
  return (
    <button
      type="button"
      className={cn(
        "group mb-2.5 mt-4 flex w-full cursor-pointer items-center gap-2 rounded-xl text-left text-[15px] uppercase tracking-[0.05em] text-slate-700 transition-[box-shadow,transform,border-color] duration-[140ms] [font-family:inherit]",
        // Expanded headers flatten (their day content follows directly beneath);
        // collapsed ones read as raised, tappable cards.
        expanded
          ? "border border-transparent bg-transparent px-0 py-1.5 shadow-none hover:border-slate-300"
          : weekend
            ? // Weekend cards get a warm amber accent + inset bar to stand out.
              "border border-amber-200 bg-amber-50 px-3.5 py-3 shadow-[inset_3px_0_0_#f59e0b,0_3px_10px_rgba(0,0,0,0.1)] hover:-translate-y-px hover:border-amber-300 hover:shadow-[inset_3px_0_0_#f59e0b,0_6px_16px_rgba(0,0,0,0.12)]"
            : "border border-slate-200 bg-white px-3.5 py-3 shadow-[0_3px_10px_rgba(0,0,0,0.1)] hover:-translate-y-px hover:border-slate-300 hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)]",
      )}
      data-open={expanded}
      data-weekend={weekend}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <span
        className="inline-block flex-none transition-transform duration-150 data-[open=false]:-rotate-90"
        data-open={expanded}
        aria-hidden="true"
      >
        ▾
      </span>
      <span className="flex-1 font-bold group-data-[open=true]:text-base">
        DAY {dayIndex + 1} · {date} · {stops}
      </span>
      {weekend && (
        <span className="flex-none rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold normal-case tracking-[0.04em] text-amber-700">
          Weekend
        </span>
      )}
    </button>
  );
}
