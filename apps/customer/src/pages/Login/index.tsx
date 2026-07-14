import { useState } from "react";
import { Button, Checkbox, Input, Toast } from "antd-mobile";
import { AppstoreOutline } from "antd-mobile-icons";
import { useNavigate } from "react-router-dom";
import { useLoginMutation } from "@monorepo/shared";
import { useUserStore } from "../../store/userStore";
import { brand } from "../../theme";

export const LoginPage = () => {
  const navigate = useNavigate();
  const setSession = useUserStore((s) => s.setSession);
  const loginMutation = useLoginMutation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // 默认已勾选协议，减少转化流失
  const [agreed, setAgreed] = useState(true);
  // 账号/密码为空时的行内校验错误，用输入框红线提示，避免打断式 Toast
  const [usernameError, setUsernameError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  const handleSubmit = () => {
    const noUsername = !username.trim();
    const noPassword = !password;
    setUsernameError(noUsername);
    setPasswordError(noPassword);
    if (noUsername || noPassword) {
      return;
    }
    if (!agreed) {
      Toast.show({ content: "请先阅读并同意用户服务协议与隐私政策" });
      return;
    }
    loginMutation.mutate(
      { username: username.trim(), password },
      {
        onSuccess: (result) => {
          setSession(result.token, result.user);
          // 登录成功直接进入发现页，无需额外提示打断
          navigate("/", { replace: true });
        },
        onError: (error) => {
          Toast.show({
            icon: "fail",
            content: error instanceof Error ? error.message : "登录失败",
          });
        },
      },
    );
  };

  return (
    <div className="login-h5">
      {/* 顶部品牌头图 */}
      <div className="login-h5__hero" style={{ background: brand.heroGradient }}>
        <div
          className="login-h5__blob"
          style={{ width: 180, height: 180, top: -60, right: -40 }}
        />
        <div
          className="login-h5__blob"
          style={{ width: 120, height: 120, bottom: -30, left: -20, opacity: 0.6 }}
        />
        <div style={{ position: "relative" }}>
          <div className="login-h5__logo">
            <AppstoreOutline />
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 1 }}>
            {brand.name}
          </div>
          <div style={{ fontSize: 14, opacity: 0.9, marginTop: 8 }}>
            {brand.slogan}
          </div>
        </div>
      </div>

      {/* 登录卡片 */}
      <div className="login-h5__card ui-card fade-in-up">
        <div style={{ padding: "16px 0 20px" }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>欢迎回来</div>
          <div style={{ fontSize: 13, color: "#9aa0ad", marginTop: 6 }}>
            登录后即可浏览好物、下单购物
          </div>
        </div>

        <div className="login-field">
          <label className="login-field__label">账号</label>
          <div
            className={`login-field__control${
              usernameError ? " login-field__control--error" : ""
            }`}
          >
            <Input
              placeholder="请输入账号"
              value={username}
              onChange={(v) => {
                setUsername(v);
                if (usernameError) setUsernameError(false);
              }}
            />
          </div>
          {usernameError && (
            <div className="login-field__error">请输入账号</div>
          )}
        </div>

        <div className="login-field">
          <label className="login-field__label">密码</label>
          <div
            className={`login-field__control${
              passwordError ? " login-field__control--error" : ""
            }`}
          >
            <Input
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(v) => {
                setPassword(v);
                if (passwordError) setPasswordError(false);
              }}
              onEnterPress={handleSubmit}
            />
          </div>
          {passwordError && (
            <div className="login-field__error">请输入密码</div>
          )}
        </div>

        <div className="login-h5__agreement">
          <Checkbox
            checked={agreed}
            onChange={setAgreed}
            style={{ "--icon-size": "16px" } as never}
          />
          <span onClick={() => setAgreed((v) => !v)}>
            我已阅读并同意
            <a
              onClick={(e) => e.stopPropagation()}
              style={{ color: brand.primary }}
            >
              《用户服务协议》
            </a>
            和
            <a
              onClick={(e) => e.stopPropagation()}
              style={{ color: brand.primary }}
            >
              《隐私政策》
            </a>
          </span>
        </div>

        <Button
          block
          color="primary"
          size="large"
          loading={loginMutation.isPending}
          onClick={handleSubmit}
          style={{ fontWeight: 600, "--border-radius": "12px" } as never}
        >
          登录
        </Button>
      </div>
    </div>
  );
};
