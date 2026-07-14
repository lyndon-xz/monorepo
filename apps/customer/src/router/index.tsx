import { createBrowserRouter, Navigate } from "react-router-dom";
import { RequireAuth } from "../components/RequireAuth";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../pages/Login";
import { HomePage } from "../pages/Home";
import { ArticleDetailPage } from "../pages/ArticleDetail";
import { ProductListPage } from "../pages/ProductList";
import { MyOrderListPage } from "../pages/MyOrderList";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "articles/:id", element: <ArticleDetailPage /> },
      { path: "products", element: <ProductListPage /> },
      { path: "orders", element: <MyOrderListPage /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
