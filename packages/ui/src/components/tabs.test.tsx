import { describe, expect, it } from "vitest";

import { findAxeViolations, renderWithUser, screen } from "@canaveda/test-utils";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

describe("Tabs", () => {
  it("switches panels when a tab is selected", async () => {
    const { user } = renderWithUser(
      <Tabs defaultValue="details">
        <TabsList aria-label="Order sections">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>
        <TabsContent value="details">Order details</TabsContent>
        <TabsContent value="payment">Payment status</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText("Order details")).toBeVisible();

    await user.click(screen.getByRole("tab", { name: "Payment" }));

    expect(screen.getByText("Payment status")).toBeVisible();
    expect(screen.getByRole("tab", { name: "Payment" })).toHaveAttribute("data-state", "active");
  });

  it("has no detectable accessibility violations", async () => {
    renderWithUser(
      <Tabs defaultValue="details">
        <TabsList aria-label="Order sections">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>
        <TabsContent value="details">Order details</TabsContent>
        <TabsContent value="payment">Payment status</TabsContent>
      </Tabs>,
    );

    const violations = await findAxeViolations();

    expect(violations).toEqual([]);
  });
});
