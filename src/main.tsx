import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts";
import "./styles/reading.css";
import { Reader } from "./reader/Reader";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Reader />
  </StrictMode>
);
