import { PlaceImage } from "./PlaceImage";
import { categoryEmoji, categoryLabel } from "./categoryImage";
import { placeNames } from "./placeNames";
import type { MapStop } from "./TripMap";

// Popup card for a map marker, mirroring the planner card's category chip +
// photo/icon thumbnail. English-first (locale support is a later phase): show
// the English name as the primary label, falling back to the local name only
// when OSM has no English equivalent, with the local name kept as a muted
// subtitle for reference. The English title also drives a better photo lookup.
export function MapStopPopup({ stop }: { stop: MapStop }) {
  const { primary, local } = placeNames(stop.title, stop.nameEn);
  const label = categoryLabel(stop.category);
  return (
    <div className="flex min-w-[180px] items-center gap-2.5">
      <PlaceImage
        title={primary}
        cachedUrl={stop.imageUrl}
        category={stop.category}
        className="h-14 w-14 flex-none rounded-lg bg-slate-100 object-cover"
      />
      <div className="flex min-w-0 flex-col gap-[3px]">
        <div className="text-[15px] font-bold leading-[1.2] text-[#1a1a1a]">{primary}</div>
        {local && <div className="text-xs text-[#8a8a8a]">{local}</div>}
        {label && (
          <span className="mt-px inline-flex items-center gap-[3px] self-start rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            <span aria-hidden="true">{categoryEmoji(stop.category)}</span> {label}
          </span>
        )}
      </div>
    </div>
  );
}
