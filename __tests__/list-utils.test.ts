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
    };

    expect(applyListQuery(enriched, query).map((u) => u.id)).toEqual([11]);

    const narrowed: UsersListQuery = {
      q: "",
      sort: "name-desc",
      activity: "all",
    };
    const reversed = applyListQuery(enriched, narrowed).map((u) => u.name);
    expect(reversed).toStrictEqual(["Zack", "Alice"]);
  });
});
