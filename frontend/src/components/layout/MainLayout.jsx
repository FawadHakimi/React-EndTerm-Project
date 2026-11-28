import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Loader from "../ui/Loader";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="page container">
        <Suspense fallback={<Loader text="Loading page..." />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}