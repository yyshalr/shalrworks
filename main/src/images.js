import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Masonry from "react-bits/Masonry";
import imageCatalog from "virtual:image-catalog";
import { setupCatalogFilters } from "./catalog-filters.js";

const container = document.querySelector("#images-masonry");
const root = createRoot(container);
const items = imageCatalog.map((work) => ({
  id: work.id,
  img: work.image,
  url: work.url,
  alt: `${work.title} 美术作品`,
  title: work.title,
  description: `${work.kind} / ${work.year}`,
  category: work.category,
}));

function renderMasonry(category) {
  root.render(createElement(Masonry, {
    items: items.filter((item) => category === "all" || item.category === category),
    columnWidth: 300,
    gap: 24,
    captions: "always",
    draggable: false,
    lightbox: false,
  }));
}

setupCatalogFilters("组", renderMasonry);
container.hidden = false;
document.querySelector(".images-grid").hidden = true;
renderMasonry("all");
