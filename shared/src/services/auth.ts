import { request } from "../request";
import type { User } from "../types";

export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

/** 登录 */
export const login = (params: LoginParams) =>
  request<LoginResult>({ url: "/auth/login", method: "POST", data: params });

/** 退出登录 */
export const logout = () =>
  request<void>({ url: "/auth/logout", method: "POST" });
