import test from "node:test";
import assert from "node:assert/strict";
import { feeFor, rewardFor, ensureNearby } from "../src/pricing.js";
import { seed } from "../src/data.js";
import { place } from "../src/orders.js";
import { tripFor, deliveryState, gate, building } from "../src/delivery.js";
test("Canteens, kitchens, distance steps and free pickup", () => {
  const d = seed();
  assert.deepEqual(
    d.shops.slice(0, 5).map((s) => feeFor(s)),
    [0, 0, 0, 0, 0],
  );
  assert.equal(feeFor(d.shops[6]), 15);
  assert.deepEqual(
    [0.1, 0.8, 1, 1.1, 3.9, 4.8, 5, 8].map((km) => feeFor({ km })),
    [5, 5, 5, 10, 20, 25, 25, 25],
  );
  for (const shop of d.shops) assert.equal(feeFor(shop, true), 0);
  assert.equal(rewardFor({ pickup: true }), 0);
});
test("Cart, fee, seller share and simulated runner rewards stay independent", () => {
  for (const [id, fee] of [
    [0, 0],
    [12, 5],
    [13, 5],
    [14, 20],
    [15, 25],
  ]) {
    const d = seed(),
      item = d.items.find((i) => i.shop === id);
    d.cart = [{ ...item, qty: 2 }];
    place(d, { method: "Wallet", destination: "Library Entrance" });
    const o = d.orders[0];
    assert.equal(o.fee, fee);
    assert.equal(o.total, item.price * 2 + fee);
    assert.equal(d.balance, 1000 - o.total);
    assert.equal(rewardFor(o), 15);
    if (!id) continue;
    const r = tripFor(o, d.shops);
    o.status = "On the Way";
    o.history.push([o.status, o.date]);
    const state = (s) => deliveryState(o, o.date + s * 1000, r);
    assert.deepEqual(state(0).gpsPoint, d.shops[id].pin);
    assert.deepEqual(state(r.streetTime).gpsPoint, gate);
    assert.deepEqual(state(r.seconds).gpsPoint, building);
  }
});
test("A browser upgrade preserves a custom shop and existing order", () => {
  const d = seed();
  delete d.pricingVersion;
  d.shops.length = 12;
  d.items = d.items.filter((x) => x.shop < 12);
  d.shops.push({ id: 12, name: "Test" });
  d.orders.push({ shop: 0, total: 165, fee: 15 });
  ensureNearby(ensureNearby(d));
  assert.equal(d.shops.length, 17);
  assert.equal(d.shops[12].name, "Test");
  assert.equal(d.orders[0].total, 165);
});
