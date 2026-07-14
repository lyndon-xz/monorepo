import { dayjs } from "../libs/dayjs";
import { CENTS_PER_YUAN } from "../constants/common";

/**
 * 金额格式化：分 -> 元。整数元省略小数，非整数保留两位。
 * @example formatPrice(68800) => "688"; formatPrice(68850) => "688.50"
 */
export const formatPrice = (cents: number): string => {
  const yuan = cents / CENTS_PER_YUAN;
  return Number.isInteger(yuan) ? String(yuan) : yuan.toFixed(2);
};

/**
 * 带人民币符号的金额
 * @example formatYuan(68800) => "¥688"
 */
export const formatYuan = (cents: number): string => `¥${formatPrice(cents)}`;

/**
 * 每晚价展示
 * @example formatNightly(68800) => "¥688/晚"
 */
export const formatNightly = (cents: number): string => `${formatYuan(cents)}/晚`;

/**
 * 计算入住晚数（至少 1 晚）
 * @example calcNights("2026-07-12", "2026-07-14") => 2
 */
export const calcNights = (
  checkIn: string | number | Date,
  checkOut: string | number | Date
): number => Math.max(1, dayjs(checkOut).diff(dayjs(checkIn), "day"));

/**
 * 日期时间格式化
 * @param value 日期字符串 / 时间戳 / Date
 * @param template dayjs 模板，默认 "YYYY-MM-DD HH:mm"
 */
export const formatDateTime = (
  value: string | number | Date,
  template = "YYYY-MM-DD HH:mm"
): string => dayjs(value).format(template);
