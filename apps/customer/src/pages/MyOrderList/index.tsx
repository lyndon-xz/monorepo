import { useMemo, useState } from "react";
import { ErrorBlock, DotLoading, Button } from "antd-mobile";
import { useNavigate } from "react-router-dom";
import {
  useListController,
  useLogoutMutation,
  queryKeys,
  getOrderList,
  formatYuan,
  formatDateTime,
  ORDER_STATUS_TEXT,
  type Order,
  type OrderListQuery,
  type OrderStatus,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

/** 老订单无 cover 时按商品名兜底一个图标 */
const coverOf = (title?: string): string => {
  if (!title) return "🛒";
  if (title.includes("奶盖")) return "🥤";
  if (title.includes("甘露")) return "🥭";
  if (title.includes("奶茶")) return "🧋";
  return "🛒";
};

/** 订单状态徽标配色（背景 + 文字），比纯色块更柔和 */
const STATUS_STYLE: Partial<Record<OrderStatus, { bg: string; color: string }>> = {
  pending: { bg: "#FFF3E6", color: "#F59E0B" },
  paid: { bg: "#E9F0FF", color: "#3B6EF5" },
  shipped: { bg: "#E6FBF6", color: "#0FB89A" },
  completed: { bg: "#EAF7EE", color: "#22A051" },
  canceled: { bg: "#FDECEC", color: "#E5484D" },
  refunding: { bg: "#FFF6E0", color: "#D99400" },
  refunded: { bg: "#F1F2F4", color: "#8A909C" },
};

/** 订单状态筛选 tab（对客视角：已付款 = 待发货） */
const STATUS_TABS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "paid", label: "待发货" },
  { key: "shipped", label: "待收货" },
  { key: "completed", label: "已完成" },
];

/** 对客"我的订单"：个人中心 + 订单管理，状态与对商端发货实时联动 */
export const MyOrderListPage = () => {
  const navigate = useNavigate();
  const { user, clearSession } = useUserStore();
  const logoutMutation = useLogoutMutation();
  const [tab, setTab] = useState<"all" | OrderStatus>("all");

  const list = useListController<Order, OrderListQuery>({
    buildQuery: ({ page, pageSize }) => ({
      page,
      pageSize,
      shopId: user?.shopId ?? "",
      buyerName: user?.name ?? "",
    }),
    queryKey: (query) => queryKeys.orders.list(query),
    fetcher: getOrderList,
  });

  const items = useMemo(
    () => (tab === "all" ? list.items : list.items.filter((o) => o.status === tab)),
    [list.items, tab],
  );

  const handleLogout = () => {
    // 退出接口无论成功失败都清本地会话，与对商 / 内容端行为一致
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        clearSession();
        navigate("/login", { replace: true });
      },
    });
  };

  const name = user?.name ?? "云商用户";

  return (
    <div className="page profile">
      {/* 个人信息头部 */}
      <div className="profile__header">
        <div className="profile__user">
          <span className="profile__avatar">{name.slice(0, 1)}</span>
          <div className="profile__meta">
            <div className="profile__name">{name}</div>
            <div className="profile__tagline">
              <span className="profile__badge">尊享会员</span>
              <span className="profile__uid">ID {user?.id ?? "—"}</span>
            </div>
          </div>
          <span className="profile__logout" onClick={handleLogout}>
            退出
          </span>
        </div>
        <div className="profile__stats">
          <div className="profile__stat">
            <span className="profile__stat-num">{list.total}</span>
            <span className="profile__stat-label">全部订单</span>
          </div>
          <div className="profile__stat">
            <span className="profile__stat-num">
              {list.items.filter((o) => o.status === "paid").length}
            </span>
            <span className="profile__stat-label">待发货</span>
          </div>
          <div className="profile__stat">
            <span className="profile__stat-num">
              {list.items.filter((o) => o.status === "shipped").length}
            </span>
            <span className="profile__stat-label">待收货</span>
          </div>
        </div>
      </div>

      {/* 订单状态筛选 */}
      <div className="profile__tabs">
        {STATUS_TABS.map((t) => (
          <span
            key={t.key}
            className={`profile__tab${tab === t.key ? " is-active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </span>
        ))}
      </div>

      <div className="page-body">
        {list.isLoading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#bbb" }}>
            <DotLoading />
          </div>
        ) : !items.length ? (
          <ErrorBlock status="empty" title="这里还没有订单" description="">
            <Button
              color="primary"
              style={{ "--border-radius": "999px" } as never}
              onClick={() => navigate("/products")}
            >
              去逛逛
            </Button>
          </ErrorBlock>
        ) : (
          items.map((order) => {
            const s = STATUS_STYLE[order.status];
            return (
              <div
                key={order.id}
                className="ui-card fade-in-up"
                style={{
                  marginBottom: 12,
                  padding: 14,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 12,
                    background: "linear-gradient(135deg,#FFE7DE 0%,#FFDCE6 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 28,
                    flexShrink: 0,
                  }}
                >
                  {order.cover ?? coverOf(order.productTitle)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: "#1f2430",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {order.productTitle ?? `订单 ${order.id}`}
                    </span>
                    <span
                      style={{
                        flexShrink: 0,
                        fontSize: 12,
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: 999,
                        background: s?.bg ?? "#F1F2F4",
                        color: s?.color ?? "#8A909C",
                      }}
                    >
                      {ORDER_STATUS_TEXT[order.status]}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "#9aa0ad", marginTop: 8 }}>
                    {formatDateTime(order.createdAt)}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      marginTop: 8,
                    }}
                  >
                    <span style={{ fontSize: 12, color: "#c2c6cf" }}>
                      订单号 {order.id}
                    </span>
                    <span
                      style={{ color: "#FF4D2E", fontWeight: 800, fontSize: 17 }}
                    >
                      {formatYuan(order.amount)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
