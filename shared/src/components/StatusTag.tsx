import {
  BOOKING_STATUS_COLOR,
  BOOKING_STATUS_TEXT,
} from "../constants/booking";
import {
  CONTENT_STATUS_COLOR,
  CONTENT_STATUS_TEXT,
} from "../constants/content";
import type { BookingStatus, ContentStatus } from "../types";

/** 语义色名 -> 胶囊配色（纯 CSS，不依赖任何 UI 库） */
const SEMANTIC: Record<string, { color: string; bg: string }> = {
  green: { color: "#15803D", bg: "#DCFCE7" },
  blue: { color: "#1D4ED8", bg: "#DBEAFE" },
  orange: { color: "#B45309", bg: "#FEF3C7" },
  red: { color: "#B91C1C", bg: "#FEE2E2" },
  gold: { color: "#92400E", bg: "#FEF3C7" },
  cyan: { color: "#0E7490", bg: "#CFFAFE" },
  default: { color: "#6B7280", bg: "#F1F2F5" },
};

const LISTING_TEXT: Record<"listed" | "unlisted", string> = {
  listed: "在架",
  unlisted: "已下架",
};
const LISTING_COLOR: Record<"listed" | "unlisted", string> = {
  listed: "green",
  unlisted: "default",
};

export type StatusTagProps =
  | { kind: "booking"; status: BookingStatus }
  | { kind: "content"; status: ContentStatus }
  | { kind: "listing"; status: "listed" | "unlisted" };

/**
 * 统一状态标签：预订 / 内容 / 房源状态 -> 文案 + 配色。
 * 纯 inline-flex span，PC(antd) 与 H5(antd-mobile) 均可直接用，
 * 且 flexShrink:0 避免被父级 flex 拉伸（对应 design v2 修复）。
 */
export const StatusTag = (props: StatusTagProps) => {
  let text: string;
  let colorName: string;
  if (props.kind === "booking") {
    text = BOOKING_STATUS_TEXT[props.status];
    colorName = BOOKING_STATUS_COLOR[props.status];
  } else if (props.kind === "content") {
    text = CONTENT_STATUS_TEXT[props.status];
    colorName = CONTENT_STATUS_COLOR[props.status];
  } else {
    text = LISTING_TEXT[props.status];
    colorName = LISTING_COLOR[props.status];
  }
  const c = SEMANTIC[colorName] ?? SEMANTIC.default;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        alignSelf: "flex-start",
        flexShrink: 0,
        whiteSpace: "nowrap",
        fontSize: 12,
        fontWeight: 600,
        lineHeight: 1.6,
        padding: "2px 10px",
        borderRadius: 999,
        color: c.color,
        background: c.bg,
      }}
    >
      {text}
    </span>
  );
};
