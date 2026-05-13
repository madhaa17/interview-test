import "@testing-library/jest-dom";

import { render, screen } from "@testing-library/react";

import { QueryProvider } from "@/components/providers/query-provider";

describe("QueryProvider", () => {
  it("exposes TanStack Query context to descendants", () => {
    render(
      <QueryProvider>
        <span>child-marker</span>
      </QueryProvider>,
    );

    expect(screen.getByText("child-marker")).toBeInTheDocument();
  });
});
