import { describe, expect, it } from "vitest";
import { resolvePagination } from "./pagination";

describe("resolvePagination", () => {
  it("calculates pages and clamps the requested page to the last page", () => {
    expect(resolvePagination("99", 21, 10)).toEqual({
      page: 3,
      totalPages: 3,
    });
  });

  it("falls back to the first page for invalid page parameters", () => {
    expect(resolvePagination("0", 21, 10)).toEqual({
      page: 1,
      totalPages: 3,
    });
    expect(resolvePagination("nope", 0, 10)).toEqual({
      page: 1,
      totalPages: 1,
    });
  });
});
