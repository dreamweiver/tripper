import { useState } from "react";
import type { TripInput } from "@tripper/shared";
import { useTripStore } from "../../stores/tripStore";
import { Button } from "../../components/ui/button";
import { TripList } from "./TripList";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { CreateTripDialog } from "./CreateTripDialog";

export function TripListScreen() {
  const trips = useTripStore((s) => s.trips);
  const addTrip = useTripStore((s) => s.addTrip);
  const removeTrip = useTripStore((s) => s.removeTrip);
  const [dialogOpen, setDialogOpen] = useState(false);
  useDocumentTitle("Your trips · Tripper");

  const handleSubmit = (input: TripInput) => {
    addTrip(input);
    setDialogOpen(false);
  };

  return (
    <div className="mx-auto max-w-[640px] p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your trips</h1>
        <Button onClick={() => setDialogOpen(true)}>New trip</Button>
      </header>

      <TripList trips={trips} onCreate={() => setDialogOpen(true)} onDelete={removeTrip} />

      <CreateTripDialog open={dialogOpen} onOpenChange={setDialogOpen} onSubmit={handleSubmit} />
    </div>
  );
}
