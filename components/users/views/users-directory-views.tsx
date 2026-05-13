"use client";

import Link from "next/link";
import type { KeyboardEvent } from "react";
import { useId } from "react";

import type {
  ActivityFilter,
  EnrichedUser,
  ListSort,
} from "@/lib/json-placeholder/enrichment";
import type { UsersListQuery } from "@/lib/users/list-params";
import type { PaginationWindow } from "@/lib/users/paginate-users";
import { normalizeWebsiteHref } from "@/lib/url/normalize-website-href";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function UsersDirectoryLoadError(props: Readonly<{
  message: string;
  onRetry: () => void | Promise<unknown>;
}>) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Alert variant="destructive">
        <AlertTitle>Something went wrong</AlertTitle>
        <AlertDescription>{props.message}</AlertDescription>
      </Alert>
      <Button
        type="button"
        variant="outline"
        className="mt-4"
        onClick={() => {
          void props.onRetry();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export type UsersPaginationState = Omit<PaginationWindow<EnrichedUser>, "slice">;

export type UsersDirectoryScreenProps = Readonly<{
  listQuery: UsersListQuery;
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
  onSortChange: (sort: ListSort) => void;
  onActivityChange: (activity: ActivityFilter) => void;
  onPageChange: (page: number) => void;
  paginatedRows: EnrichedUser[];
  pagination: UsersPaginationState;
  profileHrefFor: (userId: number) => string;
  onNavigateToProfile: (href: string) => void;
}>;

/** Users directory layout: filters + table/cards only (no fetching). */
export function UsersDirectoryScreen(props: UsersDirectoryScreenProps) {
  const searchFieldId = useId();
  const sortFieldId = useId();
  const activityFieldId = useId();

  const {
    listQuery,
    paginatedRows,
    pagination,
  } = props;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Users
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm">
          Activity is derived from JSONPlaceholder posts and todos. Filters plus
          pagination are kept in the URL so bookmarks and back navigation stay
          stable.
        </p>
      </header>

      <section
        className="grid gap-4 rounded-xl border border-border/60 bg-card/40 p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Filters and sorting"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={searchFieldId}>Search</Label>
          <Input
            id={searchFieldId}
            name="q"
            type="search"
            placeholder="Name or email"
            value={props.searchDraft}
            onChange={(e) => props.onSearchDraftChange(e.target.value)}
            autoComplete="off"
            className="min-h-10"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label id={sortFieldId}>Sort</Label>
          <Select
            value={listQuery.sort}
            onValueChange={(v) => props.onSortChange(v as ListSort)}
          >
            <SelectTrigger
              aria-labelledby={sortFieldId}
              className="min-h-10 w-full"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Name (A–Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z–A)</SelectItem>
              <SelectItem value="pending-desc">Most pending todos</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-2">
          <Label id={activityFieldId}>Activity filter</Label>
          <Select
            value={listQuery.activity}
            onValueChange={(v) =>
              props.onActivityChange(v as ActivityFilter)
            }
          >
            <SelectTrigger
              aria-labelledby={activityFieldId}
              className="min-h-10 w-full"
            >
              <SelectValue placeholder="Filter by activity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All users</SelectItem>
              <SelectItem value="has_pending">Has pending todos</SelectItem>
              <SelectItem value="no_completed">No completed todos</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {pagination.totalFiltered === 0 ? (
        <Alert>
          <AlertTitle>No users match</AlertTitle>
          <AlertDescription>
            Try loosening search or clearing activity filters — nothing in the
            current view matches all criteria.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="hidden md:block">
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-xs">
          <Table aria-label="Users overview">
            <caption className="sr-only">
              Responsive table linking to user profiles with activity counts.
            </caption>
            <TableHeader className="bg-muted/40">
              <TableRow className="border-border/80 hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Website</TableHead>
                <TableHead>Posts</TableHead>
                <TableHead>Todos · done</TableHead>
                <TableHead>Todos · open</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRows.map((user) => (
                <UsersDirectoryTableRow
                  key={user.id}
                  user={user}
                  href={props.profileHrefFor(user.id)}
                  onNavigateToProfile={props.onNavigateToProfile}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <ul className="grid gap-4 md:hidden">
        {paginatedRows.map((user) => {
          const href = props.profileHrefFor(user.id);
          const w = normalizeWebsiteHref(user.website);
          return (
            <li key={user.id}>
              <Card size="sm" className="border-border/60">
                <CardHeader className="border-border/80 border-b">
                  <CardTitle className="text-lg leading-snug">
                    <Link
                      href={href}
                      className="break-words outline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {user.name || "Untitled"}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 pt-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Email · </span>
                    <span className="break-all">{user.email}</span>
                  </div>
                  {w ? (
                    <div>
                      <span className="text-muted-foreground">Site · </span>
                      <a
                        href={w}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-primary underline-offset-4 outline-offset-2 hover:underline"
                      >
                        {user.website}
                      </a>
                    </div>
                  ) : (
                    <div className="text-muted-foreground">Website —</div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary">
                      Posts · {user.postCount}
                    </Badge>
                    <Badge variant="secondary">
                      Done · {user.todosCompleted}
                    </Badge>
                    <Badge
                      variant={user.todosPending > 0 ? "default" : "outline"}
                    >
                      Open · {user.todosPending}
                    </Badge>
                  </div>
                </CardContent>
                <CardFooter className="border-border/80 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="w-full"
                  >
                    <Link href={href}>View profile</Link>
                  </Button>
                </CardFooter>
              </Card>
            </li>
          );
        })}
      </ul>

      <UsersDirectoryPagerFooter
        pagination={pagination}
        onPageChange={props.onPageChange}
      />
    </div>
  );
}

function UsersDirectoryPagerFooter(props: Readonly<{
  pagination: UsersPaginationState;
  onPageChange: (page: number) => void;
}>) {
  const { pagination, onPageChange } = props;
  const {
    effectivePage,
    totalPages,
    totalFiltered,
    pageSize,
  } = pagination;

  if (totalFiltered <= 0) return null;

  const rangeStart = (effectivePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalFiltered, effectivePage * pageSize);
  const hasMultiplePages = totalPages > 1;
  const pageIndexes = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div
      className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4"
      aria-label="Table pagination"
    >
      <p
        className="text-muted-foreground text-center text-sm md:text-left"
        aria-live="polite"
      >
        <span className="tabular-nums">
          {rangeStart}–{rangeEnd}
        </span>
        {" of "}
        <span className="tabular-nums">{totalFiltered}</span>
        {hasMultiplePages ? (
          <>
            {" · "}
            <span className="tabular-nums">
              {effectivePage}/{totalPages}
            </span>
          </>
        ) : null}
      </p>

      {hasMultiplePages ? (
        <Pagination className="mx-0 w-full justify-center md:w-auto md:max-w-none md:flex-none md:justify-end">
          <PaginationContent className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1"
                aria-label="Go to previous page"
                disabled={effectivePage <= 1}
                onClick={() => onPageChange(effectivePage - 1)}
              >
                <ChevronLeft className="size-4" />
                Prev
              </Button>
            </PaginationItem>
            {pageIndexes.map((page) => (
              <PaginationItem key={page}>
                <Button
                  type="button"
                  size="sm"
                  aria-label={`Page ${page}`}
                  aria-current={effectivePage === page ? "page" : undefined}
                  variant={effectivePage === page ? "default" : "ghost"}
                  className={cn(
                    "min-w-9 px-2 tabular-nums",
                    effectivePage === page && "pointer-events-none shadow-xs",
                  )}
                  onClick={() => onPageChange(page)}
                >
                  {page}
                </Button>
              </PaginationItem>
            ))}
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1"
                aria-label="Go to next page"
                disabled={effectivePage >= totalPages}
                onClick={() => onPageChange(effectivePage + 1)}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  );
}

function UsersDirectoryTableRow(props: Readonly<{
  user: EnrichedUser;
  href: string;
  onNavigateToProfile: (href: string) => void;
}>) {
  const { user, href, onNavigateToProfile } = props;
  const w = normalizeWebsiteHref(user.website);

  const activate = () => {
    onNavigateToProfile(href);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate();
    }
  };

  return (
    <TableRow
      tabIndex={0}
      aria-label={`Open profile for ${user.name}`}
      onClick={activate}
      onKeyDown={onKeyDown}
      className="cursor-pointer outline-offset-[-2px] hover:bg-muted/35 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
    >
      <TableCell className="max-w-[14rem]">
        <Link
          href={href}
          prefetch
          tabIndex={-1}
          className="text-primary inline-flex min-h-11 items-center whitespace-normal py-3 font-medium underline-offset-4 outline-offset-2 break-words hover:underline focus-visible:rounded-sm"
          scroll
          onClick={(e) => e.stopPropagation()}
          onAuxClick={(e) => e.stopPropagation()}
        >
          {user.name}
        </Link>
      </TableCell>
      <TableCell className="whitespace-normal break-all">
        <span>{user.email}</span>
      </TableCell>
      <TableCell className="whitespace-normal break-all">
        {w ? (
          <a
            href={w}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary inline-flex min-h-9 items-center rounded-sm px-1 underline-offset-4 outline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(e) => e.stopPropagation()}
          >
            {user.website}
          </a>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell>{user.postCount}</TableCell>
      <TableCell>{user.todosCompleted}</TableCell>
      <TableCell>{user.todosPending}</TableCell>
    </TableRow>
  );
}
