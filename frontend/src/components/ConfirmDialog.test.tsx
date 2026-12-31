import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "./ConfirmDialog";

function setup(open = true) {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  render(
    <ConfirmDialog
      open={open}
      title="Delete?"
      description="Cannot undo"
      confirmLabel="Remove"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />,
  );
  return { onConfirm, onCancel };
}

test("renders nothing when closed", () => {
  setup(false);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("confirm and cancel call their handlers", async () => {
  const { onConfirm, onCancel } = setup();
  expect(screen.getByText("Cannot undo")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onConfirm).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test("Escape cancels", async () => {
  const { onCancel, onConfirm } = setup();
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalled();
  expect(onConfirm).not.toHaveBeenCalled();
});
