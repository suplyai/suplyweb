// The global stylesheet loads first: it declares the cascade layer order
// (theme, base, clerk, components, utilities). A component stylesheet that
// loaded earlier and used @layer would otherwise fix a different order.
import "./index.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";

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
