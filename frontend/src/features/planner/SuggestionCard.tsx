import { PlaceImage } from "./PlaceImage";

export interface SuggestionItem {
  title: string;
  nameEn?: string;
  category: string;
  distance?: number;
  address?: string;
  lat: number;
  lon: number;
}

interface SuggestionCardProps {
  item: SuggestionItem;
  onAdd: (item: SuggestionItem) => void;
}

export function SuggestionCard({ item, onAdd }: SuggestionCardProps) {
  const meta = [item.category, item.distance !== undefined ? `${item.distance} m` : null]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="basis-[170px] flex-none overflow-hidden rounded-[10px] border border-[#ddd] p-2">
      <PlaceImage
        title={item.title}
        category={item.category}
        className="h-24 w-full object-cover"
      />
      <div className="truncate text-[15px] font-semibold">{item.title}</div>
      {item.nameEn && (
        <div className="truncate text-[13px] font-medium text-teal-600">{item.nameEn}</div>
      )}
      <div className="mb-1.5 mt-0.5 text-[13px] opacity-[0.65]">{meta}</div>
      <button type="button" onClick={() => onAdd(item)}>
        + Add
      </button>
    </div>
  );
}
