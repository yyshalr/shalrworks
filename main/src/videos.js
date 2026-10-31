import { createElement } from "react";
import { createRoot } from "react-dom/client";
import Masonry from "react-bits/Masonry";
import videoCatalog from "virtual:video-catalog";
import { setupCatalogFilters } from "./catalog-filters.js";
import { latestWindow, videoDescription } from "./video-catalog-labels.js";

const container = document.querySelector("#videos-masonry");
const root = createRoot(container);
const latestUpload = Math.max(...videoCatalog.map((work) => Date.parse(work.uploadedAt)));
const items = videoCatalog.map((work) => ({ ...work, img: work.poster, alt: `${work.title} 视频封面` }));
let activeCategory = "all";
let latestTimer;

function renderMasonry(category) {
  activeCategory = category;
  root.render(createElement(Masonry, {
    items: items.filter((item) => category === "all" || item.category === category).map((work) => ({ ...work, description: videoDescription(work, latestUpload) })),
    columnWidth: 300,
    gap: 24,
    captions: "always",
    draggable: false,
    lightbox: false,
  }));
}

function refreshLatest() {
  clearTimeout(latestTimer);
  for (const label of document.querySelectorAll("[data-video-meta]")) {
    const work = videoCatalog.find((item) => item.id === label.dataset.videoMeta);
    label.textContent = videoDescription(work, latestUpload);
  }
  renderMasonry(activeCategory);
  const now = Date.now();
  const nextChange = now < latestUpload ? latestUpload : latestUpload + latestWindow;
  if (nextChange > now) latestTimer = setTimeout(refreshLatest, Math.min(nextChange - now + 1, 2147483647));
}

setupCatalogFilters("部", renderMasonry);
container.hidden = false;
document.querySelector(".images-grid").hidden = true;
refreshLatest();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshLatest();
});
