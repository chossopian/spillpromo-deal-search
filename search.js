/* Pure search helpers for the SpillPromo deal finder.
   No DOM, no network, no credentials. Covered by tests/test-search.js.
   Shared by the browser (app.js) and the offline tests. */
(function (root) {
  "use strict";

  function normalise(value) {
    return String(value == null ? "" : value).toLowerCase().trim();
  }
  function words(q) {
    return normalise(q).split(/\s+/).filter(Boolean);
  }
  function filterDeals(deals, q, budget) {
    var queryWords = words(q);
    var max = budget == null || budget === "" || Number.isNaN(Number(budget)) || Number(budget) < 0
      ? null
      : Number(budget);
    return deals.filter(function (d) {
      if (max != null && (d.discount_price == null || d.discount_price > max)) return false;
      if (!queryWords.length) return true;
      // v2 scope: match title, platform, shop name and category name/slug.
      var hay = [d.title, d.platform, d.shop_name,
        d.category && d.category.name, d.category && d.category.slug]
        .filter(Boolean).join(" ").toLowerCase();
      return queryWords.every(function (w) { return hay.includes(w); });
    });
  }
  function sortDeals(deals, mode) {
    var list = deals.slice();
    if (mode === "price-asc") {
      list.sort(function (a, b) { return (a.discount_price ?? Infinity) - (b.discount_price ?? Infinity); });
    } else if (mode === "price-desc") {
      list.sort(function (a, b) { return (b.discount_price ?? -Infinity) - (a.discount_price ?? -Infinity); });
    } else {
      list.sort(function (a, b) { return (b.discount_percentage || 0) - (a.discount_percentage || 0); });
    }
    return list;
  }
  function formatRupiah(n) {
    if (n == null || Number.isNaN(Number(n))) return "-";
    return "Rp" + Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function dealLink(d) {
    return "https://spillpromo.id/go/" + d.short_id;
  }
  function isExtremeDiscount(d) {
    return d && d.discount_percentage != null && d.discount_percentage >= 90;
  }
  function parseCompareIds(rawQuery, deals) {
    var ids = [];
    try {
      var params = new URLSearchParams(rawQuery || "");
      var raw = params.get("compare") || "";
      ids = raw.split(",").map(function (part) { return part.trim(); }).filter(Boolean);
    } catch (e) {
      ids = [];
    }
    var known = new Set(deals.map(function (d) { return String(d.short_id); }));
    var unique = [];
    ids.forEach(function (id) {
      if (unique.indexOf(id) === -1) unique.push(id);
    });
    // Review fix (Wowo): drop unknown IDs before capping at 3, so an
    // unknown ID early in the list cannot eat a real deal's slot.
    return unique.filter(function (id) { return known.has(id); }).slice(0, 3);
  }
  function compareQuery(ids) {
    return ids.length ? "?compare=" + ids.join(",") : "";
  }
  var api = {
    filterDeals: filterDeals,
    sortDeals: sortDeals,
    formatRupiah: formatRupiah,
    dealLink: dealLink,
    isExtremeDiscount: isExtremeDiscount,
    parseCompareIds: parseCompareIds,
    compareQuery: compareQuery,
  };
  // Review fix (Wowo): Shelled's version assigned straight to window,
  // which throws under Node and breaks tests/test-search.js. Restore
  // the v2 dual-environment export.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SpillpromoSearch = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
