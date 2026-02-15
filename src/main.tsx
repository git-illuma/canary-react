import { enableIllumaDiagnostics } from "@illuma/core/plugins";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { IllumaRoot } from "./illuma-utils/index.ts";
import "./index.css";
import type { Provider } from "@illuma/core";
import { SomeService } from "./services/state.service.ts";

enableIllumaDiagnostics();

const providers: Provider[] = [SomeService];

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <IllumaRoot providers={providers} instant={false}>
      <App />
    </IllumaRoot>
  </StrictMode>,
);
