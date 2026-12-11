
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import App from "./App";
import Home from "./pages/Home";
import PublicCatalogue from "./pages/PublicCatalogue";
import FishDetails from "./FishDetails";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename="/boomi-aquatics">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<App />} />
        <Route path="/catalogue" element={<PublicCatalogue />} />
        <Route path="/fish/:id" element={<FishDetails />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
