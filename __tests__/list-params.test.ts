import {
  DEFAULT_USERS_LIST_QUERY,
  parseUsersListSearchParams,
  serializeUsersListQuery,
  type UsersListQuery,
} from "@/lib/users/list-params";

function paramsFromPairs(
  input: ConstructorParameters<typeof URLSearchParams>[0],
): Pick<URLSearchParams, "get"> {
  return new URLSearchParams(input);
}

describe("parseUsersListSearchParams", () => {
  it("parses trims q and honours known enums", () => {
    expect(
      parseUsersListSearchParams(
        paramsFromPairs({ q: "  hi ", sort: "pending-desc", activity: "all" }),
      ),
    ).toEqual<UsersListQuery>({
      q: "hi",
      sort: "pending-desc",
      activity: "all",
      page: 1,
    });
  });

  it("reads page from search params with safe fallbacks", () => {
    expect(parseUsersListSearchParams(paramsFromPairs({ page: "2" })).page).toBe(
      2,
    );
    expect(parseUsersListSearchParams(paramsFromPairs({ page: "-1" })).page).toBe(
      1,
    );
    expect(
      parseUsersListSearchParams(paramsFromPairs({ page: "nope" })).page,
    ).toBe(1);
  });

  it("falls back when sort or activity is unknown", () => {
    expect(
      parseUsersListSearchParams(paramsFromPairs({ sort: "nope", activity: "?!" })),
    ).toEqual({ ...DEFAULT_USERS_LIST_QUERY });
  });

  it("parses blank q as empty string", () => {
    expect(parseUsersListSearchParams(paramsFromPairs({})).q).toBe("");
  });
});

describe("serializeUsersListQuery", () => {
  it("omits defaults to keep URLs clean", () => {
    const qs = serializeUsersListQuery(DEFAULT_USERS_LIST_QUERY).toString();
    expect(qs).toBe("");
  });

  it("writes only deltas from defaults", () => {
    const query: UsersListQuery = {
      q: "",
      sort: "name-desc",
      activity: "no_completed",
      page: 1,
    };
    expect(serializeUsersListQuery(query).toString()).toBe(
      "sort=name-desc&activity=no_completed",
    );
  });

  it("drops whitespace-only q segments", () => {
    expect(
      serializeUsersListQuery({ ...DEFAULT_USERS_LIST_QUERY, q: " \t " }).toString(),
    ).toBe("");
    expect(
      serializeUsersListQuery({ ...DEFAULT_USERS_LIST_QUERY, q: "ada" }).get("q"),
    ).toBe("ada");
  });

  it("stores page when viewers leave the first slice", () => {
    expect(
      serializeUsersListQuery({ ...DEFAULT_USERS_LIST_QUERY, page: 4 }).toString(),
    ).toBe("page=4");
  });
});
