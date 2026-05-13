/** @jest-environment node */

import type { JsonPlaceholderUser } from "@/lib/json-placeholder/types";
import { stubJsonResponse } from "@/lib/test/stub-fetch";

describe("JSONPlaceholder HTTP helpers", () => {
  const previousOrigin = process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN;

  beforeEach(() => {
    jest.resetModules();
    delete process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN;
  });

  afterAll(() => {
    if (previousOrigin === undefined)
      delete process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN;
    else process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN = previousOrigin;
  });

  async function loadClient() {
    return import("@/lib/json-placeholder/client");
  }

  it("builds urls from env override then default origin", async () => {
    process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN = "https://api.example.dev";
    const custom = await loadClient();
    expect(custom.usersUrl()).toBe("https://api.example.dev/users");
    expect(custom.userUrl(3)).toBe("https://api.example.dev/users/3");

    jest.resetModules();
    delete process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN;
    const defaults = await loadClient();
    expect(defaults.usersUrl()).toBe("https://jsonplaceholder.typicode.com/users");
  });

  it("fetches bundled collections", async () => {
    globalThis.fetch = jest.fn(async (href: string | URL) => {
      expect(String(href)).toContain("/users");
      return stubJsonResponse([{ ok: true }]);
    }) as typeof fetch;

    const { fetchUsers } = await loadClient();
    const rows = await fetchUsers();
    expect(rows).toEqual([{ ok: true }]);
  });

  it("returns null for missing users via fetchUserById", async () => {
    globalThis.fetch = jest.fn(async () =>
      stubJsonResponse(null, { status: 404, ok: false }),
    ) as typeof fetch;

    const { fetchUserById } = await loadClient();
    await expect(fetchUserById(999)).resolves.toBeNull();
  });

  it("throws when JSONPlaceholder rejects list requests", async () => {
    globalThis.fetch = jest.fn(async () =>
      stubJsonResponse(null, { status: 500, ok: false }),
    ) as typeof fetch;

    const { fetchPosts } = await loadClient();
    await expect(fetchPosts()).rejects.toThrow(/Request failed/);
  });

  it("parses user metadata for SEO fetchers", async () => {
    const user: JsonPlaceholderUser = {
      id: 1,
      name: "Ada",
      username: "ada",
      email: "a@ex.dev",
      address: {
        street: "1",
        suite: "2",
        city: "C",
        zipcode: "Z",
      },
      phone: "1",
      website: "w",
      company: { name: "Co", catchPhrase: "Hi", bs: "b" },
    };

    globalThis.fetch = jest.fn(async () => stubJsonResponse(user)) as typeof fetch;

    const { fetchUserForMetadata } = await loadClient();
    await expect(fetchUserForMetadata(1)).resolves.toEqual(user);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/users/1"),
      expect.objectContaining({ next: { revalidate: 60 } }),
    );
  });

  it("maps metadata 404 to null", async () => {
    globalThis.fetch = jest.fn(async () =>
      stubJsonResponse(null, { status: 404, ok: false }),
    ) as typeof fetch;

    const { fetchUserForMetadata } = await loadClient();
    await expect(fetchUserForMetadata(123)).resolves.toBeNull();
  });
});
