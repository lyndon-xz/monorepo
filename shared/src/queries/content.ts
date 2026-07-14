import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createArticle,
  getArticleDetail,
  offlineArticle,
  publishArticle,
  type CreateArticleInput,
} from "../services/content";
import { queryKeys } from "./keys";

/** 文章详情（id 为空时不请求，用于对客承接页） */
export const useArticleDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.contents.detail(id ?? ""),
    queryFn: () => getArticleDetail(id as string),
    enabled: Boolean(id),
  });

/** 发布 / 下线文章：成功后失效内容缓存 */
export const useUpdateArticleStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: "publish" | "offline" }) =>
      action === "publish" ? publishArticle(id) : offlineArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contents.all });
    },
  });
};

/** 新建内容：成功后失效内容缓存，列表自动刷新 */
export const useCreateArticleMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateArticleInput) => createArticle(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contents.all });
    },
  });
};
