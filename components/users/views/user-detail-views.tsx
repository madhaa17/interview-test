"use client";

import { CheckIcon, ChevronLeft } from "lucide-react";
import Link from "next/link";

import type {
  JsonPlaceholderPost,
  JsonPlaceholderTodo,
  JsonPlaceholderUser,
} from "@/lib/json-placeholder/types";
import { normalizeWebsiteHref } from "@/lib/url/normalize-website-href";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export function UserDetailSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-9 w-full max-w-sm" />
      <Skeleton className="h-[320px] w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function UserDetailMissingNotice(props: Readonly<{
  backHref: string;
  attemptedId: number;
}>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6">
      <Alert variant="destructive">
        <AlertTitle>User not found</AlertTitle>
        <AlertDescription>
          There isn’t anyone with ID {props.attemptedId} in the demo dataset —
          verify the identifier or jump back to the directory.
        </AlertDescription>
      </Alert>
      <Button variant="outline" size="lg" className="w-fit min-h-11" asChild>
        <Link
          href={props.backHref}
          className="inline-flex items-center gap-1.5"
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
          Back to list
        </Link>
      </Button>
    </div>
  );
}

export function UserDetailRequestFailure(props: Readonly<{
  backHref: string;
  message: string;
  onRetryDetail: () => void | Promise<unknown>;
}>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-8 sm:px-6">
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{props.message}</AlertDescription>
      </Alert>
      <Button variant="outline" className="mt-4 self-start" asChild>
        <Link
          href={props.backHref}
          className="inline-flex items-center gap-1.5"
        >
          <ChevronLeft className="size-4 shrink-0" aria-hidden />
          Back to list
        </Link>
      </Button>
      <Button
        type="button"
        variant="secondary"
        className="mt-2 self-start"
        onClick={() => {
          void props.onRetryDetail();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export type UserDetailReadyViewProps = Readonly<{
  user: JsonPlaceholderUser;
  backHref: string;
  supportingErrored: boolean;
  listsAwaitingSupportingData: boolean;
  supportingErrorMessage: string;
  onRetrySupporting: () => void | Promise<unknown>;
  userPosts: JsonPlaceholderPost[];
  userTodosCount: number;
  openTodos: JsonPlaceholderTodo[];
  doneTodos: JsonPlaceholderTodo[];
}>;

/** Profile shell with contact/company/posts/todos; no fetching. */
export function UserDetailReadyView(props: UserDetailReadyViewProps) {
  const {
    user,
    backHref,
    supportingErrored,
    listsAwaitingSupportingData,
    supportingErrorMessage,
    onRetrySupporting,
    userPosts,
    userTodosCount,
    openTodos,
    doneTodos,
  } = props;

  const site = normalizeWebsiteHref(user.website);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" asChild className="shrink-0">
          <Link href={backHref} className="inline-flex items-center gap-1.5">
            <ChevronLeft className="size-4 shrink-0" aria-hidden />
            Back to list
          </Link>
        </Button>
        <Badge variant="secondary" className="shrink-0">
          @{user.username}
        </Badge>
      </div>

      {supportingErrored ? (
        <Alert variant="destructive">
          <AlertTitle>Supporting data failed</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-2">
            {supportingErrorMessage}
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              type="button"
              onClick={() => {
                void onRetrySupporting();
              }}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <Card className="border-border/70">
        <CardHeader className="border-border/80 gap-3 border-b">
          <CardTitle className="text-xl leading-snug sm:text-2xl break-words">
            {user.name}
          </CardTitle>
          <CardDescription className="flex flex-wrap gap-2">
            {supportingErrored ? (
              <span className="text-muted-foreground text-sm leading-relaxed">
                Activity metrics unavailable due to loading errors.
              </span>
            ) : listsAwaitingSupportingData ? (
              <>
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-5 w-28" />
              </>
            ) : (
              <>
                <Badge variant="outline">Posts · {userPosts.length}</Badge>
                <Badge variant="outline">Todos · {userTodosCount}</Badge>
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 pt-6">
          <section className="grid gap-2 text-sm">
            <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Contact
            </h2>
            <dl className="grid gap-2">
              <div className="grid gap-0.5">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="break-all">{user.email}</dd>
              </div>
              <div className="grid gap-0.5">
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{user.phone}</dd>
              </div>
              <div className="grid gap-0.5">
                <dt className="text-muted-foreground">Website</dt>
                <dd className="break-all">
                  {site ? (
                    <a
                      href={site}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      {user.website}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <Separator />

          <section className="grid gap-2">
            <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Company
            </h2>
            <p className="text-base leading-snug font-medium break-words">
              {user.company.name}
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed italic break-words">
              “{user.company.catchPhrase}”
            </p>
          </section>

          <Separator />

          <section className="grid gap-2 text-sm">
            <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Address
            </h2>
            <address className="leading-relaxed break-words not-italic">
              {[
                `${user.address.street}, ${user.address.suite}`,
                user.address.city,
                user.address.zipcode,
              ].join(", ")}
            </address>
          </section>
        </CardContent>
      </Card>

      {supportingErrored ? null : listsAwaitingSupportingData ? (
        <div className="grid gap-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <>
          <PostsSection posts={userPosts} />
          <TodosSection openTodos={openTodos} doneTodos={doneTodos} />
        </>
      )}
    </div>
  );
}

function PostsSection(props: Readonly<{ posts: JsonPlaceholderPost[] }>) {
  return (
    <Card className="border-border/70">
      <CardHeader className="border-border/80 border-b">
        <CardTitle className="text-lg">Posts</CardTitle>
        <CardDescription>
          Showing title and teaser only — tap nothing is required here.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {props.posts.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No posts published for this user in the sandbox dataset.
          </p>
        ) : (
          <ul className="flex max-h-80 flex-col gap-4 overflow-auto pr-1">
            {props.posts.slice(0, 12).map((post) => (
              <li
                key={post.id}
                className="border-border/70 rounded-lg border bg-muted/40 px-4 py-3"
              >
                <p className="line-clamp-2 font-medium leading-snug break-words">
                  {post.title}
                </p>
                <p className="text-muted-foreground mt-1 line-clamp-3 text-xs leading-relaxed break-words">
                  {post.body}
                </p>
              </li>
            ))}
            {props.posts.length > 12 ? (
              <li className="text-muted-foreground text-center text-xs">
                Showing first 12 of {props.posts.length} posts
              </li>
            ) : null}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function TodosSection(props: Readonly<{
  openTodos: JsonPlaceholderTodo[];
  doneTodos: JsonPlaceholderTodo[];
}>) {
  const { openTodos, doneTodos } = props;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="border-border/70">
        <CardHeader className="border-border/80 border-b">
          <CardTitle className="text-lg">
            Todos · open ({openTodos.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="max-h-64 overflow-auto pt-4">
          {openTodos.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nothing pending.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {openTodos.map((t) => (
                <li
                  key={t.id}
                  className="text-sm leading-snug break-words rounded-md bg-muted/50 px-3 py-2"
                >
                  {t.title}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      <Card className="border-border/70">
        <CardHeader className="border-border/80 border-b">
          <CardTitle className="text-lg">
            Todos · done ({doneTodos.length})
          </CardTitle>
          <CardDescription>
            Completed tasks — same layout as open, with a clear done state.
          </CardDescription>
        </CardHeader>
        <CardContent className="max-h-64 overflow-auto pt-4">
          {doneTodos.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No completed todos yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {doneTodos.slice(0, 8).map((t) => (
                <li
                  key={t.id}
                  className="border-border/60 bg-muted/30 flex gap-2.5 rounded-md border px-3 py-2 text-sm leading-snug break-words"
                >
                  <span
                    className="text-primary mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/10"
                    aria-hidden
                  >
                    <CheckIcon className="size-2.5 stroke-[3]" />
                  </span>
                  <span className="text-muted-foreground min-w-0 line-through decoration-muted-foreground/60">
                    {t.title}
                  </span>
                </li>
              ))}
              {doneTodos.length > 8 ? (
                <li className="text-muted-foreground px-1 pt-0.5 text-center text-xs">
                  +{doneTodos.length - 8} more completed todos
                </li>
              ) : null}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
