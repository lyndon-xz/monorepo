import type { BookingStatus } from "../types";

/** 预订状态中文文案 */
export const BOOKING_STATUS_TEXT: Record<BookingStatus, string> = {
  pending: "待确认",
  confirmed: "待入住",
  completed: "已完成",
  canceled: "已取消",
};

/** 预订状态展示色（语义色名，UI 层自行映射主题色） */
export const BOOKING_STATUS_COLOR: Record<BookingStatus, string> = {
  pending: "orange",
  confirmed: "blue",
  completed: "green",
  canceled: "default",
};
