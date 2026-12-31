import { render, screen, fireEvent } from "@testing-library/react";
import { PlaceImage } from "./PlaceImage";

test("renders an img with the cached src and empty alt (decorative)", () => {
  render(<PlaceImage title="Louvre" cachedUrl="https://img/louvre.jpg" />);
  const img = screen.getByRole("presentation") as HTMLImageElement;
  expect(img.src).toContain("https://img/louvre.jpg");
});

test("falls back to the category image when the photo fails to load", () => {
  render(<PlaceImage title="Louvre" cachedUrl="https://img/broken.jpg" category="tourism" />);
  const img = screen.getByRole("presentation") as HTMLImageElement;
  fireEvent.error(img);
  expect(img.src).not.toContain("broken.jpg");
});
