import { test } from "node:test";
import assert from "node:assert/strict";
import { zones, seed } from "../src/data.js";
import {
  deliveryPath,
  deliveryState,
  demoDeliveries,
  tripFor,
  mapPoint,
  mapsLinks,
  eligible,
  building,
  gate,
} from "../src/delivery.js";
const t = 1900000000000;
const [riding, preparing, assigned] = demoDeliveries(t);
const route = tripFor(riding, seed().shops);
test("All campus routes have finite coordinates, including same-stop deliveries", () => {
  for (const a of zones)
    for (const b of zones) {
      const trip = deliveryPath(a, b);
      assert.ok(
        trip.points.every(
          (p) => p?.length === 2 && mapPoint(p).every(Number.isFinite),
        ),
      );
      const s = deliveryState(riding, t, trip);
      assert.ok(s.point.every(Number.isFinite));
      if (a === b) assert.equal(s.progress, 1);
    }
});
test("Google Maps receives campus coordinates and walking mode only", () => {
  assert.deepEqual(mapPoint(route.points[0]), building);
  assert.deepEqual(mapPoint(route.points.at(-1)), gate);
  const url = mapsLinks(building, gate);
  assert.equal(new URL(url.frame).hostname, "www.google.com");
  const params = new URL(url.directions).searchParams;
  assert.equal(params.get("travelmode"), "walking");
  assert.equal(params.get("api"), "1");
  assert.ok(
    !new URL(mapsLinks(building, building).directions).searchParams.has(
      "origin",
    ),
  );
});
test("The marker never confirms a handoff", () => {
  const first = deliveryState(riding, t, route),
    end = deliveryState(riding, t + 600000, route);
  assert.ok(first.progress > 0 && first.progress < 1);
  assert.equal(end.progress, 1);
  assert.equal(end.status, "Awaiting handoff");
  assert.equal(end.done, false);
  assert.equal(
    deliveryState({ ...riding, status: "Delivered" }, t, route).stage,
    3,
  );
  assert.equal(deliveryState(assigned, t, route).progress, 0);
  assert.equal(
    deliveryState({ ...preparing, slot: String(t + 3600000) }, t, route)
      .arrival,
    t + 3600000,
  );
});
test("Guests see no private trips, while simulated participants see their own deliveries", () => {
  const orders = [
    { ...riding, assigned: "Runner" },
    preparing,
    { ...preparing, pickup: true },
    { ...assigned, status: "Rejected" },
    { ...assigned, sample: true },
  ];
  assert.equal(eligible(orders, "Student").length, 2);
  assert.equal(eligible(orders, "Runner").length, 1);
  assert.equal(eligible(orders, "Runner 2").length, 0);
  assert.equal(eligible(orders, "Guest").length, 0);
  assert.equal(eligible(orders, "Shop Owner", 4).length, 1);
});

import { playback } from "../src/delivery.js";
import { bootstrap, place, transition } from "../src/orders.js";
test("Demo goes from the kitchen to the field without touching the order store", () => {
  const before = JSON.stringify(riding);
  for (const [offset, stage] of [
    [0, 0],
    [2500, 1],
    [6100, 1],
    [7300, 2],
    [20200, 2],
    [23000, 3],
  ]) {
    const now = t + offset;
    const { order } = playback(riding, t, now, route);
    assert.equal(deliveryState(order, now, route).stage, stage);
  }
  assert.equal(JSON.stringify(riding), before);
});
test("Created orders sync stage, route and ETA through pickup and handover", () => {
  const db = bootstrap(seed);
  db.cart = [{ id: 0, price: 160, qty: 1 }];
  const id = place(db, {
    method: "Cash",
    slot: "ASAP",
    destination: "Main Entrance",
  });
  const order = eligible(db.orders, "Student")[0];
  assert.equal(order.id, id);
  const path = tripFor(order, db.shops);
  for (const stage of ["Accepted", "Preparing", "Ready"])
    transition(db, id, stage, "Shop Owner");
  assert.equal(eligible(db.orders, "Runner").length, 0);
  for (const stage of ["Assigned", "Picked Up", "On the Way"])
    transition(db, id, stage, "Runner");
  assert.equal(eligible(db.orders, "Runner")[0].id, id);
  const leave = order.history.at(-1)[1];
  const halfway = deliveryState(order, leave + 500 * path.seconds, path);
  assert.equal(halfway.progress, 0.5);
  assert.equal(halfway.arrival, leave + 1000 * path.seconds);
  transition(db, id, "Delivered", "Runner");
  assert.equal(deliveryState(order, Date.now(), path).stage, 3);
});
