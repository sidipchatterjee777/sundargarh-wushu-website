import React, { useRef, useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { useDialogFocus } from "./useDialogFocus";

const TestDialogHarness: React.FC = () => {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open Dialog
      </button>
      {open && (
        <TestDialogModal dialogRef={dialogRef} closeRef={closeRef} onClose={() => setOpen(false)} />
      )}
    </div>
  );
};

const TestDialogModal: React.FC<{
  dialogRef: React.RefObject<HTMLDivElement | null>;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}> = ({ dialogRef, closeRef, onClose }) => {
  useDialogFocus({
    isOpen: true,
    containerRef: dialogRef,
    initialFocusRef: closeRef,
    onClose,
  });

  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Sample dialog">
      <button ref={closeRef} type="button" onClick={onClose}>
        Close Modal
      </button>
      <button type="button">Second Action</button>
    </div>
  );
};

describe("useDialogFocus", () => {
  it("moves focus into modal, traps Tab cycling, closes on Escape, and returns focus", async () => {
    const user = userEvent.setup();
    render(<TestDialogHarness />);

    const trigger = screen.getByRole("button", { name: "Open Dialog" });
    await user.click(trigger);

    const closeBtn = await screen.findByRole("button", { name: "Close Modal" });
    const secondBtn = screen.getByRole("button", { name: "Second Action" });

    await waitFor(() => expect(closeBtn).toHaveFocus());
    expect(document.body.style.overflow).toBe("hidden");

    await user.tab();
    expect(secondBtn).toHaveFocus();

    await user.tab();
    expect(closeBtn).toHaveFocus();

    await user.tab({ shift: true });
    expect(secondBtn).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });
});
