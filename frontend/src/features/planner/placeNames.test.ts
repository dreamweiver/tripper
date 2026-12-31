import { placeNames } from "./placeNames";

test("leads with the English name and keeps the local one as a subtitle", () => {
  expect(placeNames("东京塔", " Tokyo Tower ")).toEqual({
    primary: "Tokyo Tower",
    local: "东京塔",
  });
});

test("omits the subtitle when there is no distinct English name", () => {
  expect(placeNames("Louvre")).toEqual({ primary: "Louvre" });
  expect(placeNames("Louvre", "Louvre")).toEqual({ primary: "Louvre" });
});
