import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import useOnlineStatus from "../../hooks/useOnlineStatus";
import Icon from "../ui/Icon";
import Loader from "../ui/Loader";
import BottomNav from "./BottomNav";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function MainLayout() {
  const isOnline = useOnlineStatus();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      {!isOnline && (
        <div className="offline-pill" role="status">
          <Icon name="cloud_off" />
          Offline: showing saved data
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="page container">
        <Suspense fallback={<Loader text="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}