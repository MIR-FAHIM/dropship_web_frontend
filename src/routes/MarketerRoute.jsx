import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, setToken, useCurrentToken } from "../redux/slices/authSlice";
import { getFromLocalstorage } from "../utils/localstorage.utils";
import { toast } from "sonner";
import { useSessionGuard } from "./useSessionGuard";

const MarketerRoute = ({ children }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const reduxToken = useSelector(useCurrentToken);
  const localToken = getFromLocalstorage("token");
  const localUser = getFromLocalstorage("user");
  const localUserId = getFromLocalstorage("userId");
  useSessionGuard("marketer");

  // Rehydrate Redux from localStorage if needed
  if (!reduxToken && localToken) {
    dispatch(setToken({
      token: localToken,
      userId: localUserId,
      user: localUser,
    }));
  }

  // Only the localStorage token is sent to the API; one left in the saved Redux state is no login.
  if (!localToken || !localUserId) {
    toast.error("অনুগ্রহ করে লগইন করুন", { id: "auth-login-required", duration: 2000 });
    dispatch(logout());
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isMarketer = localUser?.user_type === "marketer" || localUser?.role === "marketer";
  if (!isMarketer) {
    if (localUser?.user_type === "dropshipper") {
      return <Navigate to="/app/dashboard-new" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

export default MarketerRoute;
