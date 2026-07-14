import { useMemo, useState } from "react";
import { Popup, Button, ErrorBlock, DotLoading, Toast, SearchBar } from "antd-mobile";
import { ShopbagOutline } from "antd-mobile-icons";
import { useNavigate } from "react-router-dom";
import {
  useListController,
  useCreateOrderMutation,
  queryKeys,
  getProductList,
  formatYuan,
  type Product,
  type ProductListQuery,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

/** 商品分类 tab */
const CATEGORIES = [
  { key: "all", label: "全部" },
  { key: "drink", label: "饮品" },
  { key: "digital", label: "数码" },
  { key: "bag", label: "箱包" },
  { key: "home", label: "家居" },
  { key: "food", label: "食品" },
];

export const ProductListPage = () => {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const [current, setCurrent] = useState<Product | null>(null);
  const [category, setCategory] = useState("all");
  const [keyword, setKeyword] = useState("");
  const createOrder = useCreateOrderMutation();

  // 只浏览在售商品(对商端下架后这里即不可见)
  const list = useListController<Product, ProductListQuery>({
    buildQuery: ({ page, pageSize }) => ({
      page,
      pageSize,
      shopId: user?.shopId ?? "",
      onSale: true,
    }),
    queryKey: (query) => queryKeys.products.list(query),
    fetcher: getProductList,
  });

  const items = useMemo(() => {
    const kw = keyword.trim();
    return list.items.filter((p) => {
      const byCat = category === "all" || p.category === category;
      const byKw = !kw || p.title.includes(kw);
      return byCat && byKw;
    });
  }, [list.items, category, keyword]);

  const handleOrder = (product: Product) => {
    createOrder.mutate(
      {
        shopId: product.shopId,
        productId: product.id,
        buyerName: user?.name ?? "匿名用户",
      },
      {
        onSuccess: () => {
          Toast.show({ icon: "success", content: "下单成功" });
          setCurrent(null);
          navigate("/orders");
        },
        onError: (e) =>
          Toast.show({
            icon: "fail",
            content: e instanceof Error ? e.message : "下单失败",
          }),
      },
    );
  };

  return (
    <div className="page shop">
      {/* 白底搜索顶栏 + 分类 tab（电商货架感） */}
      <div className="shop__topbar">
        <SearchBar
          placeholder="搜索商品"
          value={keyword}
          onChange={setKeyword}
          style={
            {
              "--background": "#f4f5f7",
              "--border-radius": "999px",
              "--height": "38px",
            } as never
          }
        />
        <div className="shop__tabs">
          {CATEGORIES.map((c) => (
            <span
              key={c.key}
              className={`shop__tab${category === c.key ? " is-active" : ""}`}
              onClick={() => setCategory(c.key)}
            >
              {c.label}
            </span>
          ))}
        </div>
      </div>

      <div className="page-body">
        {list.isLoading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#bbb" }}>
            <DotLoading />
          </div>
        ) : !items.length ? (
          <ErrorBlock status="empty" title="该分类暂无在售商品" description="" />
        ) : (
          <div className="shop__grid">
            {items.map((product) => (
              <div
                key={product.id}
                className="prod-card fade-in-up"
                onClick={() => setCurrent(product)}
              >
                <div className="prod-card__cover">
                  <span className="prod-card__emoji">
                    {product.cover ?? "🛒"}
                  </span>
                </div>
                <div className="prod-card__info">
                  <div className="prod-card__title">{product.title}</div>
                  <div className="prod-card__stock">库存 {product.stock}</div>
                  <div className="prod-card__bottom">
                    <span className="prod-card__price">
                      {formatYuan(product.price)}
                    </span>
                    <button
                      className="prod-card__buy"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrent(product);
                      }}
                      aria-label="查看并购买"
                    >
                      <ShopbagOutline />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Popup
        visible={Boolean(current)}
        onMaskClick={() => setCurrent(null)}
        bodyStyle={{
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: "20px 20px calc(20px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {current ? (
          <div>
            <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 14,
                  background: "linear-gradient(135deg,#FFE7DE 0%,#FFDCE6 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                  flexShrink: 0,
                }}
              >
                {current.cover ?? "🛒"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>
                  {current.title}
                </div>
                <div
                  style={{
                    color: "#FF4D2E",
                    fontWeight: 800,
                    fontSize: 22,
                    marginTop: 8,
                  }}
                >
                  {formatYuan(current.price)}
                </div>
                <div style={{ fontSize: 12, color: "#9aa0ad", marginTop: 4 }}>
                  库存 {current.stock} 件
                </div>
              </div>
            </div>
            <Button
              block
              color="primary"
              size="large"
              loading={createOrder.isPending}
              disabled={current.stock <= 0}
              style={{ fontWeight: 600, "--border-radius": "12px" } as never}
              onClick={() => handleOrder(current)}
            >
              {current.stock > 0 ? "立即下单" : "已售罄"}
            </Button>
          </div>
        ) : null}
      </Popup>
    </div>
  );
};
