import { useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AboutPage } from "./pages/AboutPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { AdminPage } from "./pages/AdminPage";
import { ContactPage } from "./pages/ContactPage";
import { DojosPage } from "./pages/DojosPage";
import { EventsPage } from "./pages/EventsPage";
import { FaqsPage } from "./pages/FaqsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { NewsPage } from "./pages/NewsPage";
import { RouterProvider, useRouter } from "./router";

const AppContent = () => {
  const { pathname } = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const savedTheme = window.localStorage.getItem("sdwa-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("sdwa-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const renderPage = () => {
    switch (pathname) {
      case "/":
        return <HomePage />;
      case "/about":
        return <AboutPage />;
      case "/dojos":
        return <DojosPage />;
      case "/events":
        return <EventsPage />;
      case "/gallery":
        return <GalleryPage />;
      case "/achievements":
        return <AchievementsPage />;
      case "/news":
        return <NewsPage />;
      case "/faqs":
        return <FaqsPage />;
      case "/contact":
        return <ContactPage />;
      case "/login":
        return <LoginPage />;
      case "/admin":
        return (
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        );
      default:
        return <HomePage />;
    }
  };

  return (
    <Layout theme={theme} onToggleTheme={toggleTheme}>
      {renderPage()}
    </Layout>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </RouterProvider>
  );
}
