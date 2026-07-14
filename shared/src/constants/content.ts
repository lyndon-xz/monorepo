import type { ContentStatus } from "../types";

/** 内容状态中文文案 */
export const CONTENT_STATUS_TEXT: Record<ContentStatus, string> = {
  draft: "草稿",
  published: "已发布",
  offline: "已下线",
};

/** 内容状态展示色（语义色名，UI 层自行映射主题色） */
export const CONTENT_STATUS_COLOR: Record<ContentStatus, string> = {
  draft: "default",
  published: "green",
  offline: "red",
};
