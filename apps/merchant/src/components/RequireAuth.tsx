import { Navigate, useLocation } from "react-router-dom";
import { useUserStore } from "../store/userStore";

interface Props {
  children: React.ReactNode;
}

/** 路由鉴权守卫：未登录跳转登录页，并带上来源路径 */
export const RequireAuth = ({ children }: Props) => {
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
