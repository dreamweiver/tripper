import { render, screen, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import type { Trip } from "@tripper/shared";
import { PlannerScreen } from "./PlannerScreen";
import { EditTripModal } from "./EditTripModal";
import { useTripStore } from "../../stores/tripStore";
import { usePlannerEvents } from "./hooks/usePlannerEvents";

beforeEach(() => {
  useTripStore.setState({ trips: [], events: [] });
  global.fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => [] }) as unknown as typeof fetch;
});
afterEach(() => jest.restoreAllMocks());

// Repro for the queued "edit trip dates doesn't propagate" bug.
test("TripSummary header follows a setTripDates change", async () => {
  const trip = useTripStore.getState().addTrip({
    destination: "Paris",
    name: "",
    startDate: "2999-08-12",
    endDate: "2999-08-14", // 3 days
  });

  render(
    <MemoryRouter initialEntries={[`/trips/${trip.id}`]}>
      <Routes>
        <Route path="/trips/:id" element={<PlannerScreen />} />
      </Routes>
    </MemoryRouter>,
  );

  // Initial: 3 days, Aug 12 – Aug 14. (Dates also appear in PrintItinerary, hence All.)
  expect(await screen.findAllByText(/Aug 12 – Aug 14, 2999/)).not.toHaveLength(0);
  expect(screen.getAllByText(/· 3 days/).length).toBeGreaterThan(0);

  // Edit the dates (what EditTripModal's "Save dates" ultimately calls).
  act(() => {
    useTripStore.getState().setTripDates(trip.id, "2999-08-12", "2999-08-16"); // 5 days
  });

  expect(await screen.findAllByText(/Aug 12 – Aug 16, 2999/)).not.toHaveLength(0);
  expect(screen.getAllByText(/· 5 days/).length).toBeGreaterThan(0);
});

// Harness mirroring PlannerScreen: reads the trip reactively and feeds the modal.
function ModalHarness({ tripId }: { tripId: string }) {
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId));
  const days = usePlannerEvents(trip?.id ?? "", 0);
  const [open] = useState(true);
  if (!trip) return null;
  return (
    <EditTripModal
      trip={trip as Trip}
      days={days}
      open={open}
      onClose={() => {}}
      onSaved={() => {}}
    />
  );
}

test("EditTripModal calendar day-count follows a setTripDates change", async () => {
  const trip = useTripStore.getState().addTrip({
    destination: "Paris",
    name: "",
    startDate: "2999-08-12",
    endDate: "2999-08-14", // 3 days
  });

  render(<ModalHarness tripId={trip.id} />);

  expect(await screen.findByText(/3 days selected/)).toBeInTheDocument();

  act(() => {
    useTripStore.getState().setTripDates(trip.id, "2999-08-12", "2999-08-16"); // 5 days
  });

  expect(await screen.findByText(/5 days selected/)).toBeInTheDocument();
});
