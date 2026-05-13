/** Client-side slicing for `/users`; data is fetched in full from JSONPlaceholder. */

export const USERS_DIRECTORY_PAGE_SIZE = 5;

export type PaginationWindow<T> = Readonly<{
  slice: T[];
  requestedPage: number;
  effectivePage: number;
  totalPages: number;
  totalFiltered: number;
  pageSize: number;
}>;

/**
 * Clamp `requestedPage`, compute total pages from row count, slice for the UI.
 */
export function paginateRows<T>(
  rows: readonly T[],
  requestedPage: number,
  pageSize: number = USERS_DIRECTORY_PAGE_SIZE,
): PaginationWindow<T> {
  const totalFiltered = rows.length;
  const totalPages = Math.max(
    1,
    Math.ceil(totalFiltered / Math.max(1, pageSize)),
  );
  let page = requestedPage;

  if (!Number.isFinite(page) || Number.isNaN(page)) page = 1;
  page = Math.trunc(page);
  if (page < 1) page = 1;

  const effectivePage = Math.min(page, totalPages);
  const start = (effectivePage - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);

  return {
    slice,
    requestedPage,
    effectivePage,
    totalPages,
    totalFiltered,
    pageSize,
  };
}
