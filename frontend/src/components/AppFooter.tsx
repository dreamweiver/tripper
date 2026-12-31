export const REPO_URL = "https://github.com/dreamweiver/tripper";

export function AppFooter() {
  return (
    <footer className="shrink-0 border-t bg-background px-4 py-2 text-xs text-muted-foreground print:hidden">
      <div className="mx-auto flex max-w-[960px] flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4">
        <span>
          © {new Date().getFullYear()} Tripper · by{" "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            dreamweiver
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </span>
        <span className="hidden sm:inline">
          Map data ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            OpenStreetMap contributors
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </span>
        <nav className="hidden gap-3 sm:flex" aria-label="Footer">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            Contact (GitHub)
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={`${REPO_URL}/blob/main/LICENSE`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            MIT License
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
