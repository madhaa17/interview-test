import type { ActivityFilter, ListSort } from "@/lib/json-placeholder/enrichment";

const SORT_VALUES: ReadonlySet<ListSort> = new Set([
  "name-asc",
  "name-desc",
  "pending-desc",
]);

const ACTIVITY_VALUES: ReadonlySet<ActivityFilter> = new Set([
  "all",
  "has_pending",
  "no_completed",
]);

export type UsersListQuery = {
  q: string;
  sort: ListSort;
  activity: ActivityFilter;
  /** One-based UI page (URL `page`). */
  page: number;
};

export const DEFAULT_USERS_LIST_QUERY: UsersListQuery = {
  q: "",
  sort: "name-asc",
  activity: "all",
  page: 1,
};

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw?.trim()) return fallback;
  const n = Number.parseInt(raw.trim(), 10);
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}

export function parseUsersListSearchParams(
  input: Pick<URLSearchParams, "get">,
): UsersListQuery {
  const rawQ = input.get("q") ?? "";
  const rawSort = input.get("sort");
  const rawActivity = input.get("activity");

  return {
    q: rawQ.trim(),
    sort: SORT_VALUES.has(rawSort as ListSort)
      ? (rawSort as ListSort)
      : "name-asc",
    activity: ACTIVITY_VALUES.has(rawActivity as ActivityFilter)
      ? (rawActivity as ActivityFilter)
      : "all",
    page: parsePositiveInt(input.get("page"), 1),
  };
}

export function serializeUsersListQuery(query: UsersListQuery): URLSearchParams {
  const params = new URLSearchParams();
  const q = query.q.trim();
  if (q) params.set("q", q);
  if (query.sort !== "name-asc") params.set("sort", query.sort);
  if (query.activity !== "all") params.set("activity", query.activity);
  if (query.page !== 1) params.set("page", String(query.page));
  return params;
}


