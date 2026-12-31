import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

interface NotesModalProps {
  title: string;
  notes: string[];
  open: boolean;
  onSave: (notes: string[]) => void;
  onClose: () => void;
}

export function NotesModal({ title, notes, open, onSave, onClose }: NotesModalProps) {
  const [draft, setDraft] = useState(notes.join("\n"));
  // Remember what opened the dialog so focus can return there on close.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  if (!open) return null;
  const handleSave = () => {
    const next = draft
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    onSave(next);
  };
  return (
    <DialogPrimitive.Root open onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener?.focus();
          }}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] w-full flex-col gap-3 overflow-auto rounded-t-2xl bg-background p-4 shadow-xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
        >
          <DialogPrimitive.Title className="text-base font-semibold">
            {title} — Notes
          </DialogPrimitive.Title>
          {notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              {notes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          )}
          <textarea
            aria-label="Edit notes"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={5}
            className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-teal-foreground hover:bg-teal-400"
            >
              Save
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
