import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Runs onValue with a URL parameter (?open=12) when the page opens and each time a link to the
 * page is clicked, also when the page is already open. Does nothing without the parameter.
 */
export const useLinkParam = (name, onValue) => {
  const { search, key } = useLocation();
  const value = new URLSearchParams(search).get(name);
  useEffect(() => {
    if (value) onValue(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new link should open it again
  }, [value, key]);
};
