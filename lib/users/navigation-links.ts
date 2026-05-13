/**
 * Build profile / list URLs from serialized list filters (state preservation).
 */

import {
  parseUsersListSearchParams,
  serializeUsersListQuery,
} from "@/lib/users/list-params";

export function buildSerializedListQueryString(
  searchLike: Pick<URLSearchParams, "get">,
): string {
  const parsed = parseUsersListSearchParams(searchLike);
  return serializeUsersListQuery(parsed).toString();
}

export function profileHrefPreservingFilters(
  userId: number,
  searchLike: Pick<URLSearchParams, "get">,
): string {
  const qs = buildSerializedListQueryString(searchLike);
  return qs ? `/users/${userId}?${qs}` : `/users/${userId}`;
}

export function usersDirectoryHrefPreservingFilters(
  searchLike: Pick<URLSearchParams, "get">,
): string {
  const qs = buildSerializedListQueryString(searchLike);
  return qs ? `/users?${qs}` : "/users";
}
