import { mealEmoji } from "./mealMeta";

test("maps known meal slots and falls back for others", () => {
  expect(mealEmoji("Lunch")).toBe("🥗");
  expect(mealEmoji("Brunch")).toBe("🍽");
});
