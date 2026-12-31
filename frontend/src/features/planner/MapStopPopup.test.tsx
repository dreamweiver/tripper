import { render, screen } from "@testing-library/react";
import { MapStopPopup } from "./MapStopPopup";

jest.mock("./PlaceImage", () => ({ PlaceImage: () => <span data-testid="img" /> }));

test("shows the English name primary and the local name as subtitle", () => {
  render(
    <MapStopPopup
      stop={
        {
          id: "1",
          title: "東京タワー",
          nameEn: "Tokyo Tower",
          category: "tourism",
          lat: 1,
          lon: 2,
        } as never
      }
    />,
  );
  expect(screen.getByText("Tokyo Tower")).toBeInTheDocument();
  expect(screen.getByText("東京タワー")).toBeInTheDocument();
});

test("omits the subtitle and category chip when they are unknown", () => {
  render(<MapStopPopup stop={{ id: "2", title: "Louvre", lat: 1, lon: 2 } as never} />);
  expect(screen.getByText("Louvre")).toBeInTheDocument();
  expect(screen.queryByText(/tourism/i)).not.toBeInTheDocument();
});
