import { describe, expect, it } from "vitest";

import { findAxeViolations, renderWithUser, screen } from "@canaveda/test-utils";

import { Field } from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("links the label, hint and error to the input", () => {
    renderWithUser(
      <Field
        id="email"
        label="Email"
        hint="We only use this for order updates."
        error="Enter a valid email address."
        required
      >
        <Input type="email" />
      </Field>,
    );

    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input).toHaveAttribute("id", "email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAccessibleDescription(
      "We only use this for order updates. Enter a valid email address.",
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address.");
  });

  it("has no detectable accessibility violations", async () => {
    renderWithUser(
      <Field id="email" label="Email" hint="We only use this for order updates.">
        <Input type="email" />
      </Field>,
    );

    const violations = await findAxeViolations();

    expect(violations).toEqual([]);
  });
});
