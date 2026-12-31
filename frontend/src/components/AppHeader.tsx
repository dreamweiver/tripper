import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Logo } from "./Logo";

export function AppHeader({ userMenu }: { userMenu?: ReactNode }) {
  return (
    <header className="flex shrink-0 items-center justify-between border-b bg-background px-4 py-2 print:hidden">
      <Link to="/" className="flex items-center gap-2 font-bold" aria-label="Tripper home">
        <Logo size={28} />
        <span className="text-lg">Tripper</span>
      </Link>
      <div className="flex items-center gap-2">
        <Link
          to="/"
          className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors hover:bg-teal hover:text-teal-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Home size={16} aria-hidden="true" />
          Home
        </Link>
        {userMenu}
      </div>
    </header>
  );
}
