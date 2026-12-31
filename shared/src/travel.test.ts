import {
  autoMode,
  estimateRoute,
  formatKm,
  formatMinutes,
  haversineKm,
  minutesForMode,
} from "./travel.js";

const paris = { lat: 48.8566, lon: 2.3522 };
const london = { lat: 51.5074, lon: -0.1278 };

test("haversineKm approximates Paris to London", () => {
  expect(haversineKm(paris, london)).toBeGreaterThan(330);
  expect(haversineKm(paris, london)).toBeLessThan(350);
  expect(haversineKm(paris, paris)).toBe(0);
});

test("autoMode walks short hops and takes a taxi otherwise", () => {
  expect(autoMode(1)).toBe("walk");
  expect(autoMode(1.6)).toBe("taxi");
});

test("minutesForMode derives walk/cycle from distance and taxi from duration", () => {
  const route = { km: 5, carMinutes: 12.4 };
  expect(minutesForMode("walk", route)).toBe(60);
  expect(minutesForMode("cycle", route)).toBe(20);
  expect(minutesForMode("taxi", route)).toBe(12);
  expect(minutesForMode("taxi", { km: 0, carMinutes: 0 })).toBe(1);
});

test("estimateRoute needs both coordinates", () => {
  expect(estimateRoute(paris, undefined)).toBeNull();
  expect(estimateRoute(undefined, paris)).toBeNull();
  expect(estimateRoute(paris, london)?.km).toBeGreaterThan(300);
});

test("formatKm and formatMinutes", () => {
  expect(formatKm(0.94)).toBe("0.9 km");
  expect(formatKm(12.4)).toBe("12 km");
  expect(formatMinutes(11)).toBe("11 min");
  expect(formatMinutes(210)).toBe("3 h 30");
  expect(formatMinutes(120)).toBe("2 h");
});
