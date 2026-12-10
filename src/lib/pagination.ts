export function resolvePagination(
  pageParameter: string | undefined,
  totalItems: number,
  pageSize: number,
) {
  const parsedPage = Number(pageParameter);
  const requestedPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return {
    page: Math.min(requestedPage, totalPages),
    totalPages,
  };
}
