import { Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import RiderAuthPage from "./pages/rider/RiderAuthPage.jsx";
import RiderDashboard from "./pages/rider/RiderDashboard.jsx";
import RiderRideTracking from "./pages/rider/RiderRideTracking.jsx";
import DriverAuthPage from "./pages/driver/DriverAuthPage.jsx";
import DriverDashboard from "./pages/driver/DriverDashboard.jsx";
import { getSession } from "./lib/session.js";

function RequireRole({ role, children }) {
  const session = getSession();
  if (!session || session.role !== role) {
    return <Navigate to={role === "DRIVER" ? "/driver/auth" : "/rider/auth"} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/rider/auth" element={<RiderAuthPage />} />
      <Route path="/driver/auth" element={<DriverAuthPage />} />
      <Route
        path="/rider"
        element={
          <RequireRole role="USER">
            <RiderDashboard />
          </RequireRole>
        }
      />
      <Route
        path="/rider/ride/:bookingId"
        element={
          <RequireRole role="USER">
            <RiderRideTracking />
          </RequireRole>
        }
      />
      <Route
        path="/driver"
        element={
          <RequireRole role="DRIVER">
            <DriverDashboard />
          </RequireRole>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
