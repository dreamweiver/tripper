import { render } from "@testing-library/react";
import { TravelBackdrop } from "./TravelBackdrop";

test("is decorative: hidden from assistive tech and non-interactive", () => {
  const { container } = render(<TravelBackdrop />);
  const root = container.firstElementChild as HTMLElement;
  expect(root).toHaveAttribute("aria-hidden", "true");
  expect(root).toHaveClass("pointer-events-none", "-z-10", "print:hidden");
});

test("renders a deterministic scatter for narrow and wide screens", () => {
  const first = render(<TravelBackdrop />);
  const svgs = first.container.querySelectorAll("svg");
  expect(svgs).toHaveLength(12 + 18);
  const html = first.container.innerHTML;
  first.unmount();
  expect(render(<TravelBackdrop />).container.innerHTML).toBe(html);
});

test("icons stay inside the viewport and are not aligned in rows", () => {
  const { container } = render(<TravelBackdrop />);
  const narrow = container.querySelectorAll("div > div")[0]!.querySelectorAll("svg");
  const tops = new Set<string>();
  narrow.forEach((el) => {
    const { left, top } = (el as unknown as HTMLElement).style;
    expect(parseFloat(left)).toBeGreaterThanOrEqual(0);
    expect(parseFloat(left)).toBeLessThan(100);
    expect(parseFloat(top)).toBeLessThan(100);
    tops.add(top);
  });
  expect(tops.size).toBe(narrow.length);
});
