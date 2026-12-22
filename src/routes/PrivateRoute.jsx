import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { logout, setToken, useCurrentToken } from "../redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { getFromLocalstorage } from "../utils/localstorage.utils";
import { useSessionGuard } from "./useSessionGuard";

const PrivateRoute = ({ children }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const reduxToken = useSelector(useCurrentToken);
  const localToken = getFromLocalstorage("token");
  const localUser = getFromLocalstorage("user");
  const localUserId = getFromLocalstorage("userId");
  useSessionGuard();

  // If Redux lost state but token exists in localStorage, rehydrate Redux
  if (!reduxToken && localToken) {
    dispatch(
      setToken({
        token: localToken,
        userId: localUserId,
        user: localUser,
      })
    );
  }

  // API requests only send the localStorage token, so that is what counts. A token left only in
  // the saved Redux state (persist:auth) used to open the panel with every request failing.
  // Without a user id, pages would ask for the wrong account (several fall back to user 1).
  if (!localToken || !localUserId) {
    toast.error("অনুগ্রহ করে লগইন করুন", { id: "auth-login-required", duration: 2000 });
    dispatch(logout());
    return <Navigate to="/login" state={{ from: location }} replace={true} />;
  }

  // Redirect marketers out of the dropshipper panel
  const isMarketer = localUser?.user_type === "marketer" || localUser?.role === "marketer";
  if (isMarketer) {
    return <Navigate to="/marketer-panel" replace />;
  }

  return children;
};

export default PrivateRoute;
