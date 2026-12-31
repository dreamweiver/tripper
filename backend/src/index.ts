import { createApp } from "./app.js";

// Local dev reads backend/.env.local; deployed environments set real env vars.
try {
  process.loadEnvFile(".env.local");
} catch {
  // no local env file
}

const port = Number(process.env.PORT ?? 3001);
createApp().listen(port, () => {
  console.log(`Tripper API listening on :${port}`);
});
