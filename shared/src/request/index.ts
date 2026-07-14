import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ApiResponse } from "../types/common";
import { clearToken, getToken } from "./token";

/** axios 实例：默认指向 /api，可通过 configureRequest 覆盖 */
export const http = axios.create({
  baseURL: "/api",
  timeout: 15000,
});

export interface RequestSetup {
  baseURL?: string;
  timeout?: number;
  /** 收到 401 时的回调，交由 app 层决定跳转登录等行为 */
  onUnauthorized?: () => void;
}

let onUnauthorized: (() => void) | undefined;

/**
 * 在 app 启动时配置请求层（baseURL、超时、401 处理）。
 * shared 本身不耦合具体环境变量与路由。
 */
export const configureRequest = (setup: RequestSetup): void => {
  if (setup.baseURL) http.defaults.baseURL = setup.baseURL;
  if (setup.timeout) http.defaults.timeout = setup.timeout;
  onUnauthorized = setup.onUnauthorized;
};

// 请求拦截：注入 token
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截：统一错误处理 + 401 清理
http.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown>;
    // 约定 code === 0 为成功，其余视为业务错误
    if (body && typeof body.code === "number" && body.code !== 0) {
      return Promise.reject(new Error(body.msg || "请求出错"));
    }
    return response;
  },
  (error) => {
    if (error?.response?.status === 401) {
      clearToken();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

/**
 * 类型化请求，自动解包后端 `ApiResponse<T>` 的 data 字段。
 * service 层统一通过它发起请求。
 */
export const request = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const response = await http.request<ApiResponse<T>>(config);
  return response.data.data;
};

export * from "./token";
