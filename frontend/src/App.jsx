import { lazy } from "react";
import { Route, Routes } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Universities from "./pages/Universities";
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";

// Lazy pages: the browser downloads them only when they are opened
const UniversityDetails = lazy(() => import("./pages/UniversityDetails"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Applications = lazy(() => import("./pages/Applications"));
const Profile = lazy(() => import("./pages/Profile"));
const Compare = lazy(() => import("./pages/Compare"));

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="compare" element={<Compare />} />

        {/* Nested route: /universities and /universities/:id */}
        <Route path="universities">
          <Route index element={<Universities />} />
          <Route path=":id" element={<UniversityDetails />} />
        </Route>

        {/* Private pages: ProtectedRoute sends guests to /login and back */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="applications" element={<Applications />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}