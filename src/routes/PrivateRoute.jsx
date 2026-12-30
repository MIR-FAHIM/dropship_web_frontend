import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { logout, setToken, useCurrentToken } from "../redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { getFromLocalstorage } from "../utils/localstorage.utils";
import { useSessionGuard } from "./useSessionGuard";
import { isAdVisit, isTakeCarePath, rememberTakeCare, TAKE_CARE_LANDING_PATH, trackTakeCareOpened } from "../utils/takeCareLink";

const PrivateRoute = ({ children }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const reduxToken = useSelector(useCurrentToken);
  const localToken = getFromLocalstorage("token");
  const localUser = getFromLocalstorage("user");
  const localUserId = getFromLocalstorage("userId");
  useSessionGuard();

  const forTakeCare = isTakeCarePath(location.pathname);
  useEffect(() => {
    if (forTakeCare) trackTakeCareOpened();
  }, [forTakeCare]);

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
    if (forTakeCare && isAdVisit(location.search)) {
      // Someone from an ad does not know us yet: explain Take Care before asking for a login.
      dispatch(logout());
      return <Navigate to={TAKE_CARE_LANDING_PATH + location.search} replace />;
    }
    if (forTakeCare) {
      // The login page explains the Take Care form instead of showing an error.
      rememberTakeCare(location.pathname + location.search);
    } else {
      toast.error("অনুগ্রহ করে লগইন করুন", { id: "auth-login-required", duration: 2000 });
    }
    dispatch(logout());
    return <Navigate to="/login" state={{ from: location }} replace={true} />;
  }

  // Redirect marketers out of the dropshipper panel
  const isMarketer = localUser?.user_type === "marketer" || localUser?.role === "marketer";
  if (isMarketer) {
    if (forTakeCare) {
      toast.info("Take Care ফর্মটি শুধু ড্রপশিপার অ্যাকাউন্টের জন্য।", { id: "take-care-marketer", duration: 6000 });
    }
    return <Navigate to="/marketer-panel" replace />;
  }

  return children;
};

export default PrivateRoute;
