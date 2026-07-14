import type { ThemeConfig } from "antd";
import { brandTokens } from "@monorepo/shared";

/** 内容中台品牌视觉常量：与房东端一致的白色侧栏 + 统一暖珊瑚主色 */
export const brand = {
  name: "途栖",
  subName: "内容中台",
  slogan: "好内容，带来好旅程",
  primary: brandTokens.primary,
  primaryHover: brandTokens.primaryHover,
  primaryActive: brandTokens.primaryDeep,
  gradient: brandTokens.gradient,
  // 登录页整屏创意背景（暖珊瑚系）
  heroGradient:
    "radial-gradient(1100px 620px at 15% 12%, rgba(255,138,90,.55), transparent 55%), radial-gradient(1000px 560px at 85% 88%, rgba(255,90,110,.5), transparent 52%), radial-gradient(760px 520px at 60% 40%, rgba(232,83,51,.42), transparent 55%), linear-gradient(135deg, #E85333 0%, #FF6A3D 52%, #FF8A5A 100%)",
};

const fontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif';

export const theme: ThemeConfig = {
  token: {
    colorPrimary: brand.primary,
    colorLink: brand.primary,
    colorInfo: brand.primary,
    borderRadius: 8,
    fontFamily,
    fontSize: 14,
    colorBgLayout: brandTokens.bgPC,
    colorTextBase: brandTokens.text,
    controlHeight: 38,
    wireframe: false,
  },
  components: {
    Layout: {
      headerBg: "#ffffff",
      headerHeight: 60,
      headerPadding: "0 24px",
      siderBg: "#ffffff",
      bodyBg: brandTokens.bgPC,
    },
    Menu: {
      itemBg: "transparent",
      itemColor: "#5b6172",
      itemHoverColor: brand.primary,
      itemHoverBg: "rgba(255,106,61,0.06)",
      itemSelectedColor: brand.primaryActive,
      itemSelectedBg: "rgba(255,106,61,0.10)",
      itemHeight: 44,
      itemMarginInline: 10,
      itemBorderRadius: 10,
      iconSize: 18,
    },
    Card: {
      borderRadiusLG: 14,
      paddingLG: 24,
    },
    Button: {
      controlHeight: 38,
      fontWeight: 500,
      primaryShadow: "0 6px 16px rgba(255,106,61,0.24)",
    },
    Table: {
      headerBg: "#f7f8fc",
      headerColor: "#5b6172",
      borderColor: "#eef0f6",
      rowHoverBg: "#fff7f4",
    },
    Input: {
      controlHeight: 40,
      borderRadius: 8,
    },
  },
};
