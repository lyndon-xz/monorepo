import { useMemo, useState } from "react";
import { ErrorBlock, DotLoading, SearchBar } from "antd-mobile";
import { RightOutline, EyeOutline } from "antd-mobile-icons";
import { useNavigate } from "react-router-dom";
import {
  useListController,
  useChannelListQuery,
  queryKeys,
  getArticleList,
  formatDateTime,
  type Article,
  type ArticleListQuery,
} from "@monorepo/shared";
import { ChannelPanel } from "./ChannelPanel";

const palette = ["#FF7A45", "#FF4D6D", "#7C3AED", "#3B82F6", "#22C55E"];

/** 阅读量：过万折算成「x.x万」 */
const formatViews = (n: number): string =>
  n >= 10000 ? `${(n / 10000).toFixed(1)}万` : String(n);

/** 对客首页:内容运营发布的种草资讯流 */
export const HomePage = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [channelKey, setChannelKey] = useState<string | null>(null);
  const { data: channels = [] } = useChannelListQuery();

  const list = useListController<Article, ArticleListQuery>({
    buildQuery: ({ page, pageSize }) => ({
      page,
      pageSize,
      status: "published",
    }),
    queryKey: (query) => queryKeys.contents.list(query),
    fetcher: getArticleList,
  });

  const items = useMemo(() => {
    const kw = keyword.trim();
    if (!kw) return list.items;
    return list.items.filter(
      (a) =>
        a.title.includes(kw) ||
        (a.summary?.includes(kw) ?? false) ||
        (a.featuredProductTitle?.includes(kw) ?? false),
    );
  }, [list.items, keyword]);

  return (
    <div className="page discover">
      {/* 沉浸式渐变头部 */}
      <div className="discover__hero">
        <div className="discover__title">发现好物</div>
        <div className="discover__slogan">平台为你精选的内容与推荐</div>
        <SearchBar
          placeholder="搜好物、找灵感"
          value={keyword}
          onChange={setKeyword}
          style={
            {
              "--background": "rgba(255,255,255,0.95)",
              "--border-radius": "999px",
              "--height": "40px",
            } as never
          }
        />
      </div>

      {/* 频道快捷入口（配置由后端下发） */}
      {channels.length > 0 ? (
        <div className="discover__channels">
          {channels.map((c) => (
            <div
              key={c.key}
              className="discover__channel"
              onClick={() => setChannelKey(c.key)}
            >
              <span
                className="discover__channel-icon"
                style={{ background: c.entryBg }}
              >
                {c.emoji}
              </span>
              <span className="discover__channel-label">{c.title}</span>
            </div>
          ))}
        </div>
      ) : null}

      <div className="page-body">
        {list.isLoading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#bbb" }}>
            <DotLoading />
          </div>
        ) : !items.length ? (
          <ErrorBlock status="empty" title="没有找到相关内容" description="" />
        ) : (
          items.map((article, idx) => (
            <div
              key={article.id}
              className="ui-card fade-in-up feed-card"
              onClick={() => navigate(`/articles/${article.id}`)}
            >
              {/* 封面横幅 */}
              <div
                className="feed-card__cover"
                style={{
                  background: `linear-gradient(135deg, ${
                    palette[idx % palette.length]
                  }22 0%, ${palette[(idx + 1) % palette.length]}22 100%)`,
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

              {/* 正文 */}
              <div className="feed-card__body">
                <div className="feed-card__title">{article.title}</div>
                {article.summary ? (
                  <div className="feed-card__summary">{article.summary}</div>
                ) : null}

                <div className="feed-card__meta">
                  <div className="feed-card__source">
                    <span
                      className="feed-card__avatar"
                      style={{
                        background: palette[idx % palette.length],
                      }}
                    >
                      {article.author?.slice(0, 1) ?? "云"}
                    </span>
                    <span className="feed-card__author">{article.author}</span>
                    <span className="feed-card__dot">·</span>
                    <span className="feed-card__time">
                      {formatDateTime(article.createdAt, "MM-DD")}
                    </span>
                  </div>
                  <div className="feed-card__views">
                    <EyeOutline />
                    {formatViews(article.views)}
                    <RightOutline style={{ marginLeft: 4, color: "#FF6430" }} />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ChannelPanel
        channelKey={channelKey}
        onClose={() => setChannelKey(null)}
      />
    </div>
  );
};
