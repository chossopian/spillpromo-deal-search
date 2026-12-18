/* Offline tests for the deal finder. No network, no credentials.
   Run: node tests/test-search.js
   Uses the real snapshot in data/deals.json (50 real SpillPromo deals). */
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../search.js");

const snap = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "deals.json"), "utf-8"));
const deals = snap.deals;

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("PASS  " + name);
  } catch (e) {
    console.log("FAIL  " + name + " -> " + e.message);
    process.exitCode = 1;
  }
}

test("snapshot has real deals", () => {
  assert.ok(Array.isArray(deals) && deals.length > 0, "no deals in snapshot");
  assert.ok(snap.fetched_at, "snapshot has no fetched_at");
  for (const d of deals) {
    assert.ok(d.short_id && d.title && d.discount_price != null, "deal missing fields: " + JSON.stringify(d).slice(0, 120));
  }
});

// 1. Success case: a normal query finds matching deals.
test("success: query 'sunscreen' finds sunscreen deals", () => {
  const found = S.filterDeals(deals, "sunscreen", null);
  assert.ok(found.length >= 1, "expected at least 1 sunscreen deal");
  assert.ok(found.every((d) => d.title.toLowerCase().includes("sunscreen")),
    "a result does not contain 'sunscreen'");
});

test("success: empty query returns all deals", () => {
  assert.strictEqual(S.filterDeals(deals, "", null).length, deals.length);
});

// 2. Changed input: changing the query or the budget changes the results.
test("changed input: different query gives different results", () => {
  const a = S.filterDeals(deals, "sunscreen", null);
  const b = S.filterDeals(deals, "kalung", null);
  assert.notDeepStrictEqual(
    a.map((d) => d.short_id).sort(), b.map((d) => d.short_id).sort(),
    "two different queries returned identical results");
});

test("changed input: budget filter keeps only deals within budget", () => {
  const budget = 50000;
  const found = S.filterDeals(deals, "", budget);
  assert.ok(found.length >= 1, "expected at least 1 deal under Rp50.000");
  assert.ok(found.length < deals.length, "budget filter removed nothing");
  assert.ok(found.every((d) => d.discount_price <= budget), "a result exceeds the budget");
});

test("changed input: multi-word query requires every word", () => {
  const found = S.filterDeals(deals, "tone up", null);
  assert.ok(found.length >= 1, "expected at least 1 'tone up' deal");
  assert.ok(found.every((d) => {
    const hay = (d.title + " " + (d.category && d.category.name || "")).toLowerCase();
    return hay.includes("tone") && hay.includes("up");
  }), "a result misses one of the query words");
});

// 3. Failure cases.
test("failure: gibberish query returns an empty list (empty state)", () => {
  assert.deepStrictEqual(S.filterDeals(deals, "zzzqqqxxxyyy", null), []);
});

test("failure: tiny budget returns an empty list", () => {
  // Cheapest deal in the current snapshot is Rp99, so one rupiah below
  // that is always empty. (A fixed budget of 100 broke when a Rp99
  // deal entered the snapshot on 18 Dec.)
  const minPrice = Math.min(...deals.map((d) => d.discount_price));
  assert.deepStrictEqual(S.filterDeals(deals, "", minPrice - 1), []);
});

test("failure: invalid budget does not crash and acts as no filter", () => {
  assert.strictEqual(S.filterDeals(deals, "", "not-a-number").length, deals.length);
  assert.strictEqual(S.filterDeals(deals, "", -5).length, deals.length);
});

test("failure: deals with missing prices sink to the end of a sort, no crash", () => {
  const mixed = deals.concat([{ short_id: "nope0001", title: "No price deal", discount_price: null, discount_percentage: null }]);
  const sorted = S.sortDeals(mixed, "discount");
  assert.strictEqual(sorted[sorted.length - 1].short_id, "nope0001");
  assert.strictEqual(S.sortDeals(mixed, "price-asc")[sorted.length - 1].short_id, "nope0001");
});

// 4. Sort correctness.
test("sort: discount desc is non-increasing", () => {
  const sorted = S.sortDeals(deals, "discount");
  for (let i = 1; i < sorted.length; i++) {
    assert.ok((sorted[i - 1].discount_percentage || 0) >= (sorted[i].discount_percentage || 0),
      "discount order broken at index " + i);
  }
});

test("sort: price asc is non-decreasing", () => {
  const sorted = S.sortDeals(deals, "price-asc");
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(sorted[i - 1].discount_price <= sorted[i].discount_price, "price order broken at index " + i);
  }
});

// 5. Formatting and links.
test("format: rupiah formatting", () => {
  assert.strictEqual(S.formatRupiah(125000), "Rp125.000");
  assert.strictEqual(S.formatRupiah(1000), "Rp1.000");
  assert.strictEqual(S.formatRupiah(null), "-");
});

test("links: deal link uses the /go/ short_id", () => {
  assert.strictEqual(S.dealLink(deals[0]), "https://spillpromo.id/go/" + deals[0].short_id);
});

// 6. Extreme-discount sanity flag (v2, feedback @ruizhe).
test("flag: discount >= 90% is extreme, below is not", () => {
  assert.strictEqual(S.isExtremeDiscount({ discount_percentage: 96 }), true);
  assert.strictEqual(S.isExtremeDiscount({ discount_percentage: 90 }), true);
  assert.strictEqual(S.isExtremeDiscount({ discount_percentage: 89 }), false);
  assert.strictEqual(S.isExtremeDiscount({ discount_percentage: null }), false);
  assert.strictEqual(S.isExtremeDiscount({}), false);
});

test("flag: a real -96% deal in the snapshot is flagged, prices untouched", () => {
  // Pinned to a specific deal (ed032ff6) until it rotated out of the
  // snapshot on 18 Dec. Take whichever -96% deal the snapshot holds.
  const d = deals.find((x) => x.discount_percentage === 96);
  assert.ok(d, "no -96% deal in snapshot");
  assert.strictEqual(S.isExtremeDiscount(d), true);
  assert.ok(d.original_price > d.discount_price && d.discount_price > 0, "prices look wrong");
});

test("compare: URL selection restores known unique IDs and caps at three", () => {
  const ids = S.parseCompareIds("?compare=" + deals[0].short_id + "," + deals[1].short_id + "," + deals[0].short_id + ",unknown," + deals[2].short_id, deals);
  assert.deepStrictEqual(ids, [deals[0].short_id, deals[1].short_id, deals[2].short_id]);
  assert.strictEqual(S.compareQuery(ids), "?compare=" + ids.join(","));
});

test("compare: empty selection has no query", () => {
  assert.strictEqual(S.compareQuery([]), "");
});

console.log(`\n${passed} tests passed, ${process.exitCode ? "SOME FAILED" : "all green"}.`);
