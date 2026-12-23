import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** New pages open at the top. Back and forward keep the browser's own position. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();

  useLayoutEffect(() => {
    if (navigation !== "POP" && !hash) window.scrollTo(0, 0);
    // Only when the page itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
