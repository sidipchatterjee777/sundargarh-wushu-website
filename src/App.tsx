import { Suspense, lazy, useEffect, useState } from "react";
import { Layout } from "./components/Layout";
import { PageLoadingState } from "./components/PageAsyncState";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AboutPage } from "./pages/AboutPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { ContactPage } from "./pages/ContactPage";
import { DojosPage } from "./pages/DojosPage";
import { EventsPage } from "./pages/EventsPage";
import { FaqsPage } from "./pages/FaqsPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { NewsPage } from "./pages/NewsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RouterProvider, useRouter } from "./router";
import { readSetting, saveSetting } from "./utils/storage";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

const AppContent = () => {
  const { pathname } = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const savedTheme = readSetting("sdwa-theme");
    return savedTheme === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveSetting("sdwa-theme", theme);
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
        return (
          <Suspense fallback={<PageLoadingState label="Loading staff sign-in..." />}>
            <LoginPage />
          </Suspense>
        );
      case "/admin":
        return (
          <Suspense fallback={<PageLoadingState label="Loading admin workspace..." />}>
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          </Suspense>
        );
      default:
        return <NotFoundPage />;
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
