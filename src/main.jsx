import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "driver.js/dist/driver.css";
import "./tours/theme.css"; // debe ir DESPUÉS de driver.css para poder sobreescribirlo
import App from "./App.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { BrandingProvider } from "./contexts/BrandingContext.jsx";
import { ToastProvider } from "./contexts/ToastContext.jsx";
import { BranchProvider } from "./contexts/BranchContext.jsx";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("[SW] registrado, scope:", reg.scope))
      .catch((err) => console.error("[SW] Error:", err));
  });
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrandingProvider>
        <ToastProvider>
          <BranchProvider>
            <App />
          </BranchProvider>
        </ToastProvider>
      </BrandingProvider>
    </AuthProvider>
  </StrictMode>,
);
