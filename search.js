/* Pure search / filter / sort logic for the SpillPromo deal finder.
   No DOM, no network, no credentials. Shared by the browser (app.js)
   and the offline tests (tests/test-search.js). */
(function (root) {
  "use strict";

  function norm(s) {
    return (s || "").toString().toLowerCase().trim();
  }

  // A deal matches when every word of the query appears in the title,
  // platform, shop name or category name.
  function matchesQuery(deal, query) {
    var q = norm(query);
    if (!q) return true;
    var hay = [deal.title, deal.platform, deal.shop_name,
      deal.category && deal.category.name, deal.category && deal.category.slug]
      .filter(Boolean).join(" ").toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function matchesBudget(deal, maxBudget) {
    if (maxBudget === null || maxBudget === undefined || maxBudget === "") return true;
    var b = Number(maxBudget);
    if (!isFinite(b) || b < 0) return true; // invalid budget = no filter
    var price = Number(deal.discount_price);
    if (!isFinite(price)) return false;
    return price <= b;
  }

  function filterDeals(deals, query, maxBudget) {
    return (deals || []).filter(function (d) {
      return matchesQuery(d, query) && matchesBudget(d, maxBudget);
    });
  }

  // sort: "discount" = biggest % off first, "price-asc" = cheapest first,
  // "price-desc" = most expensive first. Missing values sink to the end.
  function sortDeals(deals, sort) {
    var list = (deals || []).slice();
    function num(v) {
      if (v === null || v === undefined || v === "") return null;
      var n = Number(v); return isFinite(n) ? n : null;
    }
    // Missing values always sink to the end, in both directions.
    function cmp(a, b, desc) {
      var an = num(a), bn = num(b);
      if (an === null && bn === null) return 0;
      if (an === null) return 1;
      if (bn === null) return -1;
      return desc ? bn - an : an - bn;
    }
    if (sort === "price-asc") {
      list.sort(function (a, b) { return cmp(a.discount_price, b.discount_price, false); });
    } else if (sort === "price-desc") {
      list.sort(function (a, b) { return cmp(a.discount_price, b.discount_price, true); });
    } else { // "discount" default
      list.sort(function (a, b) { return cmp(a.discount_percentage, b.discount_percentage, true); });
    }
    return list;
  }

  // A discount of 90% or more is extreme enough to deserve a visible
  // sanity flag on the card: the list price may be inflated, so the
  // user is warned to check the real price in the store. The numbers
  // themselves are never altered.
  var EXTREME_DISCOUNT_THRESHOLD = 90;
  function isExtremeDiscount(deal) {
    var n = Number(deal && deal.discount_percentage);
    return isFinite(n) && n >= EXTREME_DISCOUNT_THRESHOLD;
  }

  function formatRupiah(n) {
    if (n === null || n === undefined || n === "") return "-";
    var v = Number(n);
    if (!isFinite(v)) return "-";
    return "Rp" + Math.round(v).toLocaleString("id-ID");
  }

  function dealLink(deal) {
    return "https://spillpromo.id/go/" + deal.short_id;
  }

  var api = { matchesQuery: matchesQuery, matchesBudget: matchesBudget,
    filterDeals: filterDeals, sortDeals: sortDeals,
    formatRupiah: formatRupiah, dealLink: dealLink,
    isExtremeDiscount: isExtremeDiscount,
    EXTREME_DISCOUNT_THRESHOLD: EXTREME_DISCOUNT_THRESHOLD };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SpillpromoSearch = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
