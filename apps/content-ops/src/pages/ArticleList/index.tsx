import { useState } from "react";
import {
  Table,
  Tag,
  Button,
  Card,
  Space,
  Modal,
  Form,
  Input,
  message,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  useListController,
  useUpdateArticleStatusMutation,
  useCreateArticleMutation,
  queryKeys,
  getArticleList,
  formatDateTime,
  CONTENT_STATUS_TEXT,
  CONTENT_STATUS_COLOR,
  type Article,
  type ArticleListQuery,
} from "@monorepo/shared";

interface ArticleFormValues {
  title: string;
  author: string;
  summary?: string;
}

export const ArticleListPage = () => {
  const statusMutation = useUpdateArticleStatusMutation();
  const createMutation = useCreateArticleMutation();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<ArticleFormValues>();

  // 与对商端订单列表复用同一个无头控制器，这里渲染的是文章数据
  const list = useListController<Article, ArticleListQuery>({
    buildQuery: ({ page, pageSize }) => ({ page, pageSize }),
    queryKey: (query) => queryKeys.contents.list(query),
    fetcher: getArticleList,
  });

  const handleUpdate = (id: string, action: "publish" | "offline") => {
    statusMutation.mutate(
      { id, action },
      {
        onSuccess: () =>
          message.success(action === "publish" ? "已发布" : "已下线"),
        onError: (e) =>
          message.error(e instanceof Error ? e.message : "操作失败"),
      }
    );
  };

  const handleCreate = () => {
    form.validateFields().then((values) => {
      createMutation.mutate(values, {
        onSuccess: () => {
          message.success("内容已创建，可在列表中发布");
          setOpen(false);
          form.resetFields();
          list.setPage(1);
        },
        onError: (e) =>
          message.error(e instanceof Error ? e.message : "创建失败"),
      });
    });
  };

  const columns: ColumnsType<Article> = [
    {
      title: "标题",
      dataIndex: "title",
      key: "title",
      render: (title: string, record) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>{record.cover ?? "📝"}</span>
          <span>{title}</span>
        </span>
      ),
    },
    { title: "作者", dataIndex: "author", key: "author" },
    {
      title: "关联商品",
      dataIndex: "featuredProductTitle",
      key: "featuredProductTitle",
      render: (title?: string) =>
        title ? <Tag color="blue">{title}</Tag> : <span>—</span>,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: Article["status"]) => (
        <Tag color={CONTENT_STATUS_COLOR[status]}>
          {CONTENT_STATUS_TEXT[status]}
        </Tag>
      ),
    },
    { title: "浏览量", dataIndex: "views", key: "views" },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (createdAt: string) => formatDateTime(createdAt),
    },
    {
      title: "操作",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            disabled={record.status === "published"}
            loading={statusMutation.isPending}
            onClick={() => handleUpdate(record.id, "publish")}
          >
            发布
          </Button>
          <Button
            type="link"
            danger
            disabled={record.status !== "published"}
            loading={statusMutation.isPending}
            onClick={() => handleUpdate(record.id, "offline")}
          >
            下线
          </Button>
        </Space>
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
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>内容管理</h2>
          <p style={{ margin: "6px 0 0", color: "#8a97a0" }}>
            组织、发布并追踪内容表现,共 {list.total} 篇内容
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setOpen(true)}
        >
          新建内容
        </Button>
      </div>
      <Card>
        <Table<Article>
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
        title="新建内容"
        open={open}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={handleCreate}
        okText="保存草稿"
        cancelText="取消"
        confirmLoading={createMutation.isPending}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          style={{ marginTop: 8 }}
        >
          <Form.Item
            label="标题"
            name="title"
            rules={[{ required: true, message: "请输入内容标题" }]}
          >
            <Input placeholder="如：机械键盘怎么选｜客制化入门指南" maxLength={50} />
          </Form.Item>
          <Form.Item
            label="作者"
            name="author"
            rules={[{ required: true, message: "请输入作者" }]}
          >
            <Input placeholder="如：数码研究所" maxLength={20} />
          </Form.Item>
          <Form.Item label="摘要" name="summary">
            <Input.TextArea
              rows={3}
              placeholder="一句话概括内容看点（可留空）"
              maxLength={120}
              showCount
            />
          </Form.Item>
        </Form>
        <p style={{ margin: 0, color: "#9aa0ad", fontSize: 13 }}>
          新建内容默认为草稿状态,可在列表中点击「发布」后投放到对客端。
        </p>
      </Modal>
    </div>
  );
};
