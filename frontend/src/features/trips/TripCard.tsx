import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { tripTitle, tripDayCount, type Trip } from "@tripper/shared";
import { Button } from "../../components/ui/button";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { formatTripDates } from "./formatTripDates";
import { useDestinationImage } from "./useDestinationImage";
import genericTrip from "../../assets/generic-trip.svg";

interface TripCardProps {
  trip: Trip;
  onDelete: (id: string) => void;
}

export function TripCard({ trip, onDelete }: TripCardProps) {
  const days = tripDayCount(trip.startDate, trip.endDate);
  const image = useDestinationImage(trip);
  const title = tripTitle(trip);
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="flex items-start justify-between gap-3 rounded-lg border bg-background p-4">
      <Link
        to={`/trips/${trip.id}`}
        className="flex min-w-0 flex-1 items-start gap-3 text-inherit no-underline"
      >
        <img
          className="h-16 w-16 flex-shrink-0 rounded-md bg-muted object-cover"
          src={image.src}
          alt=""
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = genericTrip;
          }}
        />
        <div className="min-w-0 flex-1">
          <h2 className="mb-1 text-base font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{trip.destination}</p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">
              {formatTripDates(trip.startDate, trip.endDate)}
            </p>
            <span className="rounded-full bg-teal-muted px-2 py-0.5 text-xs font-semibold text-teal-800">
              {days} {days === 1 ? "day" : "days"}
            </span>
          </div>
        </div>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${title}`}
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete this trip?"
        description={`"${title}" and its entire itinerary will be permanently deleted.`}
        confirmLabel="Delete trip"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onDelete(trip.id);
        }}
      />
    </article>
  );
}
