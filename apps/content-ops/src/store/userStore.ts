import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setToken, clearToken, type User } from "@monorepo/shared";

interface UserState {
  token: string | null;
  user: User | null;
  isLoggedIn: boolean;
  setSession: (token: string, user: User) => void;
  clearSession: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoggedIn: false,
      setSession: (token, user) => {
        // 同步写入共享 token 存储，供 axios 请求拦截器读取
        setToken(token);
        set({ token, user, isLoggedIn: true });
      },
      clearSession: () => {
        clearToken();
        set({ token: null, user: null, isLoggedIn: false });
      },
    }),
    {
      name: "content-ops-user",
      // 刷新后从持久化恢复时，把 token 同步回共享存储
      onRehydrateStorage: () => (state) => {
        if (state?.token) setToken(state.token);
      },
    },
  ),
);
