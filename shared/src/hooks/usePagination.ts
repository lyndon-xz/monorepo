import { useCallback, useState } from "react";
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from "../constants/common";

export interface UsePaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
}

/**
 * 分页状态管理 hook，配合列表查询使用。
 */
export const usePagination = (options: UsePaginationOptions = {}) => {
  const { initialPage = DEFAULT_PAGE, initialPageSize = DEFAULT_PAGE_SIZE } =
    options;

  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const reset = useCallback(() => {
    setPage(initialPage);
    setPageSize(initialPageSize);
  }, [initialPage, initialPageSize]);

  /** 切换每页条数时回到第一页 */
  const changePageSize = useCallback((size: number) => {
    setPageSize(size);
    setPage(DEFAULT_PAGE);
  }, []);

  return { page, pageSize, setPage, setPageSize: changePageSize, reset } as const;
};
