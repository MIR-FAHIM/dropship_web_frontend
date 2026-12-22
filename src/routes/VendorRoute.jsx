import { useEffect } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { logout, useCurrentToken } from "../redux/slices/authSlice";
import { getFromLocalstorage } from "../utils/localstorage.utils";
import { useSessionGuard } from "./useSessionGuard";

/** Supplier panel: needs a login. Whether the token is still valid is checked by the API. */
const VendorRoute = ({ children }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  useSelector(useCurrentToken); // re-render on logout
  useSessionGuard();

  const loggedIn = Boolean(getFromLocalstorage("token") && getFromLocalstorage("userId"));
  useEffect(() => {
    if (!loggedIn) dispatch(logout()); // clear what is left of a half-stored login
  }, [loggedIn, dispatch]);

  if (!loggedIn) {
    return <Navigate to="/vendor-login" replace state={{ from: location }} />;
  }
  return children;
};

VendorRoute.propTypes = { children: PropTypes.node.isRequired };

export default VendorRoute;
