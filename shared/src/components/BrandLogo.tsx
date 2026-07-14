import { brandTokens } from "./tokens";

export interface BrandLogoProps {
  name?: string;
  /** 子名，如"房东中心""内容中台" */
  sub?: string;
  emoji?: string;
  /** logo 方块尺寸 */
  size?: number;
  /** 名称文字颜色，默认继承 */
  color?: string;
}

/** 品牌标识：渐变 emoji mark + 名称 + 子名，三端头部/侧栏/登录共用 */
export const BrandLogo = ({
  name = "途栖",
  sub,
  emoji = "🏡",
  size = 32,
  color,
}: BrandLogoProps) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
    <span
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        background: brandTokens.gradient,
        color: "#fff",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.55),
        flexShrink: 0,
      }}
    >
      {emoji}
    </span>
    <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
      <span style={{ fontWeight: 700, fontSize: 16, color: color ?? "inherit" }}>
        {name}
      </span>
      {sub ? (
        <span style={{ fontSize: 11, color: "#9AA0AD", fontWeight: 500 }}>
          {sub}
        </span>
      ) : null}
    </span>
  </span>
);
