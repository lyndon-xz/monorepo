export interface EmptyStateProps {
  emoji?: string;
  title?: string;
  description?: string;
}

/** 空状态：emoji + 文案，三端列表空数据共用 */
export const EmptyState = ({
  emoji = "🏝️",
  title = "暂无内容",
  description,
}: EmptyStateProps) => (
  <div style={{ textAlign: "center", padding: "48px 24px", color: "#9AA0AD" }}>
    <div style={{ fontSize: 44, lineHeight: 1 }}>{emoji}</div>
    <div
      style={{ fontSize: 15, fontWeight: 600, color: "#4A5060", marginTop: 12 }}
    >
      {title}
    </div>
    {description ? (
      <div style={{ fontSize: 13, marginTop: 6 }}>{description}</div>
    ) : null}
  </div>
);
