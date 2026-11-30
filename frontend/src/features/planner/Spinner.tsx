interface SpinnerProps {
  label?: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <div
      className="flex flex-col items-center gap-2.5 py-7 text-[15px] text-slate-500"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-[34px] w-[34px] animate-spin rounded-full border-[3px] border-slate-200 border-t-teal-600"
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </div>
  );
}
