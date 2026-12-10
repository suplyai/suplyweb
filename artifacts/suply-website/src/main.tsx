import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;

function WrappedApp() {
  return (
    <HelmetProvider>
      <App />
    </HelmetProvider>
  );
}

if (root.firstElementChild !== null) {
  hydrateRoot(root, <WrappedApp />);
} else {
  createRoot(root).render(<WrappedApp />);
}
