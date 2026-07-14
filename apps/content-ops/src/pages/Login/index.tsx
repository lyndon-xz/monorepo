import { Button, Form, Input, message } from "antd";
import {
  UserOutlined,
  LockOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useLoginMutation, type LoginParams } from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";
import { brand } from "../../theme";

interface LocationState {
  from?: { pathname: string };
}

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm<LoginParams>();
  const setSession = useUserStore((s) => s.setSession);
  const loginMutation = useLoginMutation();

  const from = (location.state as LocationState)?.from?.pathname ?? "/articles";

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
    <div className="login-stage" style={{ background: brand.heroGradient }}>
      <div
        className="login-stage__blob"
        style={{
          width: 360,
          height: 360,
          top: -110,
          left: -80,
          background: "rgba(255,255,255,0.18)",
        }}
      />
      <div
        className="login-stage__blob"
        style={{
          width: 260,
          height: 260,
          bottom: -60,
          right: -40,
          background: "rgba(37,99,235,0.42)",
          animationDelay: "2s",
        }}
      />

      {/* 左上角品牌标识 */}
      <div className="login-stage__brand">
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 11,
            background: "rgba(255,255,255,0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
          }}
        >
          <ReadOutlined />
        </div>
        <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: 1 }}>
          {brand.name}
          <span style={{ opacity: 0.75, fontWeight: 500 }}> · {brand.subName}</span>
        </span>
      </div>

      {/* 居中登录卡片 */}
      <div className="login-glass fade-in-up">
        <h2 style={{ fontSize: 25, fontWeight: 700, margin: "0 0 6px" }}>
          内容创作者,欢迎回来
        </h2>
        <p style={{ color: "#8a97a0", margin: "0 0 30px", fontSize: 14 }}>
          {brand.slogan}
        </p>

        <Form form={form} layout="vertical" onFinish={handleFinish} size="large">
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

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              margin: "10px 0 22px",
              fontSize: 13,
            }}
          >
            <span style={{ color: "#8a97a0" }}>演示环境,任意账号即可登录</span>
            <a
              onClick={() =>
                form.setFieldsValue({ username: "editor", password: "123456" })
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

      <div className="login-stage__footer">
        © {new Date().getFullYear()} {brand.name} · 内容中台
      </div>
    </div>
  );
};
