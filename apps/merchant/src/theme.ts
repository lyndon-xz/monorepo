import type { ThemeConfig } from "antd";
import { brandTokens } from "@monorepo/shared";

/** 房东中心品牌视觉常量：统一暖珊瑚主色（取自 shared brandTokens） */
export const brand = {
  name: "途栖",
  subName: "房东中心",
  slogan: "让每一次入住都更省心",
  primary: brandTokens.primary,
  primaryHover: brandTokens.primaryHover,
  primaryActive: brandTokens.primaryDeep,
  gradient: brandTokens.gradient,
  // 登录页品牌宣传区背景（暖珊瑚系）
  heroGradient:
    "radial-gradient(1200px 600px at 15% 15%, rgba(255,138,90,.55), transparent 55%), radial-gradient(900px 500px at 85% 80%, rgba(255,90,110,.5), transparent 50%), linear-gradient(135deg, #E85333 0%, #FF6A3D 55%, #FF8A5A 100%)",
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
