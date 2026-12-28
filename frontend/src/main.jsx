import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import { CategoryPage, CollectionIndex, LinePage, ProductPage, RoomPage } from "./pages/Catalogue";
import Enquire, { Brochures, LocateUs } from "./pages/Enquire";
import { About, Blog, BlogPost, Careers, Difference, NotFound, Persona, Privacy, Projects, Terms } from "./pages/Company";
import "@fontsource-variable/figtree";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="collection" element={<CollectionIndex />} />
          <Route path="collection/:line" element={<LinePage />} />
          <Route path="collection/:line/:category" element={<CategoryPage />} />
          <Route path="product/:slug" element={<ProductPage />} />
          <Route path="by-room/:slug" element={<RoomPage />} />
          <Route path="who-we-are" element={<About />} />
          <Route path="the-anne-difference" element={<Difference />} />
          <Route path="projects-stories" element={<Projects />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="locate-us" element={<LocateUs />} />
          <Route path="enquire-now" element={<Enquire />} />
          <Route path="download-brochure" element={<Brochures />} />
          <Route path="careers" element={<Careers />} />
          <Route path="for/:persona" element={<Persona />} />
          <Route path="privacy-policy" element={<Privacy />} />
          <Route path="terms-of-use" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
