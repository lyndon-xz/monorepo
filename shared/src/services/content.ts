import { request } from "../request";
import type { Article, ContentStatus, PageQuery, PageResult } from "../types";

export interface ArticleListQuery extends PageQuery {
  status?: ContentStatus;
  /** 标题关键字 */
  keyword?: string;
}

/** 分页查询文章列表 */
export const getArticleList = (query: ArticleListQuery) =>
  request<PageResult<Article>>({
    url: "/contents",
    method: "GET",
    params: query,
  });

/** 获取文章详情（对客承接页用） */
export const getArticleDetail = (id: string) =>
  request<Article>({ url: `/contents/${id}`, method: "GET" });

/** 发布文章 */
export const publishArticle = (id: string) =>
  request<Article>({ url: `/contents/${id}/publish`, method: "POST" });

/** 下线文章 */
export const offlineArticle = (id: string) =>
  request<Article>({ url: `/contents/${id}/offline`, method: "POST" });

/** 新建内容入参 */
export interface CreateArticleInput {
  title: string;
  author: string;
  summary?: string;
  cover?: string;
}

/** 新建内容（默认草稿状态） */
export const createArticle = (input: CreateArticleInput) =>
  request<Article>({ url: "/contents", method: "POST", data: input });
