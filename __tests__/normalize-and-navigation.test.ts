import {
  profileHrefPreservingFilters,
  usersDirectoryHrefPreservingFilters,
  buildSerializedListQueryString,
} from "@/lib/users/navigation-links";
import { normalizeWebsiteHref } from "@/lib/url/normalize-website-href";

describe("normalizeWebsiteHref", () => {
  it("adds https:// when scheme is omitted", () => {
    expect(normalizeWebsiteHref("example.com/path")).toBe(
      "https://example.com/path",
    );
  });

  it("preserves http and https prefixes", () => {
    expect(normalizeWebsiteHref("http://a.dev")).toBe("http://a.dev");
    expect(normalizeWebsiteHref("https://b.dev")).toBe("https://b.dev");
  });

  it("returns empty for blank input", () => {
    expect(normalizeWebsiteHref("   \n")).toBe("");
  });
});

describe("navigation links", () => {
  const search = (
    qs: ConstructorParameters<typeof URLSearchParams>[0],
  ): Pick<URLSearchParams, "get"> => new URLSearchParams(qs);

  it("profiles embed serialized list filters when present", () => {
    const sp = search({ activity: "has_pending", q: "ada" });
    expect(profileHrefPreservingFilters(7, sp)).toBe(
      `/users/7?${buildSerializedListQueryString(sp)}`,
    );
    expect(usersDirectoryHrefPreservingFilters(sp)).toBe(
      `/users?${buildSerializedListQueryString(sp)}`,
    );
  });

  it("omits empty query segments for tidy URLs", () => {
    const sp = search({});
    expect(profileHrefPreservingFilters(9, sp)).toBe("/users/9");
    expect(usersDirectoryHrefPreservingFilters(sp)).toBe("/users");
  });
});
