import type { RoomType } from "../types";

/** 房型中文文案 */
export const ROOM_TYPE_TEXT: Record<RoomType, string> = {
  entire: "整套",
  private: "独立房间",
  shared: "合住",
};

/** 房型下拉选项（新增房源表单用） */
export const ROOM_TYPE_OPTIONS = [
  { label: "整套", value: "entire" },
  { label: "独立房间", value: "private" },
  { label: "合住", value: "shared" },
] as const;

/** 房源主题分类中文文案 */
export const LISTING_CATEGORY_TEXT: Record<string, string> = {
  seaside: "海景",
  mountain: "山野",
  city: "城市",
  family: "亲子",
};

/** 房源主题分类下拉选项 */
export const LISTING_CATEGORY_OPTIONS = [
  { label: "海景", value: "seaside" },
  { label: "山野", value: "mountain" },
  { label: "城市", value: "city" },
  { label: "亲子", value: "family" },
] as const;
