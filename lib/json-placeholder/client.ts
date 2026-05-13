import type {
  JsonPlaceholderPost,
  JsonPlaceholderTodo,
  JsonPlaceholderUser,
} from "./types";

export const JSON_PLACEHOLDER_ORIGIN =
  process.env.NEXT_PUBLIC_JSONPLACEHOLDER_ORIGIN ??
  "https://jsonplaceholder.typicode.com";

async function fetchJson<T>(href: string, init?: RequestInit): Promise<T> {
  const res = await fetch(href, init);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export function usersUrl(): string {
  return `${JSON_PLACEHOLDER_ORIGIN}/users`;
}

export function postsUrl(): string {
  return `${JSON_PLACEHOLDER_ORIGIN}/posts`;
}

export function todosUrl(): string {
  return `${JSON_PLACEHOLDER_ORIGIN}/todos`;
}

export function userUrl(id: number): string {
  return `${JSON_PLACEHOLDER_ORIGIN}/users/${id}`;
}

export function fetchUsers(): Promise<JsonPlaceholderUser[]> {
  return fetchJson<JsonPlaceholderUser[]>(usersUrl());
}

export function fetchPosts(): Promise<JsonPlaceholderPost[]> {
  return fetchJson<JsonPlaceholderPost[]>(postsUrl());
}

export function fetchTodos(): Promise<JsonPlaceholderTodo[]> {
  return fetchJson<JsonPlaceholderTodo[]>(todosUrl());
}

/** Server-only friendly fetch for metadata (bonus ISR). */
export async function fetchUserForMetadata(
  id: number,
): Promise<JsonPlaceholderUser | null> {
  const res = await fetch(userUrl(id), {
    next: { revalidate: 60 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<JsonPlaceholderUser>;
}

/** Client-safe: null when JSONPlaceholder responds 404 for unknown user id. */
export async function fetchUserById(
  id: number,
): Promise<JsonPlaceholderUser | null> {
  const res = await fetch(userUrl(id));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<JsonPlaceholderUser>;
}
