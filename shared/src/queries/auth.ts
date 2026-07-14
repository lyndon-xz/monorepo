import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login, logout } from "../services/auth";
import { clearToken, setToken } from "../request/token";
import { queryKeys } from "./keys";

/** 登录：成功后写入 token 并回填用户缓存 */
export const useLoginMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (result) => {
      setToken(result.token);
      queryClient.setQueryData(queryKeys.auth.profile, result.user);
    },
  });
};

/** 退出登录：清 token 并清空所有缓存 */
export const useLogoutMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      clearToken();
      queryClient.clear();
    },
  });
};
