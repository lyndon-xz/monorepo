import { Button, Form, Input, message } from "antd";
import {
  UserOutlined,
  LockOutlined,
  HomeOutlined,
  BellOutlined,
  AppstoreOutlined,
  LineChartOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useLoginMutation, type LoginParams } from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";
import { brand } from "../../theme";

interface LocationState {
  from?: { pathname: string };
}

const FEATURES = [
  {
    icon: <BellOutlined />,
    title: "预订实时提醒",
    desc: "房客下单即时触达，接单不漏单",
  },
  {
    icon: <AppstoreOutlined />,
    title: "房源灵活管理",
    desc: "一键上下架，房态价格一目了然",
  },
  {
    icon: <LineChartOutlined />,
    title: "经营数据看板",
    desc: "入住与流水尽在掌握，决策更有据",
  },
];

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm<LoginParams>();
  const setSession = useUserStore((s) => s.setSession);
  const loginMutation = useLoginMutation();

  const from = (location.state as LocationState)?.from?.pathname ?? "/listings";

  const handleFinish = (values: LoginParams) => {
    loginMutation.mutate(values, {
      onSuccess: (result) => {
        setSession(result.token, result.user);
        message.success("登录成功");
        navigate(from, { replace: true });
      },
      onError: (error) => {
        message.error(error instanceof Error ? error.message : "登录失败");
      },
    });
  };

  return (
    <div className="login-shell">
      {/* 左侧品牌宣传区 */}
      <aside
        className="login-shell__aside"
        style={{ background: brand.heroGradient }}
      >
        <div
          className="login-shell__blob"
          style={{ width: 320, height: 320, top: -100, left: -60 }}
        />
        <div
          className="login-shell__blob"
          style={{
            width: 240,
            height: 240,
            bottom: -70,
            right: -30,
            animationDelay: "2s",
          }}
        />

        <div className="login-shell__brand">
          <span className="login-shell__logo">
            <HomeOutlined />
          </span>
          <span>
            {brand.name}
            <span style={{ opacity: 0.78, fontWeight: 500 }}>
              {" "}
              · {brand.subName}
            </span>
          </span>
        </div>

        <div className="login-shell__pitch">
          <h1>经营好每一处民宿</h1>
          <p>{brand.slogan}</p>
          <ul className="login-feats">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <span className="login-feats__icon">{f.icon}</span>
                <span>
                  <span className="login-feats__title">{f.title}</span>
                  <span className="login-feats__desc">{f.desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="login-shell__foot">
          © {new Date().getFullYear()} {brand.name} · {brand.subName}
        </div>
      </aside>

      {/* 右侧登录表单 */}
      <main className="login-shell__main">
        <div className="login-card fade-in-up">
          {/* 移动端才显示的精简品牌头 */}
          <div className="login-card__brand">
            <span
              className="login-card__logo"
              style={{ background: brand.gradient }}
            >
              <HomeOutlined />
            </span>
            <span>
              {brand.name}
              <span style={{ color: "#9aa0ad", fontWeight: 500 }}>
                {" "}
                · {brand.subName}
              </span>
            </span>
          </div>

          <div className="login-card__head">
            <h2>欢迎回来 👋</h2>
            <p>登录后进入房东中心，管理你的房源与预订</p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleFinish}
            size="large"
          >
            <Form.Item
              label="账号"
              name="username"
              rules={[{ required: true, message: "请输入账号" }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: "#b6bbc8" }} />}
                placeholder="请输入账号"
                autoComplete="username"
              />
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#b6bbc8" }} />}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <div className="login-card__hint">
              <span>演示环境,任意账号即可登录</span>
              <a
                onClick={() =>
                  form.setFieldsValue({ username: "admin", password: "123456" })
                }
              >
                填充演示账号
              </a>
            </div>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                style={{ height: 46, fontSize: 15, fontWeight: 600 }}
                loading={loginMutation.isPending}
              >
                登 录
              </Button>
            </Form.Item>
          </Form>
        </div>
      </main>
    </div>
  );
};
