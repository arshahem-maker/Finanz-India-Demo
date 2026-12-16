import { describe, expect, it } from "vitest";

import { PAGE_SIZE, readAllPages } from "./paged";

/** A fake table of `total` rows ordered 0..total-1, served in pages, like the hosted API. */
function fakeTable(total: number, failAtPage?: number) {
  const calls: Array<[number, number]> = [];
  const read = (from: number, to: number) => {
    calls.push([from, to]);
    if (failAtPage !== undefined && from === failAtPage * PAGE_SIZE) {
      return Promise.resolve({ data: null, error: { message: "boom" } });
    }
    const end = Math.min(to + 1, total);
    const data = Array.from({ length: Math.max(0, end - from) }, (_, index) => ({
      id: from + index,
    }));
    return Promise.resolve({ data, error: null });
  };
  return { read, calls };
}

describe("readAllPages", () => {
  it("returns every row across several pages, in order, and stops on the first empty page", async () => {
    const table = fakeTable(2500);
    const result = await readAllPages(table.read);
    expect(result.error).toBeNull();
    expect(result.rows).toHaveLength(2500);
    expect(result.rows.map((row) => row.id)).toEqual(Array.from({ length: 2500 }, (_, i) => i));
    // The cursor advances by the rows returned, so the last request starts after the final row.
    expect(table.calls).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
      [2500, 3499],
    ]);
  });

  it("reads one more page when the table is an exact multiple of the page size, and does not duplicate rows", async () => {
    const table = fakeTable(PAGE_SIZE);
    const result = await readAllPages(table.read);
    expect(result.rows).toHaveLength(PAGE_SIZE);
    expect(table.calls).toHaveLength(2);
  });

  it("returns an empty list without error for an empty table", async () => {
    const result = await readAllPages(fakeTable(0).read);
    expect(result).toEqual({ rows: [], error: null });
  });

  it("keeps the rows read so far and reports the error when a later page fails", async () => {
    const result = await readAllPages(fakeTable(2500, 1).read);
    expect(result.error).toBe("boom");
    expect(result.rows).toHaveLength(PAGE_SIZE);
  });

  it("loses no rows when the server caps a page below the requested size", async () => {
    const reads: number[] = [];
    const capped = (from: number) => {
      reads.push(from);
      // The server returns at most 300 rows per request, out of 700 in total, from the offset it is given.
      const end = Math.min(from + 300, 700);
      const data = Array.from({ length: Math.max(0, end - from) }, (_, i) => ({ id: from + i }));
      return Promise.resolve({ data, error: null });
    };
    const result = await readAllPages(capped);
    expect(result.rows.map((row) => row.id)).toEqual(Array.from({ length: 700 }, (_, i) => i));
    expect(reads).toEqual([0, 300, 600, 700]);
  });
});
