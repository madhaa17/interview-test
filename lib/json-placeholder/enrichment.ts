import type {
  JsonPlaceholderPost,
  JsonPlaceholderTodo,
  JsonPlaceholderUser,
} from "./types";

export type EnrichedUser = JsonPlaceholderUser & {
  postCount: number;
  todosCompleted: number;
  todosPending: number;
};

export function enrichUsers(
  users: JsonPlaceholderUser[],
  posts: JsonPlaceholderPost[],
  todos: JsonPlaceholderTodo[],
): EnrichedUser[] {
  const postCount = countByUserId(posts.map((p) => p.userId));
  const { completedByUser, pendingByUser } = splitTodosByUser(todos);

  return users.map((user) => ({
    ...user,
    postCount: postCount.get(user.id) ?? 0,
    todosCompleted: completedByUser.get(user.id) ?? 0,
    todosPending: pendingByUser.get(user.id) ?? 0,
  }));
}

function countByUserId(userIds: number[]): Map<number, number> {
  const map = new Map<number, number>();
  for (const id of userIds) {
    map.set(id, (map.get(id) ?? 0) + 1);
  }
  return map;
}

function splitTodosByUser(todos: JsonPlaceholderTodo[]): {
  completedByUser: Map<number, number>;
  pendingByUser: Map<number, number>;
} {
  const completedByUser = new Map<number, number>();
  const pendingByUser = new Map<number, number>();
  for (const t of todos) {
    if (t.completed) {
      completedByUser.set(t.userId, (completedByUser.get(t.userId) ?? 0) + 1);
    } else {
      pendingByUser.set(t.userId, (pendingByUser.get(t.userId) ?? 0) + 1);
    }
  }
  return { completedByUser, pendingByUser };
}

export type ListSort =
  | "name-asc"
  | "name-desc"
  | "pending-desc";

export type ActivityFilter =
  | "all"
  | "has_pending"
  | "no_completed";
