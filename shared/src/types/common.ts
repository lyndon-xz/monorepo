/** 后端统一响应结构 */
export interface ApiResponse<T> {
  code: number;
  data: T;
  msg: string;
}

/** 分页查询入参 */
export interface PageQuery {
  page: number;
  pageSize: number;
}

/** 分页返回结构 */
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
