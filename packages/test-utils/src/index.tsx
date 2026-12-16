import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import type { ReactElement } from "react";

export function renderWithUser(ui: ReactElement, options?: RenderOptions) {
  const user = userEvent.setup();

  return {
    user,
    ...render(ui, options),
  };
}

/**
 * Run axe against a component subtree. Page-level rules are disabled because the
 * component is not a complete document. Full-page checks run in the browser suite.
 */
export async function findAxeViolations(container: HTMLElement = document.body) {
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
      "landmark-one-main": { enabled: false },
      "page-has-heading-one": { enabled: false },
      "html-has-lang": { enabled: false },
      "document-title": { enabled: false },
      bypass: { enabled: false },
    },
  });

  return results.violations;
}

export { render, screen, waitFor, within } from "@testing-library/react";
export { userEvent };
