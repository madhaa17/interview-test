"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { useUsersDirectoryWorkspace } from "@/hooks/use-users-directory-workspace";

import { Skeleton } from "@/components/ui/skeleton";

import {
  UsersDirectoryLoadError,
  UsersDirectoryScreen,
} from "@/components/users/views/users-directory-views";

function UsersListInner() {
  const ws = useUsersDirectoryWorkspace();

  const errorMessage =
    ws.loadError instanceof Error
      ? ws.loadError.message
      : ws.loadError
        ? "Unexpected error while loading."
        : null;

  if (ws.isInitialLoad) return <UsersFallback />;

  if (ws.loadError && errorMessage != null) {
    return (
      <UsersDirectoryLoadError
        message={errorMessage}
        onRetry={() => ws.retryAllQueries()}
      />
    );
  }

  return (
    <UsersDirectoryScreen
      listQuery={ws.listQuery}
      searchDraft={ws.searchDraft}
      onSearchDraftChange={ws.scheduleSearchInput}
      onSortChange={ws.setSort}
      onActivityChange={ws.setActivity}
      onPageChange={ws.setPage}
      paginatedRows={ws.paginatedRows}
      pagination={ws.pagination}
      profileHrefFor={ws.profileHref}
      onNavigateToProfile={ws.goToProfile}
    />
  );
}

export function UsersFallback() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 max-w-xl w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full sm:col-span-2" />
      </div>
      <div className="hidden rounded-xl border border-border/60 md:block">
        <Skeleton className="h-[420px] w-full rounded-none" />
      </div>
      <div className="grid gap-4 md:hidden">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    </div>
  );
}

export function UsersLayoutShell(
  props: Readonly<{ children: ReactNode }>,
) {
  return (
    <>
      <nav className="border-border/80 bg-muted/40 border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="text-muted-foreground rounded-sm px-2 py-1 text-sm outline-offset-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Home
          </Link>
          <Link
            href="/users"
            className="rounded-sm px-2 py-1 text-sm font-medium text-foreground outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring"
          >
            Users
          </Link>
        </div>
      </nav>
      {props.children}
    </>
  );
}

export function UsersPageClient() {
  return (
    <Suspense fallback={<UsersFallback />}>
      <UsersListInner />
    </Suspense>
  );
}
