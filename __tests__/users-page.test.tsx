/** Client surface tests for `/users` with deterministic JSONPlaceholder mocks. */

import "@testing-library/jest-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { Suspense, useMemo } from "react";

import { UsersPageClient } from "@/components/users/users-list";
import { stubJsonResponse } from "@/lib/test/stub-fetch";
import type { JsonPlaceholderPost } from "@/lib/json-placeholder/types";
import type { JsonPlaceholderTodo } from "@/lib/json-placeholder/types";
import type { JsonPlaceholderUser } from "@/lib/json-placeholder/types";

const sampleUsersSmall = [
  {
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
    company: {
      name: "Alpha Co",
      catchPhrase: "Build fast",
      bs: "...",
    },
  },
  {
    id: 2,
    name: "Jordan Beta",
    username: "jbeta",
    email: "jordan@example.dev",
    address: {
      street: "2 St",
      suite: "B",
      city: "Town",
      zipcode: "00002",
    },
    phone: "555-0102",
    website: "beta.dev",
    company: {
      name: "Beta Co",
      catchPhrase: "Ship safe",
      bs: "...",
    },
  },
] as JsonPlaceholderUser[];

const sampleUsersMany = Array.from({ length: 12 }, (_, i) => {
  const id = i + 1;
  const label = `Row ${String(id).padStart(2, "0")}`;
  return {
    id,
    name: label,
    username: `row-${String(id).padStart(2, "0")}`,
    email: `row${id}@example.dev`,
    address: {
      street: `${id} Plaza`,
      suite: `${id}a`,
      city: "Grid City",
      zipcode: `${20000 + id}`,
    },
    phone: `555-${String(id).padStart(2, "0")}`,
    website: `${id}.pager.dev`,
    company: {
      name: `Pager Org ${((id % 3) || 3)}`,
      catchPhrase: "Stay current",
      bs: "...",
    },
  } as JsonPlaceholderUser;
});

const samplePosts: JsonPlaceholderPost[] = [
  { userId: 1, id: 1, title: "Hello", body: "post body" },
  { userId: 1, id: 2, title: "World", body: "more" },
  { userId: 2, id: 3, title: "From beta", body: "x" },
];

const sampleTodos: JsonPlaceholderTodo[] = [
  {
    userId: 1,
    id: 10,
    title: "Task A open",
    completed: false,
  },
  {
    userId: 1,
    id: 11,
    title: "Task B done",
    completed: true,
  },
  {
    userId: 2,
    id: 12,
    title: "Beta done item",
    completed: true,
  },
];

function installSuccessfulFetchStub(
  usersPayload: JsonPlaceholderUser[] = sampleUsersSmall,
) {
  return jest.fn(async (input: RequestInfo | URL) => {
    const href = typeof input === "string" ? input : input.toString();
    let payload: unknown = [];
    if (href.endsWith("/users")) payload = usersPayload;
    else if (href.endsWith("/posts")) payload = samplePosts;
    else if (href.endsWith("/todos")) payload = sampleTodos;
    return stubJsonResponse(payload);
  });
}

function Providers(props: Readonly<{ children: React.ReactNode }>): ReactElement {
  const client = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      }),
    [],
  );
  return (
    <QueryClientProvider client={client}>
      <Suspense fallback={null}>{props.children}</Suspense>
    </QueryClientProvider>
  );
}

describe("/users UsersPageClient", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    globalThis.__TEST_NAV_SEARCH__ = "";
  });

  it("shows derived badges for posts and todos on the hydrated table", async () => {
    globalThis.fetch = installSuccessfulFetchStub() as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");
    expect(screen.getAllByText("Alex Alpha").length).toBeGreaterThanOrEqual(1);

    expect(screen.getByText("Posts · 2")).toBeInTheDocument();
    expect(screen.getByText("Todos · done")).toBeInTheDocument();
    expect(screen.getByText("Todos · open")).toBeInTheDocument();
    expect(screen.getAllByText("Jordan Beta")[0]).toBeInTheDocument();
  });

  it("shows skeleton placeholders while awaiting the mocked network forever", async () => {
    globalThis.fetch = jest.fn(
      () => new Promise<Response>(() => undefined),
    ) as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(document.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(
        0,
      );
    });
  });

  it("surfaces failures from the mocked API trio", async () => {
    globalThis.fetch = jest.fn(() =>
      Promise.resolve(stubJsonResponse(null, { status: 500, ok: false })),
    ) as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByText(/Something went wrong/i);
    expect(screen.getByText(/Try again/i)).toBeInTheDocument();
  });

  it("reloads aggregates after acknowledging load failures", async () => {
    const user = userEvent.setup();
    let trioFailuresRemaining = 3;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const href = typeof input === "string" ? input : input.toString();
      const trio =
        href.endsWith("/users") ||
        href.endsWith("/posts") ||
        href.endsWith("/todos");

      if (trio && trioFailuresRemaining > 0) {
        trioFailuresRemaining -= 1;
        return stubJsonResponse(null, { status: 500, ok: false });
      }

      let payload: unknown = [];
      if (href.endsWith("/users")) payload = sampleUsersSmall;
      else if (href.endsWith("/posts")) payload = samplePosts;
      else if (href.endsWith("/todos")) payload = sampleTodos;
      return stubJsonResponse(payload);
    }) as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByText(/Something went wrong/i);

    await user.click(screen.getByRole("button", { name: /Try again/i }));

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getAllByText("Alex Alpha").length).toBeGreaterThanOrEqual(1);
  });

  it("shows empty messaging when filters remove everyone from the dataset", async () => {
    globalThis.__TEST_NAV_SEARCH__ =
      `q=${encodeURIComponent("not-found-address@missing.dev")}`;
    globalThis.fetch = installSuccessfulFetchStub() as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");
    await waitFor(() =>
      expect(screen.queryAllByText("Alex Alpha").length).toBe(0),
    );
    expect(screen.getByText(/No users match/i)).toBeInTheDocument();
  });

  it("keeps Jordan hidden when requesting users with pending todos", async () => {
    globalThis.__TEST_NAV_SEARCH__ = "activity=has_pending";
    globalThis.fetch = installSuccessfulFetchStub() as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");
    expect(screen.queryAllByText("Jordan Beta").length).toBe(0);
  });

  it("shows the requested page slice from search params", async () => {
    globalThis.__TEST_NAV_SEARCH__ = "page=2";
    globalThis.fetch = installSuccessfulFetchStub(
      sampleUsersMany,
    ) as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");
    expect(screen.getAllByText("Row 06").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryAllByText("Row 01").length).toBe(0);
  });

  it("clamps out-of-range URLs into the effective page marker", async () => {
    globalThis.__TEST_NAV_SEARCH__ = "page=50";
    globalThis.fetch = installSuccessfulFetchStub(
      sampleUsersMany,
    ) as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");
    await waitFor(() => {
      expect(globalThis.__TEST_NAV_SEARCH__).toContain("page=3");
    });

    expect((await screen.findAllByText(/^Row 12$/)).length).toBeGreaterThanOrEqual(
      1,
    );
  });

  it("orders rows descending by name via search params", async () => {
    globalThis.__TEST_NAV_SEARCH__ = "sort=name-desc";
    globalThis.fetch = installSuccessfulFetchStub() as typeof fetch;

    render(
      <Providers>
        <UsersPageClient />
      </Providers>,
    );

    await screen.findByRole("table");

    const cells = Array.from(
      screen
        .getAllByRole("row")
        .slice(1)
        .map(
          (row) =>
            (
              Array.from(row.querySelectorAll("td")).at(0) as HTMLTableCellElement
            ).textContent ?? "",
        ),
    );

    const jordan = cells.findIndex((txt) => txt.includes("Jordan"));
    const alex = cells.findIndex((txt) => txt.includes("Alex"));
    expect(jordan).toBeLessThan(alex);
  });
});
