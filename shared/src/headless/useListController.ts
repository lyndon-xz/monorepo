import { useQuery } from "@tanstack/react-query";
import { usePagination } from "../hooks/usePagination";
import type { PageQuery, PageResult } from "../types";

export interface UseListControllerOptions<TItem, TQuery extends PageQuery> {
  /** 由分页参数构造完整查询（可注入 shopId、status、keyword 等） */
  buildQuery: (page: PageQuery) => TQuery;
  /** 生成 react-query 的 queryKey */
  queryKey: (query: TQuery) => readonly unknown[];
  /** 拉取分页数据的 service 函数 */
  fetcher: (query: TQuery) => Promise<PageResult<TItem>>;
  initialPage?: number;
  initialPageSize?: number;
}

export interface ListControllerState<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  isFetching: boolean;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  refetch: () => void;
}

/**
 * 无头列表控制器：把「分页状态 + 数据查询」封装成与 UI 无关的逻辑，
 * 由各端自行用 antd Table / antd-mobile List 等渲染，实现「功能相同、UI 不同」。
 */
export function useListController<TItem, TQuery extends PageQuery>(
  options: UseListControllerOptions<TItem, TQuery>
): ListControllerState<TItem> {
  const { buildQuery, queryKey, fetcher, initialPage, initialPageSize } =
    options;

  const { page, pageSize, setPage, setPageSize } = usePagination({
    initialPage,
    initialPageSize,
  });

  const query = buildQuery({ page, pageSize });
  const result = useQuery({
    queryKey: queryKey(query),
    queryFn: () => fetcher(query),
  });

  return {
    items: result.data?.list ?? [],
    total: result.data?.total ?? 0,
    page,
    pageSize,
    isLoading: result.isLoading,
    isFetching: result.isFetching,
    setPage,
    setPageSize,
    refetch: () => {
      void result.refetch();
    },
  };
}
