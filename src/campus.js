import { zones } from "./data.js";
// Diagram coordinates are independent of the illustrative walking times.
// Each branch joins the lobby. Indoor paths represent corridors across levels.
export const places = {
  Cafeteria: [82, 129, "Cafeteria"],
  "Student Lounge": [82, 47, "Lounge"],
  "Department Office Area": [210, 47, "Offices"],
  Classroom: [344, 47, "Classrooms"],
  "Library Entrance": [344, 129, "Library"],
  "Academic Building Lobby": [210, 129, "Lobby"],
  "Football Field": [192, 215, "Field"],
  "Main Entrance": [357, 307, "Main gate"],
};
const nodes = {
  ...places,
  west: [82, 91],
  center: [210, 91],
  east: [344, 91],
  plaza: [210, 180],
};
const links = [
  ["Cafeteria", "west", 15, []],
  ["Student Lounge", "west", 18, []],
  ["west", "center", 40, []],
  ["center", "east", 41, []],
  ["Department Office Area", "center", 22, []],
  ["Classroom", "east", 24, []],
  ["Library Entrance", "east", 45, []],
  ["Academic Building Lobby", "center", 12, []],
  ["Academic Building Lobby", "plaza", 20, []],
  ["plaza", "Football Field", 35, [[192, 180]]],
  ["plaza", "Main Entrance", 135, [[357, 180]]],
];
export function zoneFor(label = "") {
  return (
    zones.find((z) => label.trim() === z || label.startsWith(z + " ")) ||
    "Academic Building Lobby"
  );
}
export function routeFor(origin, destination) {
  const from = zoneFor(origin),
    to = zoneFor(destination);
  const queue = [
    { at: from, seconds: 0, points: [places[from].slice(0, 2)], stops: [from] },
  ];
  const visited = new Set();
  while (queue.length) {
    queue.sort((a, b) => a.seconds - b.seconds);
    const path = queue.shift();
    if (path.at === to) return path;
    if (visited.has(path.at)) continue;
    visited.add(path.at);
    for (const [a, b, duration, turns] of links) {
      if (path.at !== a && path.at !== b) continue;
      const next = path.at === a ? b : a;
      if (visited.has(next)) continue;
      queue.push({
        at: next,
        seconds: path.seconds + duration,
        stops: places[next] ? [...path.stops, next] : path.stops,
        points: [
          ...path.points,
          ...(a === path.at ? turns : [...turns].reverse()),
          nodes[next].slice(0, 2),
        ],
      });
    }
  }
}
export const minutes = (seconds) =>
  seconds === 0 ? "Same stop" : Math.ceil(seconds / 60) + " min";
export function routePosition(points, fraction) {
  if (fraction >= 1) return points.at(-1);
  if (fraction <= 0) return points[0];
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let remaining =
    lengths.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, fraction));
  for (const [i, len] of lengths.entries()) {
    if (len > 0 && remaining <= len)
      return points[i].map(
        (value, k) => value + ((points[i + 1][k] - value) * remaining) / len,
      );
    remaining -= len;
  }
  return points.at(-1);
}
