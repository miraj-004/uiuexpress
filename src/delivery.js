import { feeFor } from "./pricing.js";
import { routeFor, routePosition, zoneFor } from "./campus.js";
import { live } from "./orders.js";

// The indoor planner and delivery view share the same graph and estimated walk.
// The second drawing looks north, with the field above the academic building.
const gateXY = [126, 100];
const layout = {
  "82,129": [438, 302],
  "82,91": [438, 348],
  "82,47": [438, 393],
  "210,47": [300, 393],
  "210,91": [300, 348],
  "210,129": [300, 294],
  "344,47": [162, 393],
  "344,91": [162, 348],
  "344,129": [162, 302],
  "210,180": [300, 246],
  "192,180": [250, 246],
  "192,215": [250, 190],
  "357,180": [126, 246],
  "357,307": [126, 100],
};
export function deliveryPath(from, to) {
  const route = routeFor(from, to);
  return { ...route, points: route.points.map((p) => layout[p.join(",")]) };
}
// Approximate campus anchors only. Neither customer information nor room numbers
// are passed to Google. Indoor stops use the same building entrance.
export const building = [23.79784, 90.44987];
export const gate = [23.79965, 90.44878];
export const field = [23.79926, 90.44951];
export function mapPoint([x, y]) {
  if (y >= 294) return building;
  if (x === 250 && y <= 246) {
    const part = Math.max(0, Math.min(1, (246 - y) / 56));
    const plaza = [23.79784 + 48 * 0.00000933, 90.44987 - 50 * 0.00000626];
    return plaza.map((v, i) => v + (field[i] - v) * part);
  }
  if (x === 126 && y === 100) return gate;
  return [23.79784 + (294 - y) * 0.00000933, 90.44987 + (x - 300) * 0.00000626];
}
export function mapsLinks(point, destination) {
  const pair = (p) => p.map((v) => v.toFixed(6)).join(",");
  const start = pair(point),
    end = pair(destination);
  const url = (base, params) => base + "?" + new URLSearchParams(params);
  const root = "https://www.google.com/maps";
  return {
    frame: url(root, { q: start, z: 18, hl: "en", output: "embed" }),
    open: url(root + "/search/", { api: 1, query: start }),
    directions: url(root + "/dir/", {
      api: 1,
      ...(start === end ? {} : { origin: start }),
      destination: end,
      travelmode: "walking",
    }),
  };
}
export function eligible(orders, role, shop) {
  return orders
    .filter(
      (o) =>
        !o.sample &&
        !o.pickup &&
        (live(o) || o.status === "Delivered") &&
        (role === "Student" ||
          role === "Admin" ||
          (role === "Shop Owner" && o.shop === shop) ||
          (role.startsWith("Runner") && o.assigned === role)),
    )
    .sort((a, b) => Number(live(b)) - Number(live(a)) || b.date - a.date);
}
export function deliveryState(order, now, route) {
  const last = order.history.at(-1)?.[1] ?? order.date;
  const started = order.history.find(([s]) => s === "On the Way")?.[1] ?? last;
  const elapsed = Math.max(0, now - started) / 1000;
  const done = order.status === "Delivered";
  const riding = order.status === "On the Way";
  const stage = done
    ? 3
    : ["Picked Up", "On the Way"].includes(order.status)
      ? 2
      : order.status === "Placed"
        ? 0
        : 1;
  const progress = done
    ? 1
    : riding
      ? route.seconds
        ? Math.min(1, elapsed / route.seconds)
        : 1
      : 0;
  const pending = ["Placed", "Accepted", "Preparing"].includes(order.status);
  const cookTime = pending
    ? Math.max(1, ...order.items.map((i) => Number(i.minutes) || 0)) * 60
    : 0;
  const scheduled = order.slot === "ASAP" ? 0 : Number(order.slot) || 0;
  const guess = riding
    ? started + route.seconds * 1000
    : Math.max(
        scheduled,
        (pending ? order.date : last) + (cookTime + route.seconds + 60) * 1000,
      );
  const arrival = done ? last : guess;
  const remaining = Math.max(0, Math.ceil((arrival - now) / 60000));
  const near = riding && progress < 1 && arrival - now < 45000;
  const status = {
    Placed: "Order received",
    Accepted: "Order accepted",
    Preparing: "Preparing your food",
    Ready: "Ready for pickup",
    Assigned: "Runner assigned",
    "Picked Up": "Order picked up",
    "On the Way":
      progress === 1
        ? "Awaiting handoff"
        : near
          ? "Almost there"
          : "On the way",
    Delivered: "Delivered",
  }[order.status];
  // Convert travel time to the share of the drawn route covered.
  let fraction = progress;
  let gpsFrom = mapPoint(route.points[0]);
  let gpsPoint;
  if (route.street) {
    const streetProgress = Math.min(
      1,
      (progress * route.seconds) / route.streetTime,
    );
    const indoorProgress = route.indoor.seconds
      ? Math.max(
          0,
          (progress * route.seconds - route.streetTime) / route.indoor.seconds,
        )
      : 0;
    const length = (pts) =>
      pts
        .slice(1)
        .reduce(
          (a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]),
          0,
        );
    const l = length(route.street),
      d = length(route.indoor.points);
    fraction = (streetProgress * l + indoorProgress * d) / (l + d);
    gpsFrom = route.pin;
    if (streetProgress < 1)
      gpsPoint = routePosition([route.pin, gate], streetProgress);
  }
  const point = routePosition(route.points, fraction);
  return {
    progress: fraction,
    gpsFrom,
    gpsPoint: gpsPoint || mapPoint(point),
    stage,
    arrival,
    remaining,
    status,
    done,
    riding,
    pending,
    point,
    from: route.points[0],
    to: route.points.at(-1),
  };
}

// These examples are ephemeral, independent of wallets, inventory and reports.
export function demoDeliveries(now) {
  return [
    [0, "biryani", "Main Entrance", "On the Way", "Fahim Hasan", 0.47],
    [4, "coldcoffee", "Library Entrance", "Preparing", null, 0],
    [6, "momo", "Football Field", "Assigned", "Nafisa Islam", 0],
  ].map(([shop, image, destination, status, assigned, fraction], i) => {
    const origin = i === 2 ? "Student Lounge" : "Cafeteria";
    const seconds = routeFor(origin, destination).seconds;
    const start = now - Math.round(seconds * fraction) * 1000;
    const date = start - (i === 1 ? 60 : 550) * 1000;
    const items = [
      {
        name: ["Chicken Biryani", "Cold Coffee", "Steamed Momo"][i],
        price: [150, 100, 110][i],
        minutes: 5,
        image,
        qty: 1,
      },
    ];
    return {
      id: "UE-" + (3247 + i),
      origin,
      destination,
      shop,
      status,
      assigned,
      date,
      slot: "ASAP",
      demo: true,
      history: [
        ["Placed", date],
        [status, start],
      ],
      items,
      total: items[0].price + feeFor({ kitchen: i === 2 }),
      fee: feeFor({ kitchen: i === 2 }),
    };
  });
}
export function tripFor(order, shops) {
  if (order.km && order.pin) {
    const indoor = deliveryPath("Main Entrance", zoneFor(order.destination));
    const leg = [[490, 48], [126, 48], gateXY];
    const seconds = Math.ceil(order.km * 240);
    return {
      ...indoor,
      street: leg,
      indoor,
      pin: order.pin,
      streetTime: seconds,
      stops: [order.origin, ...indoor.stops],
      points: [...leg.slice(0, -1), ...indoor.points],
      seconds: seconds + indoor.seconds,
    };
  }
  return deliveryPath(
    zoneFor(order.origin || shops[order.shop].location),
    zoneFor(order.destination),
  );
}

// A quick demo exercises every stage without editing a user's classroom order.
export function playback(order, start, now, route) {
  if (start == null) return { order, now };
  const seconds = Math.max(0, now - start) / 1000;
  const phase =
    seconds < 2
      ? "Placed"
      : seconds < 5
        ? "Preparing"
        : seconds < 7
          ? "Assigned"
          : seconds < 23
            ? "On the Way"
            : "Delivered";
  const fraction = Math.max(0, Math.min(1, (seconds - 7) / 16));
  const departure = now - fraction * route.seconds * 1000;
  const history = [
    ["Placed", start],
    [
      phase,
      phase === "Delivered"
        ? start + 23000
        : phase === "On the Way"
          ? departure
          : start,
    ],
  ];
  return {
    order: {
      ...order,
      history,
      status: phase,
      date: start,
      playingDemo: seconds < 23,
      assigned: seconds < 5 ? null : order.assigned || "Fahim Hasan",
    },
    now,
  };
}
