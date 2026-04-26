import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ThemeProvider } from "./contexts/themeProvider";
import { Toaster } from "@/components/ui/sonner";
import AuthedLayout from "./layouts/AuthedLayout";
import HomePage from "./pages/home";
import DashboardPage from "./pages/dashboard";
import TasksPage from "./pages/tasks";
import AboutPage from "./pages/about";
import WorkPage from "./pages/work";
import AdminPage from "./pages/admin";
import RegisterPage from "./pages/register";
import RegisterErrorPage from "./pages/register-error";
import NotFoundPage from "./pages/not-found";
import ProductCatalogPage from "./pages/product-catalog";
import ManagePage from "./pages/manage";
import SettingsPage from "./pages/settings";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register/error" element={<RegisterErrorPage />} />

          <Route element={<AuthedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/product-catalog" element={<ProductCatalogPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/manage" element={<ManagePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}
