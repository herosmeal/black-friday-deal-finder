// Filtering and sorting for the deal finder. Every function here is pure: it takes
// the deal list and a state object and returns a new list, so the UI can re-render
// on any control change without touching the data.

export const CATEGORIES = ["TVs", "Laptops", "Audio", "Wearables", "Smart home", "Home", "Kitchen", "Toys", "Gaming", "Cameras", "Tools", "Accessories", "Phones"];

export const STORES = ["Amazon", "Best Buy", "Walmart", "Target", "Home Depot"];

export const SIGNAL_ORDER = { "new-low": 0, strong: 1, routine: 2 };

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function defaultState() {
  return { query: "", category: "All", store: "All", minDiscount: 0, sort: "signal" };
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (q !== "") {
      const hay = `${d.title} ${d.store} ${d.category} ${d.signal}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function applySort(deals, sort) {
  const list = [...deals];
  if (sort === "discount") return list.sort((a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a));
  if (sort === "price-low") return list.sort((a, b) => a.price - b.price);
  if (sort === "price-high") return list.sort((a, b) => b.price - a.price);
  if (sort === "saving") return list.sort((a, b) => savingOf(b) - savingOf(a));
  // "signal": new lows first, then strong, then routine; biggest discount breaks ties.
  return list.sort((a, b) => SIGNAL_ORDER[a.signal] - SIGNAL_ORDER[b.signal] || discountOf(b) - discountOf(a));
}

export function topPicks(deals, count) {
  return applySort(deals.filter((d) => d.signal === "new-low"), "discount").slice(0, count);
}

export function bestSaving(deals) {
  return [...deals].sort((a, b) => savingOf(b) - savingOf(a))[0];
}
