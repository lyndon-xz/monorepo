import { Table, Button, Card, message, Space } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  useListController,
  useConfirmBookingMutation,
  useCompleteBookingMutation,
  queryKeys,
  getBookingList,
  Price,
  StatusTag,
  formatDateTime,
  type Booking,
  type BookingListQuery,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

export const BookingListPage = () => {
  const hostId = useUserStore((s) => s.user?.hostId ?? "");
  const confirmMutation = useConfirmBookingMutation();
  const completeMutation = useCompleteBookingMutation();

  // 无头列表控制器：分页 + 查询复用自 shared，这里用 antd Table 渲染
  const list = useListController<Booking, BookingListQuery>({
    buildQuery: ({ page, pageSize }) => ({ page, pageSize, hostId }),
    queryKey: (query) => queryKeys.bookings.list(query),
    fetcher: getBookingList,
  });

  const handleConfirm = (id: string) => {
    confirmMutation.mutate(id, {
      onSuccess: () => message.success("已确认接单"),
      onError: (e) => message.error(e instanceof Error ? e.message : "操作失败"),
    });
  };

  const handleComplete = (id: string) => {
    completeMutation.mutate(id, {
      onSuccess: () => message.success("已标记完成"),
      onError: (e) => message.error(e instanceof Error ? e.message : "操作失败"),
    });
  };

  const columns: ColumnsType<Booking> = [
    { title: "订单号", dataIndex: "id", key: "id" },
    {
      title: "房源",
      dataIndex: "listingTitle",
      key: "listingTitle",
      render: (title: string, record) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>{record.cover ?? "🏠"}</span>
          <span>{title}</span>
        </span>
      ),
    },
    { title: "房客", dataIndex: "guestName", key: "guestName" },
    {
      title: "入住 - 退房",
      key: "date",
      render: (_, record) => (
        <span>
          {formatDateTime(record.checkIn, "MM-DD")} →{" "}
          {formatDateTime(record.checkOut, "MM-DD")}
          <span style={{ color: "#9aa0ad", marginLeft: 8 }}>
            {record.nights} 晚
          </span>
        </span>
      ),
    },
    {
      title: "金额",
      dataIndex: "amount",
      key: "amount",
      render: (amount: number) => <Price value={amount} size={15} />,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: Booking["status"]) => (
        <StatusTag kind="booking" status={status} />
      ),
    },
    {
      title: "操作",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            disabled={record.status !== "pending"}
            loading={confirmMutation.isPending}
            onClick={() => handleConfirm(record.id)}
          >
            确认接单
          </Button>
          <Button
            type="link"
            disabled={record.status !== "confirmed"}
            loading={completeMutation.isPending}
            onClick={() => handleComplete(record.id)}
          >
            标记完成
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>预订管理</h2>
        <p style={{ margin: "6px 0 0", color: "#8a90a2" }}>
          处理房客预订并及时接单，共 {list.total} 条记录
        </p>
      </div>
      <Card>
        <Table<Booking>
          rowKey="id"
          loading={list.isLoading}
          columns={columns}
          dataSource={list.items}
          pagination={{
            current: list.page,
            pageSize: list.pageSize,
            total: list.total,
            onChange: (nextPage, nextSize) => {
              list.setPage(nextPage);
              if (nextSize !== list.pageSize) list.setPageSize(nextSize);
            },
          }}
        />
      </Card>
    </div>
  );
};
