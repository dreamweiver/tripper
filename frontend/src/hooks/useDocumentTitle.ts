import { useEffect } from "react";

// Keeps the tab title (and the screen-reader page announcement) in sync with the current screen.
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
