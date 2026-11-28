// HTML rendering for the deal finder: the deal grid, the top-picks strip, the
// detail page and the small pieces they share. Every value is escaped before it
// goes into the page, and every link out to a store is a plain <a href>.

import { discountOf, savingOf } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number(n) % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

const SIGNAL_LABEL = { "new-low": "New low", strong: "Strong deal", routine: "Routine sale" };
const SIGNAL_CLASS = { "new-low": "signal-new", strong: "signal-strong", routine: "signal-routine" };

function signalBadge(deal) {
  return `<span class="signal ${SIGNAL_CLASS[deal.signal]}">${SIGNAL_LABEL[deal.signal]}</span>`;
}

function storeLink(deal, label) {
  return `<a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">Shop at ${escape(label ?? deal.store)} &rarr;</a>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="category">${escape(deal.category)}</span>
    ${signalBadge(deal)}
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="store-line">${escape(deal.store)}</p>
  <p class="prices"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${discountOf(deal)}% off</span></p>
  <p class="save">You save ${usd(savingOf(deal))}</p>
  <p class="checked">Checked ${checkedAt(deal.checked)} &middot; ${escape(deal.source)}</p>
  ${storeLink(deal)}
</article>`;
}

export function dealGrid(deals) {
  if (deals.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

export function topPicksStrip(picks) {
  return `<section class="top-picks" aria-label="Top picks">
  <div class="section-head"><h2>Top picks &mdash; new lows</h2><a href="#/top-picks">See all new lows &rarr;</a></div>
  <p class="section-note">The deals below are the lowest prices we have seen on each item, with the evidence on every card.</p>
  <div class="strip">${picks.map(dealCard).join("")}</div>
</section>`;
}

export function controlBar(state, categories, stores, resultCount) {
  const catOptions = ["All", ...categories].map((c) => `<option value="${escape(c)}" ${state.category === c ? "selected" : ""}>${escape(c)}</option>`).join("");
  const storeOptions = ["All", ...stores].map((s) => `<option value="${escape(s)}" ${state.store === s ? "selected" : ""}>${escape(s)}</option>`).join("");
  const discountOptions = [0, 20, 30, 40, 50].map((v) => `<option value="${v}" ${state.minDiscount === v ? "selected" : ""}>${v === 0 ? "Any discount" : v + "% off or more"}</option>`).join("");
  const sortOptions = [
    ["signal", "Best deal first"],
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
  ]
    .map(([v, label]) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="controls" aria-label="Search and filters">
  <label class="search-label">Search <input id="search" type="search" placeholder="Try &ldquo;TV&rdquo;, &ldquo;AirPods&rdquo;, &ldquo;LEGO&rdquo;&hellip;" value="${escape(state.query)}"></label>
  <label>Category <select id="category">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="min-discount">${discountOptions}</select></label>
  <label>Sort by <select id="sort">${sortOptions}</select></label>
  <p class="count" id="result-count">${resultCount} deal${resultCount === 1 ? "" : "s"} found</p>
</section>`;
}

export function homePage(state, deals, picks, categories, stores) {
  return `<section class="hero">
  <p class="kicker">Black Friday &middot; Nov 27&ndash;30, 2026</p>
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="hero-sub">Every price below was read at the store or in a deals source that names the store on Nov 28, 2026. Each card shows when it was checked, where it was read, and whether it is really a deal &mdash; a new low, a strong price, or a routine sale.</p>
</section>
${controlBar(state, categories, stores, deals.length)}
<section id="results" aria-label="Deals">${dealGrid(deals)}</section>
${topPicksStrip(picks)}`;
}

export function topPicksPage(picks) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<section class="hero">
  <p class="kicker">New lows only</p>
  <h1>The lowest prices we have seen.</h1>
  <p class="hero-sub">These deals are at the lowest price our sources have tracked on each item. The evidence for each one is on its card.</p>
</section>
<section aria-label="New low deals">${dealGrid(picks)}</section>`;
}

export function dealPage(deal, allDeals) {
  const sameCategory = allDeals.filter((d) => d.category === deal.category && d.id !== deal.id).slice(0, 3);
  const alsoAt = (deal.alsoAt ?? [])
    .map(
      (a) =>
        `<li><span class="also-store">${escape(a.store)}</span> <span class="also-price">${usd(a.price)}</span> <a href="${escape(a.url)}" target="_blank" rel="noopener">View &rarr;</a></li>`,
    )
    .join("");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-top"><span class="category">${escape(deal.category)}</span>${signalBadge(deal)}</div>
  <h1>${escape(deal.title)}</h1>
  <p class="detail-store">${escape(deal.store)}</p>
  <p class="prices big"><span class="price">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${discountOf(deal)}% off</span></p>
  <p class="save">You save ${usd(savingOf(deal))} off the usual price of ${usd(deal.was)}.</p>
  <p class="detail-blurb">${escape(deal.blurb)}</p>
  <h2>Is it really a deal?</h2>
  <p class="signal-note">${escape(deal.signalNote)}</p>
  <h2>Price check</h2>
  <dl class="facts">
    <dt>Checked</dt><dd>${checkedAt(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escape(deal.source)}</dd>
    <dt>Sale runs</dt><dd>Black Friday week, through Cyber Monday Nov 30, 2026</dd>
  </dl>
  ${alsoAt ? `<h2>Same product at other stores</h2><ul class="also-at">${alsoAt}</ul>` : ""}
  <p class="detail-cta">${storeLink(deal)}</p>
  <p class="detail-note">Prices change fast on Black Friday. Confirm the final price on the store page before you buy.</p>
</article>
${sameCategory.length ? `<section class="related"><h2>More in ${escape(deal.category)}</h2><div class="grid">${sameCategory.map(dealCard).join("")}</div></section>` : ""}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
