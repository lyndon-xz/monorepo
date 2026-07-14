import { createBrowserRouter, Navigate } from "react-router-dom";
import { RequireAuth } from "../components/RequireAuth";
import { BasicLayout } from "../layouts/BasicLayout";
import { LoginPage } from "../pages/Login";
import { ArticleListPage } from "../pages/ArticleList";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <BasicLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/articles" replace /> },
      { path: "articles", element: <ArticleListPage /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
