import { useState } from "react";
import { Layout, Menu, Dropdown, Avatar, Grid } from "antd";
import {
  HomeOutlined,
  ProfileOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  DownOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useLogoutMutation } from "@monorepo/shared";
import { useUserStore } from "../store/userStore";
import { brand } from "../theme";

const { Header, Sider, Content } = Layout;

const MENU = [
  { key: "/listings", icon: <HomeOutlined />, label: "房源管理" },
  { key: "/bookings", icon: <ProfileOutlined />, label: "预订管理" },
];

const PAGE_TITLE: Record<string, string> = {
  "/listings": "房源管理",
  "/bookings": "预订管理",
};

/** 后台基础布局:浅色侧边菜单 + 顶部栏 + 内容区 */
export const BasicLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearSession } = useUserStore();
  const logoutMutation = useLogoutMutation();
  const [collapsed, setCollapsed] = useState(false);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        clearSession();
        navigate("/login", { replace: true });
      },
    });
  };

  const title = PAGE_TITLE[location.pathname] ?? "房东中心";

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        theme="light"
        collapsible
        collapsed={collapsed || isMobile}
        trigger={null}
        width={220}
        collapsedWidth={isMobile ? 0 : 72}
        style={{
          borderRight: "1px solid #eef0f6",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div
          style={{
            height: 60,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 20px",
            fontWeight: 700,
            fontSize: 16,
            color: "#1f2430",
          }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: brand.gradient,
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 17,
              flexShrink: 0,
            }}
          >
            <HomeOutlined />
          </span>
          {!(collapsed || isMobile) && <span>{brand.name}</span>}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          items={MENU}
          style={{ borderInlineEnd: "none", padding: "8px 0" }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #eef0f6",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {!isMobile && (
              <span
                onClick={() => setCollapsed((v) => !v)}
                style={{ fontSize: 18, cursor: "pointer", color: "#5b6172" }}
              >
                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              </span>
            )}
            <span style={{ fontSize: 16, fontWeight: 600 }}>{title}</span>
          </div>

          <Dropdown
            placement="bottomRight"
            trigger={["click"]}
            dropdownRender={() => (
              <div className="user-menu">
                <div className="user-menu__head">
                  <Avatar
                    size={40}
                    style={{ background: brand.gradient }}
                    icon={<UserOutlined />}
                  />
                  <div>
                    <div className="user-menu__name">{user?.name ?? "房东"}</div>
                    <div className="user-menu__sub">房东 ID {user?.id ?? "—"}</div>
                  </div>
                </div>
                <div className="user-menu__divider" />
                <button className="user-menu__item" onClick={handleLogout}>
                  <LogoutOutlined />
                  <span>退出登录</span>
                </button>
              </div>
            )}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
                padding: "6px 8px",
                borderRadius: 10,
              }}
            >
              <Avatar
                size={32}
                style={{ background: brand.gradient }}
                icon={<UserOutlined />}
              />
              <span style={{ fontWeight: 500 }}>{user?.name ?? "房东"}</span>
              <DownOutlined style={{ fontSize: 11, color: "#9aa0ad" }} />
            </div>
          </Dropdown>
        </Header>

        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
