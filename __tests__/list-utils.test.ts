import { enrichUsers } from "@/lib/json-placeholder/enrichment";
import type {
  JsonPlaceholderPost,
  JsonPlaceholderTodo,
  JsonPlaceholderUser,
} from "@/lib/json-placeholder/types";
import { applyListQuery } from "@/lib/users/filter-sort";
import type { UsersListQuery } from "@/lib/users/list-params";

const alice = {
  id: 10,
  name: "Alice",
  username: "alice",
  email: "alice@example.dev",
  address: {
    street: "A",
    suite: "S",
    city: "C",
    zipcode: "1",
    geo: { lat: "", lng: "" },
  },
  phone: ".",
  website: "",
  company: {
    name: "Co",
    catchPhrase: "Hi",
    bs: "...",
  },
} as JsonPlaceholderUser;

describe("aggregation utilities", () => {
  const posts: JsonPlaceholderPost[] = [{ userId: 10, id: 500, title: "t", body: "b" }];

  const todos: JsonPlaceholderTodo[] = [
    { userId: 10, id: 1, title: "o1", completed: true },
    { userId: 11, id: 2, title: "o2", completed: false },
  ];

  it("sums posts and splits todo completions", () => {
    const [row] = enrichUsers([alice], posts, todos);
    expect(row.postCount).toBe(1);
    expect(row.todosCompleted).toBe(1);
    expect(row.todosPending).toBe(0);
  });

  it("chains client filters requested in the briefing", () => {
    const second = {
      ...alice,
      id: 11,
      name: "Zack",
      email: "z@ex.com",
    } as JsonPlaceholderUser;

    const enriched = enrichUsers([alice, second], posts, todos);
    const query: UsersListQuery = {
      q: "",
      sort: "pending-desc",
      activity: "has_pending",
      page: 1,
    };

    expect(applyListQuery(enriched, query).map((u) => u.id)).toEqual([11]);

    const narrowed: UsersListQuery = {
      q: "",
      sort: "name-desc",
      activity: "all",
      page: 1,
    };
    const reversed = applyListQuery(enriched, narrowed).map((u) => u.name);
    expect(reversed).toStrictEqual(["Zack", "Alice"]);
  });

  it("filters users without completed todos", () => {
    const openOnly = {
      ...alice,
      id: 12,
      name: "NoDone",
    } as JsonPlaceholderUser;

    const posts: JsonPlaceholderPost[] = [];
    const todos: JsonPlaceholderTodo[] = [
      { userId: 10, id: 1, title: "finished", completed: true },
      { userId: 12, id: 2, title: "still open", completed: false },
    ];

    const enriched = enrichUsers([alice, openOnly], posts, todos);
    const query: UsersListQuery = {
      q: "",
      sort: "name-asc",
      activity: "no_completed",
      page: 1,
    };

    expect(applyListQuery(enriched, query).map((u) => u.id)).toEqual([12]);
  });

  it("matches search against email when name misses", () => {
    const row = enrichUsers(
      [alice],
      [],
      [],
    )[0]!;

    const query: UsersListQuery = {
      q: "example.dev",
      sort: "name-asc",
      activity: "all",
      page: 1,
    };

    expect(applyListQuery([row], query)).toHaveLength(1);
  });

  it("breaks pending-desc ties by name", () => {
    const a = { ...alice, id: 1, name: "Alpha" } as JsonPlaceholderUser;
    const b = { ...alice, id: 2, name: "Bravo" } as JsonPlaceholderUser;
    const todos: JsonPlaceholderTodo[] = [
      { userId: 1, id: 1, title: "t1", completed: false },
      { userId: 2, id: 2, title: "t2", completed: false },
    ];
    const enriched = enrichUsers([a, b], [], todos);
    const query: UsersListQuery = {
      q: "",
      sort: "pending-desc",
      activity: "all",
      page: 1,
    };
    expect(applyListQuery(enriched, query).map((u) => u.name)).toEqual([
      "Alpha",
      "Bravo",
    ]);
  });
});
