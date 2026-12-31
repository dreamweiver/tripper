import { lazy, Suspense, type ReactNode } from "react";
import { ClerkProvider, Show, UserButton } from "@clerk/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppHeader } from "./components/AppHeader";
import { AppFooter } from "./components/AppFooter";
import { TravelBackdrop } from "./components/TravelBackdrop";
import { TripListScreen } from "./features/trips/TripListScreen";
import { LoginScreen } from "./features/auth/LoginScreen";
import { useTripSync } from "./features/sync/useTripSync";

const PlannerScreen = lazy(() =>
  import("./features/planner/PlannerScreen").then((m) => ({ default: m.PlannerScreen })),
);

interface AppProps {
  // When set, the app requires a Clerk sign-in; otherwise it runs without authentication.
  clerkPublishableKey?: string;
}

function SyncedShell({ userMenu }: { userMenu: ReactNode }) {
  useTripSync();
  return <Shell userMenu={userMenu} />;
}

function Shell({ userMenu }: { userMenu?: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[2000] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to main content
      </a>
      <AppHeader userMenu={userMenu} />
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
    </>
  );
}

export default function App({ clerkPublishableKey }: AppProps) {
  const content = clerkPublishableKey ? (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      appearance={{
        variables: { colorPrimary: "#47b678", colorPrimaryForeground: "#0a3a1e" },
      }}
    >
      <Show when="signed-out">
        <LoginScreen />
      </Show>
      <Show when="signed-in">
        <SyncedShell userMenu={<UserButton />} />
      </Show>
    </ClerkProvider>
  ) : (
    <Shell />
  );

  return (
    <BrowserRouter>
      <div className="relative isolate flex h-full flex-col bg-gradient-to-br from-[#f1ead3] via-[#eaeedd] to-[#cbe8d7] print:block print:h-auto print:bg-none">
        <TravelBackdrop />
        {content}
      </div>
    </BrowserRouter>
  );
}
