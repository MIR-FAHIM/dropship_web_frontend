import "./utils/domPatches";
// Must run before the store/authSlice read localStorage (see the file for why).
import "./utils/impersonation";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./redux/storage";
import { ThemeProvider } from "@material-tailwind/react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/router";
import { Toaster } from "sonner";
// Many pages call react-toastify's toast(); without this container those messages never show.
import { ToastContainer } from "react-toastify";
import { trackSiteVisit } from "./utils/trackActivity";
import { captureMarketingSource } from "./utils/marketingSource";
import "./index.css";
import "./i18n"; 

trackSiteVisit();
captureMarketingSource();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <RouterProvider router={router} />
        <Toaster />
        <ToastContainer position="top-right" autoClose={4000} newestOnTop pauseOnFocusLoss={false} />
      </ThemeProvider>
    </Provider>
  </StrictMode>
);
