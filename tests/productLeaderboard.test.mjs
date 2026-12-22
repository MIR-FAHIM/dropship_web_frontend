import test from "node:test";
import assert from "node:assert/strict";
import { buildLeaderboardRows, filterLeaderboardRows, formatLeaderboardRange, getPreviousDateRange } from "../src/utils/productLeaderboard.utils.js";

const item = (product_id, rank, total_clicks, name = `P${product_id}`) => ({ product_id, rank, total_clicks, product: { name, sku: `p${product_id}v1` } });

test("previous range has the same length and ends the day before", () => {
  assert.deepEqual(getPreviousDateRange({ start_date: "2026-12-16", end_date: "2026-12-22" }), { start_date: "2026-12-09", end_date: "2026-12-15" });
  assert.deepEqual(getPreviousDateRange({ start_date: "2027-01-01", end_date: "2027-01-01" }), { start_date: "2026-12-31", end_date: "2026-12-31" });
  assert.equal(getPreviousDateRange({}), null);
});

test("range label", () => {
  assert.equal(formatLeaderboardRange({}), "All Time");
  assert.equal(formatLeaderboardRange({ start_date: "2026-12-22", end_date: "2026-12-22" }), "22 Dec 2026");
});

test("rows carry movement and percent of the leader", () => {
  const rows = buildLeaderboardRows([item(1, 1, 80), item(2, 2, 40), item(3, 3, 20)], [item(2, 1, 9), item(1, 4, 2)]);
  assert.deepEqual(rows.map((row) => row.movement), [3, -1, "new"]);
  assert.deepEqual(rows.map((row) => row.percent), [100, 50, 25]);
});

test("no movement without a previous period, and deleted products survive", () => {
  for (const previous of [null, []]) assert.equal(buildLeaderboardRows([item(1, 1, 5)], previous)[0].movement, null);
  const [row] = buildLeaderboardRows([{ product_id: 9, product: null, total_clicks: 0 }]);
  assert.deepEqual([row.rank, row.percent, row.product], [1, 0, null]);
  assert.equal(filterLeaderboardRows([row], { search: "x" }).length, 0);
});

test("filters by name, SKU, rising and new", () => {
  const rows = buildLeaderboardRows([item(1, 1, 80, "Neck Heater"), item(2, 2, 40, "Torch"), item(3, 3, 20, "Lamp")], [item(2, 1, 9), item(1, 2, 2)]);
  const ids = (options) => filterLeaderboardRows(rows, options).map((row) => row.id);
  assert.deepEqual(ids({ search: " heater " }), [1]);
  assert.deepEqual(ids({ search: "P2V1" }), [2]);
  assert.deepEqual(ids({ view: "rising" }), [1]);
  assert.deepEqual(ids({ view: "new" }), [3]);
});
