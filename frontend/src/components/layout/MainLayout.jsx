import { Suspense, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import useFavorites from "../../hooks/useFavorites";
import useOnlineStatus from "../../hooks/useOnlineStatus";
import Icon from "../ui/Icon";
import Loader from "../ui/Loader";
import BottomNav from "./BottomNav";
import CompareBar from "./CompareBar";
import Footer from "./Footer";
import Navbar from "./Navbar";

const BACK_ONLINE_MS = 3000;

export default function MainLayout() {
  const isOnline = useOnlineStatus();
  const { notice, clearNotice } = useFavorites();

  // Show "Back online" for a moment after the connection returns
  const [wasOffline, setWasOffline] = useState(!isOnline);
  const [showBackOnline, setShowBackOnline] = useState(false);
  if (!isOnline && !wasOffline) {
    setWasOffline(true);
    setShowBackOnline(false);
  }
  if (isOnline && wasOffline) {
    setWasOffline(false);
    setShowBackOnline(true);
  }

  useEffect(() => {
    if (!showBackOnline) return;
    const timerId = setTimeout(() => setShowBackOnline(false), BACK_ONLINE_MS);
    return () => clearTimeout(timerId);
  }, [showBackOnline]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar isOnline={isOnline} />

      <main id="main-content" tabIndex={-1} className="page container">
        <Suspense fallback={<Loader text="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>

      {notice ? (
        <div className="toast" role="alert">
          <Icon name="error" />
          <span>{notice}</span>
          <button type="button" className="icon-btn" aria-label="Dismiss" onClick={clearNotice}>
            <Icon name="close" />
          </button>
        </div>
      ) : (
        showBackOnline && (
          <div className="toast toast-success" role="status">
            <Icon name="cloud_done" />
            <span>Back online.</span>
          </div>
        )
      )}

      <CompareBar />
      <Footer />
      <BottomNav />
    </div>
  );
}
