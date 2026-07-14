import { TabBar } from "antd-mobile";
import {
  AppOutline,
  ShopbagOutline,
  ReceiptOutline,
} from "antd-mobile-icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const TABS = [
  { key: "/", title: "发现", icon: <AppOutline /> },
  { key: "/products", title: "商品", icon: <ShopbagOutline /> },
  { key: "/orders", title: "我的订单", icon: <ReceiptOutline /> },
];

/** 对客端底部导航布局 */
export const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 命中当前 tab(详情等子路径归属到最接近的 tab)
  const activeKey =
    TABS.map((t) => t.key)
      .filter((k) => k !== "/" && location.pathname.startsWith(k))
      .sort((a, b) => b.length - a.length)[0] ?? "/";

  // 承接页等详情场景隐藏底部 tab，聚焦内容与下单
  const hideTabBar = location.pathname.startsWith("/articles/");

  return (
    <div
      style={{
        minHeight: "100vh",
        paddingBottom: hideTabBar ? 0 : 60,
        background: "#f4f5f7",
      }}
    >
      <Outlet />
      {hideTabBar ? null : (
        <TabBar
          activeKey={activeKey}
          onChange={(key) => navigate(key)}
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            background: "#fff",
            borderTop: "1px solid #f0f1f3",
            boxShadow: "0 -4px 16px rgba(31,36,48,0.05)",
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
            zIndex: 100,
          }}
        >
          {TABS.map((tab) => (
            <TabBar.Item key={tab.key} title={tab.title} icon={tab.icon} />
          ))}
        </TabBar>
      )}
    </div>
  );
};
