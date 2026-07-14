import { NavBar, Button, DotLoading, ErrorBlock, Toast } from "antd-mobile";
import { EyeOutline, RightOutline } from "antd-mobile-icons";
import { useNavigate, useParams } from "react-router-dom";
import {
  useArticleDetailQuery,
  useProductDetailQuery,
  useCreateOrderMutation,
  formatYuan,
  formatDateTime,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

/** 阅读量：过万折算成「x.x万」 */
const formatViews = (n: number): string =>
  n >= 10000 ? `${(n / 10000).toFixed(1)}万` : String(n);

/**
 * 文章承接页：展示内容运营发布的种草文章，
 * 并把挂载的「关联好物」做成可直接下单的卡片。
 */
export const ArticleDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const user = useUserStore((s) => s.user);
  const createOrder = useCreateOrderMutation();

  const { data: article, isLoading } = useArticleDetailQuery(id ?? null);
  const { data: product } = useProductDetailQuery(
    article?.featuredProductId ?? null,
  );

  const handleOrder = () => {
    if (!product) return;
    createOrder.mutate(
      {
        shopId: product.shopId,
        productId: product.id,
        buyerName: user?.name ?? "匿名用户",
      },
      {
        onSuccess: () => {
          Toast.show({ icon: "success", content: "下单成功" });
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

  const soldOut = Boolean(product && product.stock <= 0);

  return (
    <div className="page article">
      <NavBar
        onBack={() => navigate(-1)}
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "#fff",
          borderBottom: "1px solid #f0f1f3",
        }}
      >
        好物详情
      </NavBar>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#bbb" }}>
          <DotLoading />
        </div>
      ) : !article ? (
        <ErrorBlock status="empty" title="内容不存在或已下线" description="" />
      ) : (
        <>
          {/* 内容主体 */}
          <div className="article__hero">
            <span className="article__hero-emoji">{article.cover ?? "📰"}</span>
          </div>

          <div className="article__body">
            <h1 className="article__title">{article.title}</h1>
            <div className="article__meta">
              <span
                className="article__avatar"
                aria-hidden
              >
                {article.author?.slice(0, 1) ?? "云"}
              </span>
              <span className="article__author">{article.author}</span>
              <span className="article__dot">·</span>
              <span className="article__time">
                {formatDateTime(article.createdAt, "MM-DD")}
              </span>
              <span className="article__views">
                <EyeOutline />
                {formatViews(article.views)}
              </span>
            </div>

            {article.summary ? (
              <p className="article__summary">{article.summary}</p>
            ) : null}
          </div>

          {/* 关联好物：可直接下单 */}
          {product ? (
            <div className="article__linked">
              <div className="article__linked-label">关联好物</div>
              <div className="linked-product">
                <div className="linked-product__cover">
                  {product.cover ?? "🛒"}
                </div>
                <div className="linked-product__info">
                  <div className="linked-product__title">{product.title}</div>
                  <div className="linked-product__stock">
                    库存 {product.stock} 件
                  </div>
                  <div className="linked-product__price">
                    {formatYuan(product.price)}
                  </div>
                </div>
              </div>
            </div>
          ) : article.featuredProductTitle ? (
            <div className="article__linked">
              <div className="article__linked-label">关联好物</div>
              <div
                className="linked-product linked-product--plain"
                onClick={() => navigate("/products")}
              >
                <div className="linked-product__cover">🛍️</div>
                <div className="linked-product__info">
                  <div className="linked-product__title">
                    {article.featuredProductTitle}
                  </div>
                  <div className="linked-product__stock">去商品页看看</div>
                </div>
                <RightOutline style={{ color: "#c2c6cf" }} />
              </div>
            </div>
          ) : null}

          {/* 底部下单条：仅在有可购买好物时展示 */}
          {product ? (
            <div className="article__actionbar">
              <div className="article__actionbar-price">
                <span className="article__actionbar-label">到手价</span>
                <span className="article__actionbar-now">
                  {formatYuan(product.price)}
                </span>
              </div>
              <Button
                color="primary"
                size="large"
                loading={createOrder.isPending}
                disabled={soldOut}
                style={
                  {
                    flex: 1,
                    fontWeight: 600,
                    "--border-radius": "999px",
                  } as never
                }
                onClick={handleOrder}
              >
                {soldOut ? "已售罄" : "立即下单"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};
