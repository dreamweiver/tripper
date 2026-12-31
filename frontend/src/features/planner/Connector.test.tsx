import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Connector } from "./Connector";
import { useTripStore } from "../../stores/tripStore";

test("renders an insert button that fires onInsert", async () => {
  const onInsert = jest.fn();
  render(<Connector onInsert={onInsert} />);
  await userEvent.click(screen.getByRole("button", { name: /insert place here/i }));
  expect(onInsert).toHaveBeenCalled();
});

describe("with a routed leg", () => {
  beforeEach(() => {
    useTripStore.setState({ legModes: {} });
    global.fetch = jest
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ km: 8, carMinutes: 15 }) }) as never;
  });
  afterEach(() => jest.restoreAllMocks());

  const props = {
    onInsert: jest.fn(),
    from: { lat: 48.85, lon: 2.35 },
    to: { lat: 48.86, lon: 2.29 },
    fromId: "a",
    toId: "b",
  };

  test("shows travel time and lets the user pick a mode", async () => {
    render(<Connector {...props} />);
    await userEvent.click(screen.getByRole("button", { name: /change travel mode/i }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /walk/i }));
    expect(useTripStore.getState().legModes["a>b"]).toBe("walk");
  });

  test("does not persist a mode without stop ids", async () => {
    render(<Connector {...props} fromId={undefined} />);
    await userEvent.click(screen.getByRole("button", { name: /change travel mode/i }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /walk/i }));
    expect(useTripStore.getState().legModes).toEqual({});
  });
});
