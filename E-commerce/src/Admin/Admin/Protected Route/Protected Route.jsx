import { Navigate, useLocation } from "react-router-dom";
import { clearAdminSession, getAdminSession } from "../../../utils/jwtAuth";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const isLoggedIn = Boolean(getAdminSession());

  if (!isLoggedIn) {
    clearAdminSession();
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;