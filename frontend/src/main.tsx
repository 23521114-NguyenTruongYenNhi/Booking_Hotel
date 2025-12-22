import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App"; // Bỏ .tsx ở đây

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>
);