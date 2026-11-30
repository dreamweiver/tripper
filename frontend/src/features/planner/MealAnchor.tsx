import type { TimelineEvent } from "@tripper/shared";
import { mealEmoji } from "./mealMeta";

interface MealAnchorProps {
  event: TimelineEvent;
  onAddEatery: (eventId: string) => void;
}

export function MealAnchor({ event, onAddEatery }: MealAnchorProps) {
  const emoji = mealEmoji(event.title);
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between gap-2 rounded-xl bg-orange-50 px-3 py-2.5 text-base text-orange-800 transition-colors hover:bg-orange-100"
      onClick={() => onAddEatery(event.id)}
    >
      <span className="font-semibold">
        <span aria-hidden="true">{emoji}</span> {event.title} · {event.time}
      </span>
      <span className="text-sm text-orange-700 opacity-[0.85]">+ add an eatery</span>
    </button>
  );
}
