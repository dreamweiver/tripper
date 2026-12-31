import { act, fireEvent, render, screen } from "@testing-library/react";
import { FeatureCarousel } from "./FeatureCarousel";
import { FEATURES } from "./features";

const track = () => screen.getByTestId("carousel-track");
const dots = () => screen.getAllByRole("button");

// jsdom has no PointerEvent, so clientX would be dropped from pointer events.
beforeAll(() => {
  window.PointerEvent ??= class extends MouseEvent {} as unknown as typeof PointerEvent;
});

beforeEach(() => {
  jest.useFakeTimers();
  jest
    .spyOn(window, "requestAnimationFrame")
    .mockImplementation((cb) => (cb(0), 0) as unknown as number);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const swipe = (from: number, to: number) => {
  fireEvent.pointerDown(screen.getByRole("region"), { clientX: from });
  fireEvent.pointerUp(screen.getByRole("region"), { clientX: to });
};

test("shows one dot per feature and starts on the first", () => {
  render(<FeatureCarousel />);
  expect(dots()).toHaveLength(FEATURES.length);
  expect(dots()[0]).toHaveAttribute("aria-current", "true");
  expect(track().style.transform).toBe("translateX(-0%)");
});

function mockMedia(matching: string[]) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: matching.includes(query),
  })) as unknown as typeof window.matchMedia;
}
const WIDE = "(min-width: 900px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const tick = () =>
  act(() => {
    jest.advanceTimersByTime(2600);
  });

describe("autoplay", () => {
  afterEach(() => {
    // @ts-expect-error restore jsdom default (no matchMedia)
    delete window.matchMedia;
  });

  test("advances on wide screens", () => {
    mockMedia([WIDE]);
    render(<FeatureCarousel />);
    tick();
    expect(dots()[1]).toHaveAttribute("aria-current", "true");
  });

  test("does not advance on small screens", () => {
    mockMedia([]);
    render(<FeatureCarousel />);
    tick();
    expect(dots()[0]).toHaveAttribute("aria-current", "true");
  });

  test("does not advance when reduced motion is preferred", () => {
    mockMedia([WIDE, REDUCED]);
    render(<FeatureCarousel />);
    tick();
    expect(dots()[0]).toHaveAttribute("aria-current", "true");
  });

  test("pauses on hover and focus, resumes afterwards", () => {
    mockMedia([WIDE]);
    render(<FeatureCarousel />);
    const region = screen.getByRole("region");
    fireEvent.mouseEnter(region);
    tick();
    expect(dots()[0]).toHaveAttribute("aria-current", "true");
    fireEvent.mouseLeave(region);
    tick();
    expect(dots()[1]).toHaveAttribute("aria-current", "true");
    fireEvent.focus(region);
    tick();
    expect(dots()[1]).toHaveAttribute("aria-current", "true");
    fireEvent.blur(region);
  });
});

test("a dot jumps to that feature", () => {
  render(<FeatureCarousel />);
  fireEvent.click(screen.getByRole("button", { name: "Show Map view" }));
  expect(screen.getByRole("button", { name: "Show Map view" })).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("swiping left advances and swiping right goes back", () => {
  render(<FeatureCarousel />);
  swipe(200, 100);
  expect(dots()[1]).toHaveAttribute("aria-current", "true");
  swipe(100, 200);
  expect(dots()[0]).toHaveAttribute("aria-current", "true");
});

test("ignores short drags", () => {
  render(<FeatureCarousel />);
  swipe(100, 90);
  expect(dots()[0]).toHaveAttribute("aria-current", "true");
});

test("swiping right on the first card loops to the last", () => {
  render(<FeatureCarousel />);
  swipe(100, 200);
  expect(dots()[FEATURES.length - 1]).toHaveAttribute("aria-current", "true");
});

test("swiping left past the last card loops to the first after the transition", () => {
  render(<FeatureCarousel />);
  fireEvent.click(dots()[FEATURES.length - 1]!);
  swipe(200, 100);
  fireEvent.transitionEnd(track());
  expect(dots()[0]).toHaveAttribute("aria-current", "true");
  expect(track().style.transform).toBe("translateX(-0%)");
});
