import { Outlet } from "react-router-dom";

// Step 10 will redirect guests to /login here.
export default function ProtectedRoute() {
  return <Outlet />;
}