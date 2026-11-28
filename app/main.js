// The deal finder app: hash routes, control wiring and rendering.
//
//   #/               the home page: top picks, search, filters, the full grid
//   #/top-picks      new-low deals only
//   #/deal/<id>      one deal, with its check, its verdict and other stores
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from "./deals.js";
import { CATEGORIES, STORES, applyFilters, applySort, defaultState, topPicks } from "./filters.js";
import { dealGrid, dealPage, homePage, missingPage, topPicksPage } from "./views.js";

const app = document.getElementById("app");
const state = defaultState();

function visibleDeals() {
  return applySort(applyFilters(deals, state), state.sort);
}

function render() {
  window.__shotReady = false;
  const hash = location.hash;
  const detailMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (detailMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(detailMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Scout`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else if (hash === "#/top-picks") {
    document.title = "Top picks: new lows | Deal Scout";
    app.innerHTML = topPicksPage(topPicks(deals, deals.length));
  } else {
    document.title = "Deal Scout — Real Black Friday deals, checked today";
    const shown = visibleDeals();
    app.innerHTML = homePage(state, shown, topPicks(deals, 4), CATEGORIES, STORES);
    wireControls();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerenderResults() {
  const shown = visibleDeals();
  const results = document.getElementById("results");
  const count = document.getElementById("result-count");
  if (results) results.innerHTML = dealGrid(shown);
  if (count) count.textContent = `${shown.length} deal${shown.length === 1 ? "" : "s"} found`;
}

function wireControls() {
  const search = document.getElementById("search");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minDiscount = document.getElementById("min-discount");
  const sort = document.getElementById("sort");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      rerenderResults();
    });
  }
  if (category) category.addEventListener("change", () => {
    state.category = category.value;
    rerenderResults();
  });
  if (store) store.addEventListener("change", () => {
    state.store = store.value;
    rerenderResults();
  });
  if (minDiscount) minDiscount.addEventListener("change", () => {
    state.minDiscount = Number(minDiscount.value);
    rerenderResults();
  });
  if (sort) sort.addEventListener("change", () => {
    state.sort = sort.value;
    rerenderResults();
  });
}

window.addEventListener("hashchange", render);
render();
