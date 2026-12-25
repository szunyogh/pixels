import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import "./ui/theme/app.css";
import { router } from "./core/router";
import { ProviderScope } from "ctrl-state";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProviderScope>
      <RouterProvider router={router} />
    </ProviderScope>
  </StrictMode>,
);