/**
 * Reads every row of a query, one page at a time. The hosted API caps each response (max_rows, 1000 here), so a
 * single select can silently return a partial list. Every caller must order by a unique key, so that pages do not
 * overlap or skip rows. The loop stops at the first empty page, which is correct even when the server caps a page
 * below the requested size.
 */
export const PAGE_SIZE = 1000;
const MAX_PAGES = 10_000; // a guard against a reader that never returns an empty page

export type PageResult<T> = { data: T[] | null; error: { message: string } | null };

export async function readAllPages<T>(
  readPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
): Promise<{ rows: T[]; error: string | null }> {
  const rows: T[] = [];
  let from = 0;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { data, error } = await readPage(from, from + PAGE_SIZE - 1);
    if (error) return { rows, error: error.message };
    const batch = data ?? [];
    if (batch.length === 0) return { rows, error: null };
    rows.push(...batch);
    // Advance by the rows actually returned, so a server that caps a page below PAGE_SIZE cannot skip rows.
    from += batch.length;
  }
  return { rows, error: "page limit reached" };
}
