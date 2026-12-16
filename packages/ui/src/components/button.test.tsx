import { describe, expect, it, vi } from "vitest";

import { renderWithUser, screen } from "@canaveda/test-utils";

import { Button } from "./button";

describe("Button", () => {
  it("calls the click handler", async () => {
    const onClick = vi.fn();
    const { user } = renderWithUser(<Button onClick={onClick}>Save changes</Button>);

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a link when asChild is used", () => {
    renderWithUser(
      <Button asChild>
        <a href="/shop">Shop</a>
      </Button>,
    );

    expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
  });

  it("is disabled and busy while loading", () => {
    renderWithUser(<Button loading>Publish product</Button>);

    const button = screen.getByRole("button", { name: /Publish product/ });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
