import { renderHook, waitFor } from "@testing-library/react";
import { useDestinationSearch } from "./useDestinationSearch";
import { fetchDestinations } from "./destinationsApi";

jest.mock("./destinationsApi");
const mocked = jest.mocked(fetchDestinations);

afterEach(() => jest.resetAllMocks());

test("does not query for short or disabled input", async () => {
  const { result } = renderHook(() => useDestinationSearch("pa", true));
  expect(result.current).toEqual({ results: [], loading: false });
  renderHook(() => useDestinationSearch("paris", false));
  expect(mocked).not.toHaveBeenCalled();
});

test("returns results after the debounce", async () => {
  mocked.mockResolvedValue([{ label: "Paris, France", lat: 1, lon: 2 }]);
  const { result } = renderHook(() => useDestinationSearch("paris", true));
  expect(result.current.loading).toBe(true);
  await waitFor(() => expect(result.current.results).toHaveLength(1));
  expect(result.current.loading).toBe(false);
});

test("falls back to an empty list when the lookup fails", async () => {
  mocked.mockRejectedValue(new Error("boom"));
  const { result } = renderHook(() => useDestinationSearch("paris", true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.results).toEqual([]);
});
