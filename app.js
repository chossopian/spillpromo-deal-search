/* Browser wiring for the SpillPromo deal finder.
   Data: data/deals.json (snapshot of real SpillPromo deals, see README).
   No login, no credentials, no external calls at runtime. */
(function () {
  "use strict";

  /* ---- Event counter hook (Connect your app) -------------------------
     Placeholder for the Merry Shipmas event user counter. It is OFF by
     default: EVENTS_ENABLED = false, so no event is ever sent while
     testing or in the local demo. To enable later, set EVENTS_ENABLED
     to true and implement sendEvent() with the real counter endpoint.
     ------------------------------------------------------------------ */
  var EVENTS_ENABLED = false;
  function sendEvent(name, data) {
    if (!EVENTS_ENABLED) return; // counter stays OFF
    // TODO (Connect your app): post { name, ...data } to the counter endpoint.
    if (window.__SHIPMAS_EVENTS__) window.__SHIPMAS_EVENTS__.push({ name: name, data: data });
  }

  var S = window.SpillpromoSearch;
  var allDeals = [];
  var dataMeta = null;

  var els = {
    form: document.getElementById("search-form"),
    q: document.getElementById("q"),
    budget: document.getElementById("budget"),
    sort: document.getElementById("sort"),
    reset: document.getElementById("reset"),
    count: document.getElementById("result-count"),
    results: document.getElementById("results"),
    empty: document.getElementById("empty-state"),
    emptyReset: document.getElementById("empty-reset"),
    error: document.getElementById("error-state"),
    errorMsg: document.getElementById("error-message"),
    retry: document.getElementById("retry"),
    note: document.getElementById("data-note"),
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* The image is the rendered SpillPromo deal card, which already
     contains the shop name, title, prices and discount badge baked
     into the picture. The HTML below it must NOT repeat them (v1 did,
     and testers read it as duplicate rendering). Only facts the image
     does not carry are shown as text: the category, an extreme-
     discount sanity flag when it applies, and the buy button. The
     title stays in the DOM as a visually-hidden heading and as the
     image alt text, so screen readers still get it. Prices and
     discount numbers are never altered. */
  var PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22600%22><rect width=%22600%22 height=%22600%22 fill=%22%23f3e8dc%22/><text x=%22300%22 y=%22300%22 font-size=%2224%22 text-anchor=%22middle%22 fill=%22%23666%22>SpillPromo</text></svg>";
  function cardHtml(d) {
    var img = d.image_url
      ? '<img src="' + esc(d.image_url) + '" alt="' + esc(d.title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + PLACEHOLDER + '\';">'
      : '<img src="' + PLACEHOLDER + '" alt="' + esc(d.title) + '">';
    var cat = d.category && d.category.name ? esc(d.category.name) : "Promo";
    var flag = S.isExtremeDiscount(d)
      ? '<p class="flag-extreme">Diskon ekstrem -' + esc(d.discount_percentage) +
        '% &mdash; cek harga asli di toko sebelum beli.</p>'
      : "";
    return '<article class="card">' + img +
      '<div class="card-body">' +
      '<h2 class="visually-hidden">' + esc(d.title) + "</h2>" +
      '<p class="meta">' + cat + "</p>" +
      flag +
      '<a class="buy" href="' + esc(S.dealLink(d)) + '" target="_blank" rel="noopener">Lihat Deal</a>' +
      "</div></article>";
  }

  function showError(msg) {
    els.error.hidden = false;
    els.empty.hidden = true;
    els.results.innerHTML = "";
    els.count.textContent = "";
    if (msg) els.errorMsg.textContent = msg;
  }

  function runSearch() {
    if (!allDeals.length && !dataMeta) return; // data not loaded yet
    var q = els.q.value;
    var budget = els.budget.value === "" ? null : Number(els.budget.value);
    var found = S.sortDeals(S.filterDeals(allDeals, q, budget), els.sort.value);
    els.error.hidden = true;
    els.empty.hidden = found.length > 0;
    els.results.innerHTML = found.map(cardHtml).join("");
    els.count.textContent = found.length
      ? "Ketemu " + found.length + " deal" + (q ? ' untuk "' + q.trim() + '"' : "") + "."
      : "";
    sendEvent("search", { q: q, budget: budget, results: found.length });
  }

  function resetAll() {
    els.q.value = "";
    els.budget.value = "";
    els.sort.value = "discount";
    runSearch();
    els.q.focus();
  }

  function fmtWib(iso) {
    try {
      return new Date(iso).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
    } catch (e) { return iso; }
  }

  function loadData() {
    els.error.hidden = true;
    els.note.textContent = "Memuat data deal\u2026";
    return fetch("data/deals.json")
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        dataMeta = data;
        allDeals = data.deals || [];
        els.note.textContent = "Data deal asli SpillPromo \u00b7 snapshot " +
          fmtWib(data.fetched_at) + " WIB \u00b7 " + allDeals.length + " deal";
        runSearch();
        sendEvent("page_load", { deals: allDeals.length });
      })
      .catch(function (err) {
        showError("Tidak bisa membaca data deal (" + (err && err.message ? err.message : "gagal") +
          "). Periksa koneksi, lalu coba lagi.");
      });
  }

  els.form.addEventListener("submit", function (e) { e.preventDefault(); runSearch(); });
  els.q.addEventListener("input", runSearch);
  els.budget.addEventListener("input", runSearch);
  els.sort.addEventListener("change", runSearch);
  els.reset.addEventListener("click", resetAll);
  els.emptyReset.addEventListener("click", resetAll);
  els.retry.addEventListener("click", loadData);

  loadData();
})();
