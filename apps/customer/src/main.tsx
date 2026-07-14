import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { configureRequest } from "@monorepo/shared";
import { router } from "./router";
import { useUserStore } from "./store/userStore";
import "./styles/global.css";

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
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
);
