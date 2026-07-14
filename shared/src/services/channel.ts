import { request } from "../request";
import type { Channel, ChannelDetail } from "../types";

/** 获取发现页频道配置列表 */
export const getChannelList = () =>
  request<Channel[]>({ url: "/channels", method: "GET" });

/** 获取指定频道的配置与内容 */
export const getChannelDetail = (key: string) =>
  request<ChannelDetail>({ url: `/channels/${key}`, method: "GET" });
