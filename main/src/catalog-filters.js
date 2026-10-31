export function setupCatalogFilters(unit, onFilter) {
  const filters = [...document.querySelectorAll("[data-filter]")];
  const cards = [...document.querySelectorAll(".image-work")];
  const count = document.querySelector(".images-count");
  const empty = document.querySelector(".images-empty");
  const pagination = document.querySelector(".images-pagination");

  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const category = filter.dataset.filter;
      for (const button of filters) {
        button.setAttribute("aria-pressed", String(button === filter));
      }
      let visible = 0;
      for (const card of cards) {
        card.hidden = category !== "all" && card.dataset.category !== category;
        if (!card.hidden) visible++;
      }
      count.textContent = `${String(visible).padStart(2, "0")} ${unit}作品`;
      empty.hidden = visible !== 0;
      pagination.hidden = visible === 0;
      onFilter?.(category);
    });
  }

  document.querySelector(".images-filters").hidden = false;
}
