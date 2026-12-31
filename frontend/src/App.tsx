import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppHeader } from "./components/AppHeader";
import { AppFooter } from "./components/AppFooter";
import { TravelBackdrop } from "./components/TravelBackdrop";
import { TripListScreen } from "./features/trips/TripListScreen";

const PlannerScreen = lazy(() =>
  import("./features/planner/PlannerScreen").then((m) => ({ default: m.PlannerScreen })),
);

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative isolate flex h-full flex-col bg-gradient-to-br from-[#f1ead3] via-[#eaeedd] to-[#cbe8d7] print:block print:h-auto print:bg-none">
        <TravelBackdrop />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[2000] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
        >
          Skip to main content
        </a>
        <AppHeader />
        <main
          id="main"
          tabIndex={-1}
          className="min-h-0 flex-1 overflow-auto outline-none print:overflow-visible"
        >
          <Suspense fallback={<div role="status">Loading…</div>}>
            <Routes>
              <Route path="/" element={<TripListScreen />} />
              <Route path="/trips/:id" element={<PlannerScreen />} />
            </Routes>
          </Suspense>
        </main>
        <AppFooter />
      </div>
    </BrowserRouter>
  );
}
