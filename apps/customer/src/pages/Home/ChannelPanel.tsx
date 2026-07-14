import { Popup, Button, DotLoading, Toast } from "antd-mobile";
import { CloseOutline, EyeOutline, RightOutline } from "antd-mobile-icons";
import { useNavigate } from "react-router-dom";
import {
  useChannelDetailQuery,
  useCreateOrderMutation,
  formatYuan,
  formatDateTime,
  type Product,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

const rankColors = ["#FF4D2E", "#FF7A45", "#FFB020", "#B6BBC5", "#B6BBC5"];

interface ChannelPanelProps {
  /** 当前打开的频道 key，null 表示关闭 */
  channelKey: string | null;
  onClose: () => void;
}

/** 发现页频道内容面板：内容由后端 /api/channels/:key 下发，商品可直接下单 */
export const ChannelPanel = ({ channelKey, onClose }: ChannelPanelProps) => {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const createOrder = useCreateOrderMutation();
  const { data: detail, isLoading } = useChannelDetailQuery(channelKey);

  const meta = detail?.channel;

  const handleBuy = (product: Product) => {
    createOrder.mutate(
      {
        shopId: product.shopId,
        productId: product.id,
        buyerName: user?.name ?? "匿名用户",
      },
      {
        onSuccess: () => {
          Toast.show({ icon: "success", content: "下单成功" });
          onClose();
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

  const goArticle = (articleId: string) => {
    onClose();
    navigate(`/articles/${articleId}`);
  };

  return (
    <Popup
      visible={Boolean(channelKey)}
      onMaskClick={onClose}
      position="bottom"
      bodyStyle={{
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: "86vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* 频道 banner：用后端下发的标题/渐变/图标 */}
      <div
        className="channel-panel__head"
        style={{ background: meta?.gradient ?? "#FF6430" }}
      >
        <span className="channel-panel__emoji">{meta?.emoji ?? "📦"}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="channel-panel__title">{meta?.title ?? "频道"}</div>
          <div className="channel-panel__subtitle">{meta?.subtitle ?? ""}</div>
        </div>
        <span className="channel-panel__close" onClick={onClose}>
          <CloseOutline />
        </span>
      </div>

      <div className="channel-panel__body">
        {isLoading || !meta ? (
          <div style={{ textAlign: "center", padding: 40, color: "#bbb" }}>
            <DotLoading />
          </div>
        ) : meta.layout === "grid" ? (
          /* 新品尝鲜：商品双列网格 */
          <div className="shop__grid">
            {detail?.products?.map((product) => (
              <div key={product.id} className="prod-card">
                <div className="prod-card__cover">
                  <span className="prod-card__emoji">
                    {product.cover ?? "🛒"}
                  </span>
                  <span className="prod-card__flag">NEW</span>
                </div>
                <div className="prod-card__info">
                  <div className="prod-card__title">{product.title}</div>
                  <div className="prod-card__stock">库存 {product.stock}</div>
                  <div className="prod-card__bottom">
                    <span className="prod-card__price">
                      {formatYuan(product.price)}
                    </span>
                    <Button
                      size="mini"
                      color="primary"
                      loading={createOrder.isPending}
                      style={{ "--border-radius": "999px" } as never}
                      onClick={() => handleBuy(product)}
                    >
                      抢
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : meta.layout === "welfare" ? (
          /* 限时福利：商品横向卡 + 划线原价，折扣由后端下发 */
          detail?.products?.map((product) => {
            const discount = meta.discount ?? 1;
            const origin =
              discount > 0 && discount < 1
                ? Math.round(product.price / discount)
                : product.price;
            return (
              <div key={product.id} className="welfare-item">
                <div className="welfare-item__cover">
                  {product.cover ?? "🛒"}
                </div>
                <div className="welfare-item__info">
                  <div className="welfare-item__titlerow">
                    <span className="welfare-item__title">{product.title}</span>
                    {origin !== product.price ? (
                      <span className="welfare-item__tag">
                        限时{Math.round(discount * 10)}折
                      </span>
                    ) : null}
                  </div>
                  <div className="welfare-item__price">
                    <span className="welfare-item__now">
                      {formatYuan(product.price)}
                    </span>
                    {origin !== product.price ? (
                      <span className="welfare-item__origin">
                        {formatYuan(origin)}
                      </span>
                    ) : null}
                  </div>
                </div>
                <Button
                  color="primary"
                  size="small"
                  loading={createOrder.isPending}
                  style={{ "--border-radius": "999px" } as never}
                  onClick={() => handleBuy(product)}
                >
                  立即抢
                </Button>
              </div>
            );
          })
        ) : meta.layout === "rank" ? (
          /* 人气榜单：排名 + 标题 + 浏览量 */
          detail?.articles?.map((article, idx) => (
            <div
              key={article.id}
              className="rank-item"
              onClick={() => goArticle(article.id)}
            >
              <span
                className="rank-item__no"
                style={{ color: rankColors[idx] ?? "#B6BBC5" }}
              >
                {idx + 1}
              </span>
              <div className="rank-item__main">
                <div className="rank-item__title">{article.title}</div>
                <div className="rank-item__meta">
                  <EyeOutline />
                  {article.views >= 10000
                    ? `${(article.views / 10000).toFixed(1)}万`
                    : article.views}
                  <span className="rank-item__author">· {article.author}</span>
                </div>
              </div>
              <span className="rank-item__cover">{article.cover ?? "📰"}</span>
            </div>
          ))
        ) : (
          /* 专题精选：大图专题卡 */
          detail?.articles?.map((article) => (
            <div
              key={article.id}
              className="ui-card feed-card"
              style={{ marginBottom: 14 }}
              onClick={() => goArticle(article.id)}
            >
              <div
                className="feed-card__cover"
                style={{
                  background:
                    "linear-gradient(135deg,#7C6CFF22 0%,#B14DFF22 100%)",
                }}
              >
                <span className="feed-card__cover-emoji">
                  {article.cover ?? "📰"}
                </span>
                {article.featuredProductTitle ? (
                  <span className="feed-card__badge">
                    相关商品 · {article.featuredProductTitle}
                  </span>
                ) : null}
              </div>
              <div className="feed-card__body">
                <div className="feed-card__title">{article.title}</div>
                {article.summary ? (
                  <div className="feed-card__summary">{article.summary}</div>
                ) : null}
                <div className="feed-card__meta">
                  <span className="feed-card__author">{article.author}</span>
                  <span className="feed-card__views">
                    {formatDateTime(article.createdAt, "MM-DD")}
                    <RightOutline style={{ marginLeft: 4, color: "#7C6CFF" }} />
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Popup>
  );
};
