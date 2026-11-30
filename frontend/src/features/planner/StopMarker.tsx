interface StopMarkerProps {
  // Numbered pin for a real place stop; meals render a muted dot instead.
  number?: number;
}

export function StopMarker({ number }: StopMarkerProps) {
  return (
    <span
      className={
        number === undefined
          ? "relative z-[1] mt-[11px] h-3 w-3 rounded-full bg-slate-300 shadow-[0_0_0_3px_#fff]"
          : "relative z-[1] mt-1 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white shadow-[0_0_0_3px_#fff]"
      }
      aria-hidden="true"
    >
      {number}
    </span>
  );
}
