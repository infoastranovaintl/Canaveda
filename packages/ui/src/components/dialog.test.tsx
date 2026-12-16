import { describe, expect, it } from "vitest";

import { findAxeViolations, renderWithUser, screen, waitFor } from "@canaveda/test-utils";

import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";

describe("Dialog", () => {
  it("opens, has an accessible name and closes with Escape", async () => {
    const { user } = renderWithUser(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Order details</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Order details</DialogTitle>
          <DialogDescription>Sample order for component testing.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "Order details" }));

    const dialog = screen.getByRole("dialog", { name: "Order details" });

    expect(dialog).toBeVisible();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("has no detectable accessibility violations while open", async () => {
    const { user } = renderWithUser(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Change address</DialogTitle>
          <DialogDescription>Update the delivery address for this order.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );

    await user.click(screen.getByRole("button", { name: "Open" }));
    screen.getByRole("dialog", { name: "Change address" });

    const violations = await findAxeViolations();

    expect(violations).toEqual([]);
  });
});
