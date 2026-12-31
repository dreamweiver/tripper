import { useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import type { DecoratedEvent } from "./hooks/usePlannerEvents";
import { useTripStore } from "../../stores/tripStore";
import { PlaceImage } from "./PlaceImage";
import { NotesList } from "./NotesList";
import { usePlaceDescription } from "./usePlaceDescription";
import { categoryLabel, categoryEmoji } from "./categoryImage";
import { mealEmoji } from "./mealMeta";

interface EventCardProps {
  event: DecoratedEvent;
  onEditNotes: (eventId: string) => void;
  onRemove: (eventId: string) => void;
}

// Wanderlog-style place card: text column on the left (title, meta, address,
// blurb, notes), a larger rounded thumbnail on the right.
export function EventCard({ event, onEditNotes, onRemove }: EventCardProps) {
  const setEventImage = useTripStore((s) => s.setEventImage);
  const setEventDescription = useTripStore((s) => s.setEventDescription);
  const [confirming, setConfirming] = useState(false);
  const label = categoryLabel(event.category);
  const description = usePlaceDescription(event.title, event.description, (text) =>
    setEventDescription(event.id, text),
  );
  return (
    <div className="relative flex items-start gap-4 rounded-[14px] border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-[box-shadow,border-color] duration-[120ms] hover:border-[#d7dde5] hover:shadow-[0_4px_14px_rgba(0,0,0,0.09)]">
      <button
        type="button"
        className="absolute right-1.5 top-1.5 z-[2] flex h-6 w-6 flex-none cursor-pointer items-center justify-center rounded-full border-none bg-white/85 text-xl leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label={`Remove ${event.title}`}
        onClick={() => setConfirming(true)}
      >
        ×
      </button>
      <div className="order-1 flex min-w-0 flex-1 flex-col gap-[3px]">
        <div className="flex items-start justify-between gap-2 pr-5">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <b className="text-lg font-semibold leading-[1.25]">{event.title}</b>
            {event.nameEn && (
              <span className="text-sm font-medium leading-[1.25] text-teal-700">
                {event.nameEn}
              </span>
            )}
          </span>
          {event.mealSlot && (
            <span className="mr-4 inline-flex flex-none items-center gap-1 whitespace-nowrap rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700">
              <span aria-hidden="true">{mealEmoji(event.mealSlot)}</span> {event.mealSlot}
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[15px] text-slate-500">
          {label && (
            <span className="inline-flex items-center gap-[3px] rounded-full bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-600">
              <span aria-hidden="true">{categoryEmoji(event.category)}</span> {label}
            </span>
          )}
          {event.time && <span className="font-semibold text-teal-700">{event.time}</span>}
          {event.openHours && <span className="opacity-80">Open {event.openHours}</span>}
        </div>
        {event.address && (
          <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[15px] text-slate-600">
            {event.address}
          </div>
        )}
        {description && (
          <p className="mt-0.5 line-clamp-2 text-[15px] leading-[1.4] text-slate-600">
            {description}
          </p>
        )}
        {event.outOfOrder && (
          <div className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[13px] text-amber-700">
            ⚠ earlier than the stop above
          </div>
        )}
        <NotesList notes={event.notes} onExpand={() => onEditNotes(event.id)} />
        {event.notes.length === 0 && (
          <button
            type="button"
            className="mt-1 cursor-pointer self-start border-none bg-transparent p-0 text-sm font-semibold text-teal-700 hover:underline"
            onClick={() => onEditNotes(event.id)}
          >
            ＋ note
          </button>
        )}
      </div>
      <PlaceImage
        title={event.title}
        cachedUrl={event.imageUrl}
        category={event.category}
        className="order-2 mt-[22px] h-20 w-20 flex-none sm:h-[104px] sm:w-[104px] rounded-[10px] bg-slate-100 object-cover"
        onResolved={(url) => setEventImage(event.id, url)}
      />
      <ConfirmDialog
        open={confirming}
        title="Remove this place?"
        description={`"${event.title}" will be removed from your itinerary.`}
        confirmLabel="Remove"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onRemove(event.id);
        }}
      />
    </div>
  );
}
