import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ThemeProvider } from "./contexts/themeProvider";
import { Toaster } from "@/components/ui/sonner";
import AuthedLayout from "./layouts/AuthedLayout";
import HomePage from "./pages/home";
import DashboardPage from "./pages/dashboard";
import TasksPage from "./pages/tasks";
import AboutPage from "./pages/about";
import AdminPage from "./pages/admin";
import RegisterPage from "./pages/register";
import RegisterErrorPage from "./pages/register-error";
import NotFoundPage from "./pages/not-found";
import { CompanyProvider } from "./components/context/CompanyContext";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <CompanyProvider initialRelationships={[]}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/error" element={<RegisterErrorPage />} />

            <Route element={<AuthedLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>

            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </CompanyProvider>
      </BrowserRouter>
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}
