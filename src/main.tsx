import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { WebsiteProvider } from "./context/WebsiteContext";
import { ToastProvider } from "./components/Toast";
import { AppRoutes } from "./routes/AppRoutes";
import "./styles.css";
const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: (count, error) => {
        const status = (error as { response?: { status: number } }).response
          ?.status;
        return count < 1 && (!status || status >= 500);
      },
      refetchOnWindowFocus: false,
    },
  },
});
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <WebsiteProvider>
              <ToastProvider>
                <AppRoutes />
              </ToastProvider>
            </WebsiteProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
