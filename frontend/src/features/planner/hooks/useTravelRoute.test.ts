import { renderHook, waitFor } from "@testing-library/react";
import { useTravelRoute } from "./useTravelRoute";
import { fetchRoute } from "../api";

jest.mock("../api");
const mocked = jest.mocked(fetchRoute);
const a = { lat: 48.85, lon: 2.35 };
const b = { lat: 48.86, lon: 2.29 };

afterEach(() => jest.resetAllMocks());

test("returns null without both coordinates", () => {
  const { result } = renderHook(() => useTravelRoute(a, undefined));
  expect(result.current).toBeNull();
});

test("uses the routed result once it arrives", async () => {
  mocked.mockResolvedValue({ km: 99, carMinutes: 77 });
  const { result } = renderHook(() => useTravelRoute(a, b));
  expect(result.current).not.toBeNull();
  await waitFor(() => expect(result.current).toEqual({ km: 99, carMinutes: 77 }));
});

test("keeps the straight-line estimate when routing fails", async () => {
  mocked.mockRejectedValue(new Error("down"));
  const { result } = renderHook(() => useTravelRoute(a, b));
  await waitFor(() => expect(mocked).toHaveBeenCalled());
  expect(result.current?.km).toBeGreaterThan(0);
});
