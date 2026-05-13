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
import { profileHrefPreservingFilters } from "@/lib/users/navigation-links";

import { jqKeys } from "@/components/users/query-keys";

const SEARCH_COMMIT_MS = 320;

export type UsersDirectoryWorkspace = {
  readonly listQuery: UsersListQuery;
  readonly searchDraft: string;
  readonly scheduleSearchInput: (value: string) => void;
  readonly setSort: (sort: ListSort) => void;
  readonly setActivity: (activity: ActivityFilter) => void;
  readonly profileHref: (userId: number) => string;
  readonly goToProfile: (href: string) => void;

  readonly enriched: EnrichedUser[];
  readonly visibleRows: EnrichedUser[];

  readonly isInitialLoad: boolean;
  readonly loadError: Error | unknown | null;

  readonly retryAllQueries: () => Promise<unknown>;
};

/** Data, URL sync, and navigation for the users directory. No JSX. */
export function useUsersDirectoryWorkspace(): UsersDirectoryWorkspace {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const listQuery = useMemo(
    () => parseUsersListSearchParams(searchParams),
    [searchParams],
  );

  const replaceListUrl = useCallback(
    (patch: Partial<Pick<UsersListQuery, "q" | "sort" | "activity">>) => {
      const merged: UsersListQuery = {
        q: patch.q ?? listQuery.q,
        sort: patch.sort ?? listQuery.sort,
        activity: patch.activity ?? listQuery.activity,
      };
      const qs = serializeUsersListQuery(merged).toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [listQuery.activity, listQuery.q, listQuery.sort, pathname, router],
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
        replaceListUrl({ q: value });
      }, SEARCH_COMMIT_MS);
    },
    [replaceListUrl],
  );

  const setSort = useCallback(
    (sort: ListSort) => replaceListUrl({ sort }),
    [replaceListUrl],
  );

  const setActivity = useCallback(
    (activity: ActivityFilter) => replaceListUrl({ activity }),
    [replaceListUrl],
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

  const visibleRows = useMemo(
    () => applyListQuery(enriched, listQuery),
    [enriched, listQuery],
  );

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
    profileHref,
    goToProfile,
    enriched,
    visibleRows,
    isInitialLoad,
    loadError,
    retryAllQueries,
  };
}
