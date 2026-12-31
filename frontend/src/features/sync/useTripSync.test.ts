import { act, renderHook } from "@testing-library/react";
import { useTripSync } from "./useTripSync";
import { syncOnce } from "./syncer";
import { useTripStore } from "../../stores/tripStore";

const auth = { userId: "u1" as string | null, getToken: async () => "tok" };
jest.mock("@clerk/react", () => ({ useAuth: () => auth }));
jest.mock("./syncer", () => ({ syncOnce: jest.fn() }));
const sync = syncOnce as jest.Mock;

beforeEach(() => {
  jest.useFakeTimers();
  sync.mockReset().mockResolvedValue(undefined);
  auth.userId = "u1";
});
afterEach(() => jest.useRealTimers());

test("does not sync while signed out", () => {
  auth.userId = null;
  renderHook(() => useTripSync());
  expect(sync).not.toHaveBeenCalled();
});

test("pulls on sign-in, then pushes shortly after a change", async () => {
  renderHook(() => useTripSync());
  expect(sync).toHaveBeenCalledTimes(1);
  expect(sync.mock.calls[0]![0].pull).toBe(true);

  await act(async () => {
    useTripStore.setState({ trips: [] });
    jest.advanceTimersByTime(1600);
  });
  expect(sync).toHaveBeenCalledTimes(2);
  expect(sync.mock.calls[1]![0].pull).toBe(false);
});

test("pulls again when the tab becomes visible", async () => {
  renderHook(() => useTripSync());
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(sync).toHaveBeenCalledTimes(2);
});

test("survives a failed sync and re-runs one that was requested meanwhile", async () => {
  let release!: () => void;
  sync.mockImplementationOnce(() => new Promise<void>((r) => (release = r)));
  sync.mockRejectedValueOnce(new Error("offline"));
  renderHook(() => useTripSync());
  await act(async () => {
    window.dispatchEvent(new Event("online"));
    jest.advanceTimersByTime(1600); // fires while the first run is still pending
  });
  await act(async () => release());
  expect(sync).toHaveBeenCalledTimes(2);
});

test("stops listening on unmount", async () => {
  const { unmount } = renderHook(() => useTripSync());
  unmount();
  await act(async () => {
    useTripStore.setState({ trips: [] });
    jest.advanceTimersByTime(2000);
  });
  expect(sync).toHaveBeenCalledTimes(1);
});
