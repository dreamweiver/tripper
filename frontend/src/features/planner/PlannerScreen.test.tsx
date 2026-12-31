import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { PlannerScreen } from "./PlannerScreen";
import { useTripStore } from "../../stores/tripStore";

beforeEach(() => {
  useTripStore.setState({ trips: [], events: [] });
  global.fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => [] }) as unknown as typeof fetch;
});
afterEach(() => jest.restoreAllMocks());

function renderAt(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/trips/${id}`]}>
      <Routes>
        <Route path="/trips/:id" element={<PlannerScreen />} />
      </Routes>
    </MemoryRouter>,
  );
}

test("seeds meals for the trip and renders day headers", async () => {
  const trip = useTripStore.getState().addTrip({
    destination: "Paris",
    name: "",
    startDate: "2999-08-12",
    endDate: "2999-08-13",
  });
  renderAt(trip.id);
  expect(await screen.findByText(/DAY 1/)).toBeInTheDocument();
  expect(screen.getByText(/DAY 2/)).toBeInTheDocument();
  await waitFor(() => {
    expect(useTripStore.getState().events.filter((e) => e.kind === "meal")).toHaveLength(6);
  });
});

test("shows a not-found message for an unknown trip", () => {
  renderAt("missing");
  expect(screen.getByText(/trip not found/i)).toBeInTheDocument();
});

describe("with a trip", () => {
  const setup = () => {
    const trip = useTripStore.getState().addTrip({
      destination: "Paris",
      name: "Spring",
      startDate: "2999-08-12",
      endDate: "2999-08-13",
    });
    renderAt(trip.id);
  };

  test("sets the document title from the trip", async () => {
    setup();
    await screen.findByText(/DAY 1/);
    expect(document.title).toMatch(/Spring/);
  });

  test("selecting a day from the progress bar scrolls it into view", async () => {
    const scroll = jest.fn();
    Element.prototype.scrollIntoView = scroll;
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    setup();
    await screen.findByText(/DAY 1/);
    await userEvent.click(screen.getByRole("button", { name: /^Day 2/ }));
    expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ block: "start" }));
  });

  test("collapses the open day when its header is toggled", async () => {
    setup();
    await screen.findByText(/DAY 1/);
    const header = screen.getAllByRole("button", { expanded: true })[0]!;
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
  });

  test("export prints the itinerary", async () => {
    window.print = jest.fn();
    setup();
    await screen.findByText(/DAY 1/);
    await userEvent.click(screen.getByRole("button", { name: /trip options/i }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /export|print/i }));
    expect(window.print).toHaveBeenCalled();
  });

  test("plots stops with coordinates and tolerates those without", async () => {
    const trip = useTripStore.getState().addTrip({
      destination: "Paris",
      name: "Spring",
      startDate: "2999-08-12",
      endDate: "2999-08-13",
    });
    const add = useTripStore.getState().addEvent;
    add({
      tripId: trip.id,
      dayIndex: 0,
      kind: "place",
      notes: [],
      title: "Louvre",
      nameEn: "Louvre Museum",
      category: "tourism",
      imageUrl: "https://img/louvre.jpg",
      lat: 48.86,
      lon: 2.34,
    } as never);
    add({ tripId: trip.id, dayIndex: 0, kind: "place", notes: [], title: "Mystery stop" } as never);
    renderAt(trip.id);
    expect(await screen.findAllByText("Louvre")).not.toHaveLength(0);
    expect(screen.getAllByText("Mystery stop").length).toBeGreaterThan(0);
  });
});
