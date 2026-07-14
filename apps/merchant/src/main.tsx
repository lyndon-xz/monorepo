import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { configureRequest } from "@monorepo/shared";
import { router } from "./router";
import { useUserStore } from "./store/userStore";
import { theme } from "./theme";
import "./styles/global.css";

// 配置请求层：baseURL 来自环境变量，默认走 vite 代理到共享 mock 服务
configureRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  onUnauthorized: () => {
    useUserStore.getState().clearSession();
    window.location.assign("/login");
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={zhCN} theme={theme}>
        <RouterProvider router={router} />
      </ConfigProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
