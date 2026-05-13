"use client";

import { useQueries, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ActivityFilter, EnrichedUser, ListSort } from "@/lib/json-placeholder/enrichment";
import { enrichUsers } from "@/lib/json-placeholder/enrichment";
import {
  fetchPosts,
  fetchTodos,
  fetchUsers,
} from "@/lib/json-placeholder/client";
import { applyListQuery } from "@/lib/users/filter-sort";
import {
  parseUsersListSearchParams,
  serializeUsersListQuery,
  type UsersListQuery,
} from "@/lib/users/list-params";
import type { PaginationWindow } from "@/lib/users/paginate-users";
import { paginateRows } from "@/lib/users/paginate-users";
import { profileHrefPreservingFilters } from "@/lib/users/navigation-links";

import { jqKeys } from "@/components/users/query-keys";

const SEARCH_COMMIT_MS = 320;

export type UsersPaginationState = Omit<PaginationWindow<EnrichedUser>, "slice">;

export type UsersDirectoryWorkspace = {
  readonly listQuery: UsersListQuery;
  readonly searchDraft: string;
  readonly scheduleSearchInput: (value: string) => void;
  readonly setSort: (sort: ListSort) => void;
  readonly setActivity: (activity: ActivityFilter) => void;
  readonly setPage: (page: number) => void;
  readonly profileHref: (userId: number) => string;
  readonly goToProfile: (href: string) => void;

  readonly enriched: EnrichedUser[];
  /** Full row set matching filters (pre-pagination). */
  readonly filteredRows: EnrichedUser[];
  /** Rows for current page slice. */
  readonly paginatedRows: EnrichedUser[];
  readonly pagination: UsersPaginationState;

  readonly isInitialLoad: boolean;
  readonly loadError: Error | unknown | null;

  readonly retryAllQueries: () => Promise<unknown>;
};

/** Data, URL sync, navigation, and paging for `/users`. No JSX. */
export function useUsersDirectoryWorkspace(): UsersDirectoryWorkspace {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchSnapshot = searchParams.toString();

  const listQuery = useMemo(
    () =>
      parseUsersListSearchParams(
        new URLSearchParams(searchSnapshot),
      ),
    [searchSnapshot],
  );

  const replaceQuery = useCallback(
    (patch: Partial<UsersListQuery>) => {
      const filtersDirty =
        "q" in patch || "sort" in patch || "activity" in patch;

      const merged: UsersListQuery = {
        q: patch.q !== undefined ? patch.q : listQuery.q,
        sort: patch.sort !== undefined ? patch.sort : listQuery.sort,
        activity:
          patch.activity !== undefined ? patch.activity : listQuery.activity,
        page: filtersDirty ? 1 : patch.page ?? listQuery.page,
      };

      const qs = serializeUsersListQuery(merged).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [
      listQuery.activity,
      listQuery.page,
      listQuery.q,
      listQuery.sort,
      pathname,
      router,
    ],
  );

  const [searchDraft, setSearchDraft] = useState(listQuery.q);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- router updates search params without remounting */
    setSearchDraft(listQuery.q);
  }, [listQuery.q]);

  const scheduleSearchInput = useCallback(
    (value: string) => {
      setSearchDraft(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        replaceQuery({ q: value });
      }, SEARCH_COMMIT_MS);
    },
    [replaceQuery],
  );

  const setSort = useCallback((sort: ListSort) => {
    replaceQuery({ sort });
  }, [replaceQuery]);

  const setActivity = useCallback((activity: ActivityFilter) => {
    replaceQuery({ activity });
  }, [replaceQuery]);

  const setPage = useCallback(
    (page: number) => {
      replaceQuery({ page });
    },
    [replaceQuery],
  );

  const profileHref = useCallback(
    (userId: number) => profileHrefPreservingFilters(userId, searchParams),
    [searchParams],
  );

  const goToProfile = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

  const [usersQuery, postsQuery, todosQuery] = useQueries({
    queries: [
      { queryKey: jqKeys.users, queryFn: fetchUsers },
      { queryKey: jqKeys.posts, queryFn: fetchPosts },
      { queryKey: jqKeys.todos, queryFn: fetchTodos },
    ],
  });

  const loadError =
    usersQuery.error ?? postsQuery.error ?? todosQuery.error ?? null;

  const pendingAny =
    usersQuery.isPending || postsQuery.isPending || todosQuery.isPending;

  const enriched = useMemo(() => {
    if (
      usersQuery.data == null ||
      postsQuery.data == null ||
      todosQuery.data == null
    ) {
      return [] as EnrichedUser[];
    }
    return enrichUsers(usersQuery.data, postsQuery.data, todosQuery.data);
  }, [usersQuery.data, postsQuery.data, todosQuery.data]);

  const filteredRows = useMemo(
    () => applyListQuery(enriched, listQuery),
    [enriched, listQuery],
  );

  const pagination = useMemo(
    () => paginateRows(filteredRows, listQuery.page),
    [filteredRows, listQuery.page],
  );

  const { slice: paginatedRows, ...paginationState } = pagination;

  useEffect(() => {
    if (pendingAny || filteredRows.length === 0) return;
    if (paginationState.effectivePage !== listQuery.page) {
      replaceQuery({ page: paginationState.effectivePage });
    }
  }, [
    filteredRows.length,
    listQuery.page,
    paginationState.effectivePage,
    pendingAny,
    replaceQuery,
  ]);

  const isInitialLoad = pendingAny && enriched.length === 0;

  const retryAllQueries = useCallback(() => {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: jqKeys.users }),
      queryClient.invalidateQueries({ queryKey: jqKeys.posts }),
      queryClient.invalidateQueries({ queryKey: jqKeys.todos }),
    ]);
  }, [queryClient]);

  return {
    listQuery,
    searchDraft,
    scheduleSearchInput,
    setSort,
    setActivity,
    setPage,
    profileHref,
    goToProfile,
    enriched,
    filteredRows,
    paginatedRows,
    pagination: paginationState,
    isInitialLoad,
    loadError,
    retryAllQueries,
  };
}
