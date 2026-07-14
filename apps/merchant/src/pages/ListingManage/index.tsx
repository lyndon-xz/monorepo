import { useState } from "react";
import {
  Table,
  Button,
  Card,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  useListController,
  useToggleListingListedMutation,
  useCreateListingMutation,
  queryKeys,
  getListingList,
  Price,
  StatusTag,
  RatingStars,
  ROOM_TYPE_TEXT,
  ROOM_TYPE_OPTIONS,
  LISTING_CATEGORY_OPTIONS,
  CENTS_PER_YUAN,
  type Listing,
  type ListingListQuery,
  type RoomType,
} from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";

interface ListingFormValues {
  title: string;
  pricePerNight: number;
  city: string;
  roomType: RoomType;
  capacity: number;
  category?: string;
  cover?: string;
}

export const ListingManagePage = () => {
  const hostId = useUserStore((s) => s.user?.hostId ?? "");
  const toggleMutation = useToggleListingListedMutation();
  const createMutation = useCreateListingMutation();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<ListingFormValues>();

  // 房东看自己名下的全部房源（含已下架）
  const list = useListController<Listing, ListingListQuery>({
    buildQuery: ({ page, pageSize }) => ({ page, pageSize, hostId }),
    queryKey: (query) => queryKeys.listings.list(query),
    fetcher: getListingList,
  });

  const handleToggle = (listing: Listing) => {
    toggleMutation.mutate(
      { listingId: listing.id, listed: !listing.listed },
      {
        onSuccess: () =>
          message.success(listing.listed ? "已下架" : "已上架"),
        onError: (e) =>
          message.error(e instanceof Error ? e.message : "操作失败"),
      }
    );
  };

  const handleCreate = () => {
    form.validateFields().then((values) => {
      createMutation.mutate(
        {
          hostId,
          title: values.title,
          // 表单以「元」录入，落库统一转「分」
          pricePerNight: Math.round(values.pricePerNight * CENTS_PER_YUAN),
          city: values.city,
          roomType: values.roomType,
          capacity: values.capacity,
          category: values.category,
          cover: values.cover,
        },
        {
          onSuccess: () => {
            message.success("房源已新增");
            setOpen(false);
            form.resetFields();
            list.setPage(1);
          },
          onError: (e) =>
            message.error(e instanceof Error ? e.message : "新增失败"),
        }
      );
    });
  };

  const columns: ColumnsType<Listing> = [
    {
      title: "房源",
      dataIndex: "title",
      key: "title",
      render: (title: string, record) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>{record.cover ?? "🏠"}</span>
          <span style={{ display: "flex", flexDirection: "column" }}>
            <span>{title}</span>
            <RatingStars rating={record.rating} reviewCount={record.reviewCount} />
          </span>
        </span>
      ),
    },
    { title: "城市", dataIndex: "city", key: "city" },
    {
      title: "房型",
      dataIndex: "roomType",
      key: "roomType",
      render: (roomType: RoomType) => ROOM_TYPE_TEXT[roomType],
    },
    {
      title: "每晚价",
      dataIndex: "pricePerNight",
      key: "pricePerNight",
      render: (price: number) => <Price value={price} size={15} />,
    },
    {
      title: "房态",
      dataIndex: "listed",
      key: "listed",
      render: (listed: boolean) => (
        <StatusTag kind="listing" status={listed ? "listed" : "unlisted"} />
      ),
    },
    {
      title: "操作",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          loading={toggleMutation.isPending}
          onClick={() => handleToggle(record)}
        >
          {record.listed ? "下架" : "上架"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>房源管理</h2>
          <p style={{ margin: "6px 0 0", color: "#8a90a2" }}>
            管理民宿房源与上下架状态，共 {list.total} 套房源
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setOpen(true)}
        >
          新增房源
        </Button>
      </div>

      <Card>
        <Table<Listing>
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

      <Modal
        title="新增房源"
        open={open}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={handleCreate}
        okText="确认新增"
        cancelText="取消"
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{ capacity: 2, roomType: "entire", category: "city" }}
          style={{ marginTop: 8 }}
        >
          <Form.Item
            label="房源名称"
            name="title"
            rules={[{ required: true, message: "请输入房源名称" }]}
          >
            <Input placeholder="如：洱海全景海景房 · 整套" maxLength={30} />
          </Form.Item>
          <Form.Item
            label="每晚价（元）"
            name="pricePerNight"
            rules={[{ required: true, message: "请输入每晚价" }]}
          >
            <InputNumber
              min={1}
              step={10}
              precision={0}
              style={{ width: "100%" }}
              placeholder="请输入每晚价"
            />
          </Form.Item>
          <Form.Item
            label="城市"
            name="city"
            rules={[{ required: true, message: "请输入城市" }]}
          >
            <Input placeholder="如：大理" maxLength={12} />
          </Form.Item>
          <Form.Item label="房型" name="roomType">
            <Select options={ROOM_TYPE_OPTIONS as never} />
          </Form.Item>
          <Form.Item
            label="可住人数"
            name="capacity"
            rules={[{ required: true, message: "请输入可住人数" }]}
          >
            <InputNumber
              min={1}
              precision={0}
              style={{ width: "100%" }}
              placeholder="请输入可住人数"
            />
          </Form.Item>
          <Form.Item label="主题" name="category">
            <Select options={LISTING_CATEGORY_OPTIONS as never} />
          </Form.Item>
          <Form.Item
            label="封面图标"
            name="cover"
            tooltip="可填写一个 emoji 作为房源封面，留空则用默认图标"
          >
            <Input placeholder="如：🏖️（可留空）" maxLength={4} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
