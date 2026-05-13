import { paginateRows, USERS_DIRECTORY_PAGE_SIZE } from "@/lib/users/paginate-users";

describe("paginateRows", () => {
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  it("slices deterministically against one-based pages", () => {
    expect(USERS_DIRECTORY_PAGE_SIZE).toBe(5);

    const first = paginateRows(rows, 1);
    expect(first.slice).toEqual([1, 2, 3, 4, 5]);
    expect(first.totalPages).toBe(2);
    expect(first.effectivePage).toBe(1);

    const second = paginateRows(rows, 2);
    expect(second.slice).toEqual([6, 7, 8, 9, 10]);
    expect(second.effectivePage).toBe(2);
  });

  it("guards malformed page numbers", () => {
    const clipped = paginateRows(rows, Number.NaN);
    expect(clipped.effectivePage).toBe(1);
    expect(clipped.slice).toEqual([1, 2, 3, 4, 5]);
  });

  it("clamp requested pages beyond the last bundle", () => {
    const p = paginateRows(rows, 99);
    expect(p.effectivePage).toBe(2);
    expect(p.slice).toEqual([6, 7, 8, 9, 10]);
  });
});
