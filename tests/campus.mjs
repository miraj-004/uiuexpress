import test from "node:test";
import assert from "node:assert/strict";
import { zones } from "../src/data.js";
import { places, routeFor, routePosition } from "../src/campus.js";
test("Every pickup and delivery pair has a reversible timed path", () => {
  for (const a of zones)
    for (const b of zones) {
      const path = routeFor(a, b);
      assert.equal(path.seconds, routeFor(b, a).seconds);
      assert.equal(path.seconds === 0, a === b);
      assert.deepEqual(routePosition(path.points, 0), places[a].slice(0, 2));
      assert.deepEqual(routePosition(path.points, 1), places[b].slice(0, 2));
      for (let n = 0; n <= 100; n++)
        assert.ok(routePosition(path.points, n / 100).every(Number.isFinite));
    }
});
test("Room labels match the classroom marker", () =>
  assert.equal(routeFor("Cafeteria", "Classroom 412").at, "Classroom"));
