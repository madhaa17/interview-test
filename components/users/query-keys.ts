export const jqKeys = {
  users: ["jp", "users"] as const,
  posts: ["jp", "posts"] as const,
  todos: ["jp", "todos"] as const,
  user: (id: number) => ["jp", "user", id] as const,
};
