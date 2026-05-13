"use client";

import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import {
  fetchPosts,
  fetchTodos,
  fetchUserById,
} from "@/lib/json-placeholder/client";
import type {
  JsonPlaceholderPost,
  JsonPlaceholderTodo,
  JsonPlaceholderUser,
} from "@/lib/json-placeholder/types";
import { usersDirectoryHrefPreservingFilters } from "@/lib/users/navigation-links";

import { jqKeys } from "@/components/users/query-keys";

export type UserDetailPhase =
  | "pending_user"
  | "missing_user"
  | "user_request_failed"
  | "ready";

export type UserDetailWorkspace = {
  readonly phase: UserDetailPhase;
  readonly backHref: string;
  readonly attemptedUserId: number;

  readonly user: JsonPlaceholderUser | null;
  readonly userErrorMessage: string | null;

  readonly supportingErrored: boolean;
  readonly listsAwaitingSupportingData: boolean;

  readonly userPosts: JsonPlaceholderPost[];
  readonly userTodos: JsonPlaceholderTodo[];
  readonly openTodos: JsonPlaceholderTodo[];
  readonly doneTodos: JsonPlaceholderTodo[];

  readonly supportingErrorMessage: string;

  readonly retryDetailBundle: () => Promise<unknown>;
};

/** One user slice over shared posts/todos queries. No JSX. */
export function useUserDetailWorkspace(userId: number): UserDetailWorkspace {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const backHref = useMemo(
    () => usersDirectoryHrefPreservingFilters(searchParams),
    [searchParams],
  );

  const [userQuery, postsQuery, todosQuery] = useQueries({
    queries: [
      {
        queryKey: jqKeys.user(userId),
        queryFn: () => fetchUserById(userId),
      },
      { queryKey: jqKeys.posts, queryFn: fetchPosts },
      { queryKey: jqKeys.todos, queryFn: fetchTodos },
    ],
  });

  const userPosts = useMemo<JsonPlaceholderPost[]>(() => {
    if (!postsQuery.data) return [];
    return postsQuery.data.filter((p) => p.userId === userId);
  }, [postsQuery.data, userId]);

  const userTodos = useMemo<JsonPlaceholderTodo[]>(() => {
    if (!todosQuery.data) return [];
    return todosQuery.data.filter((t) => t.userId === userId);
  }, [todosQuery.data, userId]);

  const openTodos = useMemo(
    () => userTodos.filter((t) => !t.completed),
    [userTodos],
  );

  const doneTodos = useMemo(
    () => userTodos.filter((t) => t.completed),
    [userTodos],
  );

  const supportingErrored = postsQuery.isError || todosQuery.isError;
  const badgesReady =
    postsQuery.status === "success" && todosQuery.status === "success";
  const listsAwaitingSupportingData = !supportingErrored && !badgesReady;

  const supportingErrorMessage =
    (postsQuery.error instanceof Error ? postsQuery.error.message : null) ??
    (todosQuery.error instanceof Error ? todosQuery.error.message : null) ??
    "Could not load posts or todos.";

  const retryDetailBundle = useCallback(() => {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: jqKeys.user(userId) }),
      queryClient.invalidateQueries({ queryKey: jqKeys.posts }),
      queryClient.invalidateQueries({ queryKey: jqKeys.todos }),
    ]);
  }, [queryClient, userId]);

  let phase: UserDetailPhase = "pending_user";
  let user: JsonPlaceholderUser | null = null;
  let userErrorMessage: string | null = null;

  if (!userQuery.isPending) {
    if (userQuery.isError) {
      phase = "user_request_failed";
      userErrorMessage =
        userQuery.error instanceof Error
          ? userQuery.error.message
          : "Something went wrong while loading this profile.";
    } else if (userQuery.data === null) {
      phase = "missing_user";
    } else {
      phase = "ready";
      user = userQuery.data;
    }
  }

  return {
    phase,
    backHref,
    attemptedUserId: userId,
    user,
    userErrorMessage,
    supportingErrored,
    listsAwaitingSupportingData,
    userPosts,
    userTodos,
    openTodos,
    doneTodos,
    supportingErrorMessage,
    retryDetailBundle,
  };
}
