import test from "node:test";
import assert from "node:assert/strict";
import { seed, owner, runner, student } from "../src/data.js";
import { place, transition, bootstrap } from "../src/orders.js";
function setup() {
  const db = bootstrap(seed);
  db.cart = [
    { id: 0, price: 160, qty: 1 },
    { id: 1, price: 20, qty: 1 },
  ];
  return db;
}
function prepare(db, id) {
  for (let stage of ["Accepted", "Preparing", "Ready"])
    transition(db, id, stage, owner);
}
test("Wallet, queue, runner exclusivity and single payment", () => {
  const db = setup(),
    id = place(db, { method: "Wallet" });
  assert.equal(id, "UE-042");
  assert.equal(db.balance, 820);
  assert.throws(() => place(db, {}));
  prepare(db, id);
  transition(db, id, "Assigned", runner);
  assert.throws(() => transition(db, id, "Assigned", "Runner 2"));
  assert.throws(() => transition(db, id, "Picked Up", "Runner 2"));
  for (const stage of ["Picked Up", "On the Way", "Delivered"])
    transition(db, id, stage, runner);
  assert.throws(() => transition(db, id, "Delivered", runner));
  assert.equal(db.ledger.filter((t) => t.user === runner).length, 1);
  assert.equal(db.ledger[0].amount, 15);
});
test("Cash pickup and handover", () => {
  const db = setup(),
    id = place(db, { method: "Cash", pickup: true });
  prepare(db, id);
  transition(db, id, "Collected", owner);
  assert.equal(db.orders[0].total, 180);
  assert.equal(db.balance, 1000);
});
for (const state of ["Rejected", "Cancelled"])
  test(state + " restores stock and balance once", () => {
    const db = setup(),
      id = place(db, { method: "Wallet" });
    const actor = state === "Rejected" ? owner : student;
    transition(db, id, state, actor);
    assert.throws(() => transition(db, id, state, actor));
    assert.equal(db.balance, 1000);
    assert.equal(db.items[0].stock, 40);
  });
for (let condition of ["stock", "funds", "expired", "price"])
  test("Reject invalid checkout: " + condition, () => {
    const d = setup();
    if (condition === "funds") d.balance = 1;
    if (condition === "stock") d.items[1].stock = 0;
    if (condition === "expired") d.items[1].deadline = "2020-01-01T00:00";
    if (condition === "price") d.items[1].price = 30;
    assert.throws(() => place(d, { method: "Wallet" }));
    assert.equal(d.ledger.length, 0);
    assert.equal(d.items[0].stock, 40);
  });
