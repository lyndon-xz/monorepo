import { createBrowserRouter, Navigate } from "react-router-dom";
import { RequireAuth } from "../components/RequireAuth";
import { BasicLayout } from "../layouts/BasicLayout";
import { LoginPage } from "../pages/Login";
import { BookingListPage } from "../pages/BookingList";
import { ListingManagePage } from "../pages/ListingManage";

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
      { index: true, element: <Navigate to="/listings" replace /> },
      { path: "listings", element: <ListingManagePage /> },
      { path: "bookings", element: <BookingListPage /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
