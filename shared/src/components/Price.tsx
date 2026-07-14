import type { CSSProperties } from "react";
import { formatPrice } from "../utils/format";
import { brandTokens } from "./tokens";

export interface PriceProps {
  /** 金额，单位：分 */
  value: number;
  /** 后缀，如 "/晚" */
  suffix?: string;
  /** 主体字号 */
  size?: number;
  color?: string;
  style?: CSSProperties;
}

/**
 * 品牌金额展示：分 -> 元，`¥` 前缀，可选后缀（如 /晚）。
 * 三端共用，金额展示规则单点维护。
 */
export const Price = ({
  value,
  suffix,
  size = 18,
  color = brandTokens.primaryDeep,
  style,
}: PriceProps) => (
  <span style={{ color, fontWeight: 800, fontSize: size, ...style }}>
    ¥{formatPrice(value)}
    {suffix ? (
      <span
        style={{
          fontSize: Math.max(11, Math.round(size * 0.62)),
          fontWeight: 500,
          color: brandTokens.sub,
          marginLeft: 1,
        }}
      >
        {suffix}
      </span>
    ) : null}
  </span>
);
