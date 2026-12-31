import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App clerkPublishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY} />
  </StrictMode>,
);
