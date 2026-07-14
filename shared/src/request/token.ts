import { TOKEN_STORAGE_KEY } from "../constants/common";

/** 读取本地 token */
export const getToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

/** 写入本地 token */
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
};

/** 清除本地 token */
export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
};
