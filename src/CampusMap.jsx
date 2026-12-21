import React, { useState, useEffect, useMemo } from "react";
import { Footprints, Play, Pause, RotateCcw, MapPinned } from "lucide-react";
import { zones, runner } from "./data";
import { places, zoneFor, minutes, routePosition, routeFor } from "./campus";
import { useApp, Btn, Field, Sheet } from "./ui";
import "./campus.css";

function Grounds() {
  return (
    <g aria-hidden="true">
      <rect width="420" height="345" fill="#e2efd7" />
      <path fill="#acdcef" d="M0 0H18L16 118Q19 167 29 185L19 250L31 345H0Z" />
      <path d="M23 321H430" stroke="#c5c6bc" strokeWidth="30" />
      <path
        d="M23 321H430"
        stroke="white"
        strokeWidth="2"
        strokeDasharray="10 8"
      />
      <rect x="29" y="12" width="362" height="154" rx="10" fill="#c5c6b5" />
      <rect
        x="29"
        y="8"
        width="362"
        height="154"
        rx="10"
        fill="#fcfaf2"
        stroke="#c9c3ae"
      />
      {[39, 162, 295].map((x, j) => (
        <g key={x}>
          {[18, 104].map((y) => (
            <rect
              key={y}
              x={x}
              y={y}
              width={j === 1 ? 96 : 85}
              height="49"
              rx="5"
              fill="#ecdfc8"
              stroke="#dfceb2"
            />
          ))}
        </g>
      ))}
      <path
        d="M82 47V129M82 91H344M210 46V129M344 47V129"
        stroke="#fff"
        strokeWidth="17"
        fill="none"
      />
      <path
        d="M210 157V180H357V307M210 180H47V298H357M192 180V215"
        stroke="#fffaf0"
        strokeWidth="13"
        fill="none"
        strokeLinejoin="round"
      />
      <rect x="70" y="202" width="244" height="86" fill="#82bd78" rx="5" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={73 + i * 40}
          y="204"
          width="20"
          height="82"
          fill="#76b46c"
        />
      ))}
      <g stroke="white" fill="none" opacity=".9">
        <rect x="77" y="208" width="230" height="74" />
        <circle cx="192" cy="245" r="17" />
        <path d="M192 208V282M77 222H103V268H77M307 222H281V268H307" />
      </g>
      {[
        [41, 186],
        [58, 190],
        [46, 221],
        [47, 273],
        [336, 211],
        [337, 248],
        [336, 280],
        [385, 187],
        [388, 230],
        [383, 275],
        [404, 208],
        [399, 254],
        [145, 174],
        [271, 172],
        [405, 68],
        [404, 118],
      ].map(([x, y]) => (
        <g key={x + "-" + y}>
          <circle cx={x + 2} cy={y + 3} r="9" fill="#478753" />
          <circle cx={x} cy={y} r="8" fill="#67a566" />
          <circle cx={x - 2} cy={y - 2} r="4" fill="#8fc77b" />
        </g>
      ))}
      <g fill="#5b655d" fontSize="11" fontWeight="800" textAnchor="middle">
        <text x="125" y="335">
          CAMPUS APPROACH
        </text>
        <text x="192" y="269" fill="#224e32">
          FOOTBALL FIELD
        </text>
        <text x="146" y="144" fill="#bc4e00">
          UIU
        </text>
      </g>
    </g>
  );
}
function MapView({ from, to, order, onSelect }) {
  const route = useMemo(() => routeFor(from, to), [from, to]);
  const [now, tick] = useState(Date.now),
    [preview, setPreview] = useState(null);
  const [focus, inspect] = useState(null);
  const start = order?.history.find(([s]) => s === "On the Way")?.[1];
  const active = order?.status === "On the Way" && !!start;
  const duration = Math.max(1, route.seconds) * 1000;
  const elapsed = preview
    ? preview.offset + (preview.since ? now - preview.since : 0)
    : 0;
  const progress = preview
    ? Math.min(1, elapsed / 12000)
    : order?.status === "Delivered"
      ? 1
      : active
        ? Math.min(1, (now - start) / duration)
        : 0;
  useEffect(() => {
    if (!route.seconds || progress >= 1 || !(preview ? preview.since : active))
      return;
    const handle = setInterval(() => tick(Date.now()), preview ? 40 : 160);
    return () => clearInterval(handle);
  }, [active, preview, progress >= 1, route]);
  function play() {
    let t = Date.now();
    tick(t);
    setPreview({ since: t, offset: progress >= 1 ? 0 : elapsed });
  }
  function choose(name) {
    if (onSelect) onSelect(name);
    else inspect(name);
  }
  const [x, y] = routePosition(route.points, progress);
  const remaining = Math.ceil((1 - progress) * route.seconds);
  const hint = preview
    ? progress >= 1
      ? "Preview complete"
      : preview.since
        ? "12-second preview"
        : "Preview paused"
    : active
      ? remaining
        ? "About " + minutes(remaining) + " left"
        : "At destination · awaiting handoff"
      : order?.status === "Delivered"
        ? "Handed over"
        : minutes(route.seconds) + (route.seconds ? " walk" : "");
  return (
    <div className="campus">
      <div className="line">
        <strong>
          <Footprints size={17} />{" "}
          {preview
            ? "Route preview"
            : active
              ? "Runner en route"
              : "Campus route"}
        </strong>
        <b>{hint}</b>
      </div>
      <svg
        viewBox="0 0 420 345"
        aria-label="Illustrated UIU campus with selectable landmarks"
      >
        <Grounds />
        <polyline
          points={route.points.join(" ")}
          fill="none"
          stroke="white"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <polyline
          points={route.points.join(" ")}
          fill="none"
          stroke="#f47616"
          strokeWidth="5"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
        <polyline
          points={route.points.join(" ")}
          pathLength="100"
          strokeDasharray={progress * 100 + " 101"}
          strokeWidth="5"
          fill="none"
          stroke="#974001"
          strokeLinejoin="round"
        />
        {Object.entries(places).map(([name, [cx, cy, label]]) => {
          let color =
            name === to ? "#10694c" : name === from ? "#b74700" : "#383d40";
          let ty = cy === 47 ? cy - 14 : cy + 16,
            w = label.length * 7.4 + 14;
          return (
            <g
              key={name}
              role="button"
              tabIndex="0"
              aria-label={name}
              onClick={() => choose(name)}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  choose(name);
                }
              }}
              className="mapPin"
            >
              <circle
                cx={cx}
                cy={cy}
                r="9"
                stroke="white"
                strokeWidth="3"
                fill={color}
              />
              <rect
                x={cx - w / 2}
                y={ty - 10}
                rx="6"
                width={w}
                height="20"
                fill={color}
              />
              <text
                x={cx}
                y={ty + 4}
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill="white"
              >
                {label}
              </text>
            </g>
          );
        })}
        {(preview || active || order?.assigned) && (
          <g transform={"translate(" + x + " " + y + ")"} pointerEvents="none">
            <circle r="17" fill="#ff8b24" opacity=".26" />
            <circle r="12" fill="#ff7900" stroke="white" strokeWidth="2" />
            <g
              stroke="#40250c"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            >
              <circle cx="2" cy="-6" r="1.4" fill="#40250c" />
              <path d="M-6 -1L0 -3L5 0L7 -2M0 -3L-2 2L3 4L4 8M-2 2L-7 6" />
            </g>
          </g>
        )}
      </svg>
      <div className="journey">
        <span>{from}</span> → <span>{order?.destination || to}</span>
      </div>
      {focus && (
        <small>
          {focus} ·{" "}
          {route.stops.includes(focus) ? "On this route" : "Outside this route"}
        </small>
      )}
      {route.seconds > 0 && (
        <>
          <div className="line">
            <button
              className="link"
              onClick={
                preview?.since && progress < 1
                  ? () => setPreview({ offset: elapsed, since: 0 })
                  : play
              }
            >
              {preview?.since && progress < 1 ? (
                <Pause size={16} />
              ) : progress >= 1 ? (
                <RotateCcw size={16} />
              ) : (
                <Play size={16} />
              )}
              {preview?.since && progress < 1
                ? "Pause"
                : progress >= 1
                  ? "Replay route"
                  : preview
                    ? "Resume"
                    : "Preview walk"}
            </button>
            {preview && (
              <button
                className="link"
                onClick={() => {
                  tick(Date.now());
                  setPreview(null);
                }}
              >
                Exit preview
              </button>
            )}
          </div>
          {preview && (
            <input
              aria-label="Scrub route"
              type="range"
              min="0"
              max="12000"
              value={Math.round(progress * 12000)}
              onChange={(e) =>
                setPreview({ offset: +e.target.value, since: 0 })
              }
            />
          )}
        </>
      )}
      <small>Simulated position · Approximate paths and walking times</small>
    </div>
  );
}
export function CampusPlanner() {
  let { location, setLocation, modal } = useApp();
  const [to, dest] = useState(location),
    [from, origin] = useState("Cafeteria");
  return (
    <Sheet title="UIU campus map">
      <div className="mapFields">
        <Field
          label="Start"
          options={zones}
          value={from}
          onChange={(e) => origin(e.target.value)}
        />
        <Field
          label="Deliver to"
          options={zones}
          value={to}
          onChange={(e) => dest(e.target.value)}
        />
      </div>
      <MapView key={from + to} from={from} to={to} onSelect={dest} />
      <Btn
        onClick={() => {
          setLocation(to);
          modal(null);
        }}
      >
        <MapPinned size={19} />
        Deliver to {to}
      </Btn>
    </Sheet>
  );
}
export function OrderMap({ order }) {
  const { db } = useApp();
  if (order.km && !order.pickup)
    return (
      <p>
        {order.origin} → Main Entrance
        {order.destination !== "Main Entrance" ? " → " + order.destination : ""}{" "}
        · ~{order.km} km to UIU
      </p>
    );
  const from = zoneFor(order.origin || db.shops[order.shop].location),
    to = zoneFor(order.destination);
  return (
    <MapView key={order.id + order.status} from={from} to={to} order={order} />
  );
}
