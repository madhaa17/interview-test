/** Covers `/users/[id]` behaviours with mocked transports. */

import "@testing-library/jest-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { Suspense, useMemo } from "react";

import UserDetailPageClient from "@/components/users/user-detail";
import { InvalidUserRoute } from "@/components/users/invalid-route";
import type { JsonPlaceholderTodo } from "@/lib/json-placeholder/types";
import type { JsonPlaceholderUser } from "@/lib/json-placeholder/types";
import { stubJsonResponse } from "@/lib/test/stub-fetch";

const alex: JsonPlaceholderUser = {
  id: 1,
  name: "Alex Alpha",
  username: "aalpha",
  email: "alex@example.dev",
  address: {
    street: "1 St",
    suite: "A",
    city: "Town",
    zipcode: "00001",
  },
  phone: "555-0101",
  website: "alpha.example.dev",
  company: { name: "Alpha Co", catchPhrase: "Build fast", bs: ".." },
};

const alexPosts = [{ userId: 1, id: 55, title: "Note", body: "Body lines" }];
const alexTodos: JsonPlaceholderTodo[] = [
  { userId: 1, id: 900, title: "Open item", completed: false },
  { userId: 1, id: 901, title: "Done item", completed: true },
];

function Providers(props: Readonly<{ children: React.ReactNode }>): ReactElement {
  const client = useMemo(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      }),
    [],
  );
  return (
    <QueryClientProvider client={client}>
      <Suspense fallback={<div>suspending</div>}>{props.children}</Suspense>
    </QueryClientProvider>
  );
}

function installAlexFetch(successPostsTodos = true) {
  return jest.fn(async (input: RequestInfo | URL) => {
    const href = typeof input === "string" ? input : input.toString();
    if (href.endsWith("/users/404")) {
      return stubJsonResponse(null, { status: 404, ok: false });
    }
    if (href.endsWith("/users/1")) {
      return stubJsonResponse(alex);
    }
    if (!successPostsTodos && (href.endsWith("/posts") || href.endsWith("/todos"))) {
      return stubJsonResponse(null, { status: 500, ok: false });
    }
    if (href.endsWith("/posts")) return stubJsonResponse(alexPosts);
    if (href.endsWith("/todos")) return stubJsonResponse(alexTodos);

    throw new Error(`Unexpected fetch(${href}) inside test`);
  });
}

describe("User detail workspace", () => {
  beforeEach(() => {
    globalThis.__TEST_NAV_SEARCH__ = "";
  });

  afterEach(() => cleanup());

  it("shows profile with posts/todos summaries when network succeeds", async () => {
    globalThis.__TEST_NAV_SEARCH__ = "q=demo";

    globalThis.fetch = installAlexFetch(true) as typeof fetch;

    render(
      <Providers>
        <UserDetailPageClient userId={1} />
      </Providers>,
    );

    expect(await screen.findByText(alex.name)).toBeInTheDocument();
    expect(screen.getByText(/^Posts$/i)).toBeInTheDocument();
    expect(screen.getByText(/Todos · open/)).toBeInTheDocument();
    const backLinks = screen.getAllByRole("link", { name: /Back to list/i });
    expect(backLinks[0].getAttribute("href")).toContain("q=demo");
  });

  it("handles missing sandbox users cleanly", async () => {
    globalThis.fetch = installAlexFetch(true) as typeof fetch;

    render(
      <Providers>
        <UserDetailPageClient userId={404} />
      </Providers>,
    );

    await screen.findByRole("alert");
    expect(screen.getByText(/User not found/i)).toBeInTheDocument();
  });

  it("surfaces issues when ancillary feeds fail independently", async () => {
    globalThis.fetch = installAlexFetch(false) as typeof fetch;

    render(
      <Providers>
        <UserDetailPageClient userId={1} />
      </Providers>,
    );

    await screen.findByText(/Supporting data failed/i);
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  });

  it("retries ancillary JSON feeds after Retry is pressed", async () => {
    const user = userEvent.setup();

    let postFailuresRemaining = 1;
    let todoFailuresRemaining = 1;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const href = typeof input === "string" ? input : input.toString();
      if (href.endsWith("/users/1")) return stubJsonResponse(alex);

      if (href.endsWith("/posts")) {
        if (postFailuresRemaining > 0) {
          postFailuresRemaining -= 1;
          return stubJsonResponse(null, { status: 500, ok: false });
        }
        return stubJsonResponse(alexPosts);
      }

      if (href.endsWith("/todos")) {
        if (todoFailuresRemaining > 0) {
          todoFailuresRemaining -= 1;
          return stubJsonResponse(null, { status: 500, ok: false });
        }
        return stubJsonResponse(alexTodos);
      }

      throw new Error(`Unexpected fetch(${href}) inside test`);
    }) as typeof fetch;

    render(
      <Providers>
        <UserDetailPageClient userId={1} />
      </Providers>,
    );

    expect(await screen.findByText(/Supporting data failed/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Retry$/i }));

    expect(await screen.findByText(/^Posts$/i)).toBeInTheDocument();
  });

  it("invites retries when JSONPlaceholder rejects the primary profile payload", async () => {
    const user = userEvent.setup();
    let profileAttempts = 0;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const href = typeof input === "string" ? input : input.toString();
      if (href.endsWith("/users/404")) {
        return stubJsonResponse(null, { status: 404, ok: false });
      }
      if (href.endsWith("/users/1")) {
        profileAttempts += 1;
        if (profileAttempts === 1) {
          return stubJsonResponse(null, { status: 502, ok: false });
        }
        return stubJsonResponse(alex);
      }
      if (href.endsWith("/posts")) return stubJsonResponse(alexPosts);
      if (href.endsWith("/todos")) return stubJsonResponse(alexTodos);

      throw new Error(`Unexpected fetch(${href}) inside test`);
    }) as typeof fetch;

    render(
      <Providers>
        <UserDetailPageClient userId={1} />
      </Providers>,
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Try again/i }));

    expect(await screen.findByText(alex.name)).toBeInTheDocument();
    expect(profileAttempts).toBe(2);
  });

  it("explains malformed router ids explicitly", () => {
    render(<InvalidUserRoute />);
    expect(screen.getByRole("alert")).toHaveTextContent(/Invalid user id/i);
    expect(screen.getByRole("link", { name: /Back to users directory/i }))
      .toHaveAttribute("href", "/users");
  });
});
