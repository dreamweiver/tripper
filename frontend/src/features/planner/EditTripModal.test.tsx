import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Trip } from "@tripper/shared";
import { EditTripModal } from "./EditTripModal";
import { useTripStore } from "../../stores/tripStore";
import { usePlannerEvents } from "./hooks/usePlannerEvents";

function Harness({ tripId, onSaved = () => {} }: { tripId: string; onSaved?: () => void }) {
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId));
  const days = usePlannerEvents(trip?.id ?? "", 3);
  if (!trip) return null;
  return (
    <EditTripModal trip={trip as Trip} days={days} open onClose={() => {}} onSaved={onSaved} />
  );
}

afterEach(() => jest.useRealTimers());

function seed(withStops: boolean) {
  useTripStore.setState({ trips: [], events: [] });
  const trip = useTripStore.getState().addTrip({
    destination: "Paris",
    name: "",
    startDate: "2999-08-12",
    endDate: "2999-08-14",
  });
  if (withStops) {
    useTripStore.getState().addEvent({
      tripId: trip.id,
      dayIndex: 2,
      kind: "place",
      title: "Louvre",
    } as never);
  }
  return trip;
}

test("deleting an empty day removes it immediately", async () => {
  const trip = seed(false);
  render(<Harness tripId={trip.id} />);
  await userEvent.click(screen.getByRole("button", { name: "Delete day 2" }));
  expect(useTripStore.getState().trips[0]!.endDate).toBe("2999-08-13");
});

test("deleting a day with stops asks for confirmation and can be cancelled", async () => {
  const trip = seed(true);
  render(<Harness tripId={trip.id} />);
  await userEvent.click(screen.getByRole("button", { name: "Delete day 3" }));
  expect(screen.getByText("Delete 1?")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByText("Delete 1?")).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Delete day 3" }));
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(useTripStore.getState().events.filter((e) => e.kind === "place")).toHaveLength(0);
});

test("shrinking the range warns about dropped stops and saves", async () => {
  const trip = seed(true);
  const onSaved = jest.fn();
  jest.useFakeTimers({
    now: new Date(2999, 7, 1),
    doNotFake: [
      "setTimeout",
      "setInterval",
      "queueMicrotask",
      "nextTick",
      "setImmediate",
      "requestAnimationFrame",
      "cancelAnimationFrame",
    ],
  });
  render(<Harness tripId={trip.id} onSaved={onSaved} />);
  expect(screen.getByRole("button", { name: "Save dates" })).toBeDisabled();

  // A fresh range: click the start, then an earlier end.
  await userEvent.click(screen.getByRole("button", { name: /^12 / }));
  await userEvent.click(screen.getByRole("button", { name: /^13 / }));

  expect(screen.getByRole("alert")).toHaveTextContent(/Day 3/);
  await userEvent.click(screen.getByRole("button", { name: "Save anyway" }));
  expect(onSaved).toHaveBeenCalled();
  expect(useTripStore.getState().trips[0]!.endDate).toBe("2999-08-13");
});
