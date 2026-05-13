"use client";

import { Suspense } from "react";

import { useUserDetailWorkspace } from "@/hooks/use-user-detail-workspace";

import {
  UserDetailMissingNotice,
  UserDetailReadyView,
  UserDetailRequestFailure,
  UserDetailSkeleton,
} from "@/components/users/views/user-detail-views";

function UserDetailContent({ userId }: Readonly<{ userId: number }>) {
  const ws = useUserDetailWorkspace(userId);

  if (ws.phase === "pending_user") {
    return <UserDetailSkeleton />;
  }

  if (ws.phase === "missing_user") {
    return (
      <UserDetailMissingNotice
        backHref={ws.backHref}
        attemptedId={ws.attemptedUserId}
      />
    );
  }

  if (ws.phase === "user_request_failed") {
    const message =
      ws.userErrorMessage ??
      "Something went wrong while loading this profile.";
    return (
      <UserDetailRequestFailure
        backHref={ws.backHref}
        message={message}
        onRetryDetail={() => ws.retryDetailBundle()}
      />
    );
  }

  const user = ws.user;
  if (!user) return <UserDetailSkeleton />;

  return (
    <UserDetailReadyView
      user={user}
      backHref={ws.backHref}
      supportingErrored={ws.supportingErrored}
      listsAwaitingSupportingData={ws.listsAwaitingSupportingData}
      supportingErrorMessage={ws.supportingErrorMessage}
      onRetrySupporting={() => ws.retryDetailBundle()}
      userPosts={ws.userPosts}
      userTodosCount={ws.userTodos.length}
      openTodos={ws.openTodos}
      doneTodos={ws.doneTodos}
    />
  );
}

/** Router supplies a numeric user id before mount when the slug is invalid. */

export default function UserDetailPageClient(props: Readonly<{ userId: number }>) {
  return (
    <Suspense fallback={<UserDetailSkeleton />}>
      <UserDetailContent userId={props.userId} />
    </Suspense>
  );
}
