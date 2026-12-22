import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { logout } from "../redux/slices/authSlice";
import { getFromLocalstorage } from "../utils/localstorage.utils";
import userApi from "../redux/features/user";
import marketerApi from "../redux/features/marketer";

const CHECK_GAP_MS = 60 * 1000;
let lastCheck = 0;

/**
 * Keeps an open panel honest about its login:
 *  - Opening a page, or coming back to the tab, asks the API whether the token still works
 *    (at most once a minute). Pages served from cache, static pages and public endpoints never
 *    notice an expired token by themselves. A rejected token signs out in baseApi; any other
 *    failure (offline, server error) changes nothing.
 *  - Logging out in another tab logs this tab out too.
 *
 * @param {"user"|"marketer"|null} check  which API the account may call; null = no API check
 */
export const useSessionGuard = (check = "user") => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!check) return undefined;
    const verify = () => {
      const userId = getFromLocalstorage("userId");
      if (document.visibilityState === "hidden" || !getFromLocalstorage("token") || !userId) return;
      if (Date.now() - lastCheck < CHECK_GAP_MS) return;
      lastCheck = Date.now();
      const options = { subscribe: false, forceRefetch: true };
      dispatch(
        check === "marketer"
          ? marketerApi.endpoints.getMarketerInvitations.initiate({ page: 1, per_page: 1 }, options)
          // String id: the same cache entry the reseller sidebar uses, so a page load asks once.
          : userApi.endpoints.getUserDetails.initiate(String(userId), options)
      );
    };
    verify();
    document.addEventListener("visibilitychange", verify);
    return () => document.removeEventListener("visibilitychange", verify);
  }, [check, dispatch, pathname]);

  useEffect(() => {
    // Fires only for changes made by other tabs. An "admin logged in as dropshipper" tab keeps
    // its own token (utils/impersonation.js), so it still has one here and stays signed in.
    const onStorage = () => {
      if (!getFromLocalstorage("token")) dispatch(logout());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [dispatch]);
};
