import { useQuery } from "@tanstack/react-query";
import { getChannelDetail, getChannelList } from "../services/channel";
import { queryKeys } from "./keys";

/** 发现页频道配置列表 */
export const useChannelListQuery = () =>
  useQuery({
    queryKey: queryKeys.channels.all,
    queryFn: getChannelList,
    staleTime: 5 * 60 * 1000,
  });

/** 指定频道的内容详情（key 为空时不请求） */
export const useChannelDetailQuery = (key: string | null) =>
  useQuery({
    queryKey: queryKeys.channels.detail(key ?? ""),
    queryFn: () => getChannelDetail(key as string),
    enabled: Boolean(key),
  });
