export interface RatingStarsProps {
  /** 评分 0-5；为空则不渲染 */
  rating?: number;
  /** 评价数 */
  reviewCount?: number;
  size?: number;
}

/** 评分星：★ + 分值 + 评价数，三端共用 */
export const RatingStars = ({
  rating,
  reviewCount,
  size = 13,
}: RatingStarsProps) => {
  if (rating == null) return null;
  return (
    <span
      style={{
        color: "#F5A524",
        fontWeight: 700,
        fontSize: size,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      ★ {rating.toFixed(1)}
      {reviewCount != null ? (
        <span style={{ color: "#B6BBC5", fontWeight: 500 }}>
          ({reviewCount})
        </span>
      ) : null}
    </span>
  );
};
