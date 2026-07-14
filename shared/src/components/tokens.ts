/**
 * 途栖品牌设计 token —— 全仓单点定义。
 * 三端 theme.ts / global.css 引用同一份，保证品牌一致（对应 design.md D-3）。
 */
export const brandTokens = {
  // 主色（暖珊瑚）
  primary: "#FF6A3D",
  primaryDeep: "#E85333",
  primaryHover: "#FF8055",
  gradient: "linear-gradient(135deg, #FF8A5A 0%, #FF5A6E 100%)",
  heroGradient:
    "radial-gradient(120% 90% at 80% 0%, #FF8A5A 0%, #FF5A6E 60%, #E85333 100%)",
  // 语义色
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
  // 中性
  text: "#1F2430",
  sub: "#8A909C",
  line: "#EEF0F6",
  bgPC: "#F5F6FA",
  bgH5: "#F4F5F7",
  card: "#FFFFFF",
  // 圆角 / 阴影
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  shadow: "0 6px 20px rgba(31,36,48,0.06)",
} as const;
