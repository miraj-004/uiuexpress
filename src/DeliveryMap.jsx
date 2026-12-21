import React, { memo, useEffect, useState, useRef } from "react";
import {
  LocateFixed,
  MapPin,
  Store,
  Maximize2,
  Navigation,
  RefreshCw,
  ExternalLink,
  WifiOff,
} from "lucide-react";
import { mapPoint, mapsLinks } from "./delivery";
import { routePosition } from "./campus";

const road =
  "M-80 26 L205 -3 340 3 690 -29 M80 -75L87 94 111 230 138 455 M-100 158L94 143 M-40 361 L127 340 M-90 278L114 246H488 M485 -40L480 176 488 254 497 460 M612 -90L630 99 708 190 M545 145L734 127 M550 310L737 283 M592 296L622 520 M126 445L495 445 731 436 M-100 466L142 445";
const sideStreets =
  "M-30 58L80 50 M27 50L42 151 M24 259L54 453 M-54 406L133 388 M87 100H480 M126 100 V246 M250 190V246 M300 246V393 M162 302V393 M438 302V393 M162 348H438 M126 279H487 M407 99V246 M438 101L438 247 M555 236L749 215 M575 0L580 140 M635 144L665 285 M539 375L724 360 M-32 318L129 291";
const BaseMap = memo(function BaseMap() {
  return (
    <g aria-hidden="true">
      <rect x="-600" y="-400" width="1800" height="1400" fill="var(--ground)" />
      <g fill="var(--block)">
        {Array.from({ length: 18 }, (_, row) =>
          Array.from({ length: 22 }, (_, col) => {
            const x = col * 55 - 300,
              y = row * 43 - 160;
            if (x > 42 && x < 550 && y > -10 && y < 450) return null;
            return (
              <rect
                key={col}
                x={x}
                y={y}
                width={col % 3 === 0 ? 44 : 36}
                height={row % 2 ? 29 : 32}
                rx="3"
                transform={"rotate(-7 " + x + " " + y + ")"}
              />
            );
          }),
        )}
      </g>
      <path
        d="M518 -220 Q494 10 527 136T524 333Q497 413 563 550 L592 552Q522 415 553 339T555 136Q525 26 556 -220"
        fill="var(--water)"
      />
      <path d="M107 48L467 27L473 253H133Z" fill="var(--park)" />
      <g fill="var(--building)">
        {[147, 223, 316, 390].map((x) => (
          <g key={x}>
            <rect x={x} y="290" width="66" height="119" rx="6" />
            <rect
              x={x + 7}
              y="296"
              width="52"
              height="107"
              rx="4"
              fill="var(--roof)"
            />
          </g>
        ))}
        <path d="M362 66h90v20h-90zM157 62h71v19h-71zM416 138h48v22h-48zM416 187h48v29h-48z" />
      </g>
      <g
        fill="none"
        strokeWidth="18"
        stroke="var(--street)"
        strokeLinejoin="round"
      >
        <path d={road} />
        <path d={sideStreets} strokeWidth="9" />
      </g>
      <path d="M-100 42L760 -25" stroke="var(--street)" strokeWidth="31" />
      <path d="M-100 42L760 -25" stroke="var(--ground)" strokeWidth="2" />
      <g transform="translate(162 120)">
        <rect width="217" height="105" rx="6" fill="var(--grass)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={10 + i * 41}
            y="7"
            width="20"
            height="91"
            fill="white"
            opacity=".09"
          />
        ))}
        <g fill="none" stroke="white" strokeWidth="1.8" opacity=".75">
          <rect x="10" y="8" width="197" height="89" />
          <circle cx="108" cy="52" r="17" />
          <path d="M108 8V97M10 27H37V78H10M207 27H180V78H207M10 42H20V63H10M207 42H197V63H207" />
        </g>
      </g>
      {[
        [141, 122, 5, 0, 21],
        [392, 114, 6, 0, 22],
        [454, 118, 6, 0, 22],
        [152, 264, 14, 23, 0],
        [156, 425, 13, 24, 0],
        [147, 88, 8, 25, 0],
        [509, 28, 8, 2, 21],
        [55, 188, 4, 4, 19],
        [594, 219, 6, 15, -1],
      ].map(([x, y, n, dx, dy], j) => (
        <g key={j}>
          {Array.from({ length: n }, (_, i) => (
            <g
              key={i}
              transform={"translate(" + (x + i * dx) + " " + (y + i * dy) + ")"}
            >
              <circle
                r={6 + (i % 3)}
                cx={1}
                cy={3}
                fill="var(--leaf)"
                opacity=".3"
              />
              <circle r={6 + (i % 3)} fill="var(--leaf)" />
              <circle r="4" cx="-2" cy="-2" fill="white" opacity=".19" />
            </g>
          ))}
        </g>
      ))}
      <g
        textAnchor="middle"
        fontWeight="700"
        fontSize="16"
        fill="var(--landmark)"
      >
        <text x="281" y="163" fill="var(--fieldLabel)" fontSize="18">
          UIU Field
        </text>
        <text x="300" y="58" fontSize="17">
          Madani Avenue
        </text>
        <text x="540" y="183" transform="rotate(81 540 183)" fontWeight="600">
          Canal
        </text>
      </g>
    </g>
  );
});
function Pin({ point, pickup }) {
  const Icon = pickup ? Store : MapPin;
  return (
    <g transform={"translate(" + point.join(" ") + ")"} className="dPin">
      <circle r="7" cy="1" fill="#422715" opacity=".17" />
      <path
        d="M0 0C-3 -5 -22 -22 -22 -35 A22 22 0 1 1 22 -35 C22 -22 3 -5 0 0"
        fill={pickup ? "#292520" : "#eb6100"}
        stroke="#fff"
        strokeWidth="3"
      />
      <Icon color="white" size="23" x="-11.5" y="-46" strokeWidth="2.4" />
    </g>
  );
}
function Scooter({ point, left }) {
  return (
    <g transform={"translate(" + point.join(" ") + ")"}>
      <circle className="trackerHalo" r="38" fill="#ff781a" opacity=".24" />
      <circle
        className="dPin"
        r="27"
        fill="white"
        stroke="#ff7219"
        strokeWidth="2.6"
      />
      <g
        transform={left ? "scale(-1 1)" : ""}
        stroke="#322519"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <circle cx="-12" cy="11" r="5" fill="#302a29" />
        <circle cx="14" cy="11" r="5" fill="#302a29" />
        <circle cx="-12" cy="11" r="2" fill="#fff" />
        <circle cx="14" cy="11" r="2" fill="#fff" />
        <path
          d="M-20 8Q-18 0 -11 0H-3L1 6H6L10 -5L14 -4L14 2Q20 3 20 8H10L6 11H-3L-6 8Z"
          fill="#ff7609"
        />
        <path d="M-10 0L1 0L6 2L4 7H0L2 4L-6 3Z" fill="#313542" />
        <path
          d="M-10 -1L-7 -10Q-4 -13 0 -11L5 -6H10V-4H3L-2 -7L-3 -1Z"
          fill="#f85d05"
        />
        <rect x="-19" y="-11" width="10" height="10" rx="2" fill="#ff9227" />
        <path d="M-1 -16H4V-11L1 -9L-3 -13" fill="#ffcf92" />
        <path d="M-6 -13A5.7 5.7 0 1 1 5 -16L0 -15L-1 -12Z" fill="#ff7614" />
        <path d="M-17 -7H-13M12 -3L15 -3" stroke="#fff" />
      </g>
    </g>
  );
}
export function IllustratedRoute({ route, state, assigned }) {
  const ref = useRef(null),
    [ratio, setRatio] = useState(1.3),
    [focus, setFocus] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setRatio(width / height);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const { progress, from, to, point, done } = state;
  const show = assigned && !done && route.seconds > 0;
  const pointTo = routePosition(route.points, Math.min(1, progress + 0.032));
  const w = Math.max(focus ? 240 : 530, (focus ? 228 : 466) * ratio),
    h = w / ratio;
  const [x, y] = focus ? point : [300, 221];
  const line = route.points.join(" ");
  return (
    <div className="dDrawing" ref={ref}>
      <svg
        viewBox={[x - w / 2, y - h / 2, w, h].join(" ")}
        role="img"
        aria-label={
          "Estimated campus route from " + route.stops[0] + " to " + route.at
        }
      >
        <BaseMap />
        {route.street && (
          <g>
            <rect
              x="218"
              y="8"
              width="164"
              height="30"
              rx="15"
              fill="#fff3df"
            />
            <text
              x="300"
              y="28"
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="#873800"
            >
              Off campus · est.
            </text>
          </g>
        )}
        {route.seconds > 0 && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={line} stroke="#fffdf9" strokeWidth="12" />
            <polyline
              points={line}
              stroke="#ed660b"
              strokeWidth="6.5"
              strokeDasharray="6 10"
            />
            <polyline
              points={line}
              pathLength="100"
              stroke="#dc5200"
              strokeWidth="6.5"
              strokeDasharray={progress * 100 + " 101"}
            />
          </g>
        )}
        {route.seconds > 0 && (!show || progress > 0.065) && (
          <Pin point={from} pickup />
        )}
        {(!show || progress < 0.93) && <Pin point={to} />}
        {show && <Scooter point={point} left={pointTo[0] <= point[0]} />}
      </svg>
      <button
        className="mapFocus"
        aria-label={focus ? "Show full route" : "Zoom to position"}
        title={focus ? "Show full route" : "Zoom to position"}
        onClick={() => setFocus(!focus)}
      >
        {focus ? <Maximize2 size={19} /> : <LocateFixed size={21} />}
      </button>
      <div className="mapLegend">UIU · Estimated route</div>
    </div>
  );
}

export function GoogleView({ state, assigned, online, mode, choose, fast }) {
  const canFollow = assigned && !state.done;
  const interval = fast ? 5 : 15;
  const [version, refresh] = useState(0);
  const [pin, setPin] = useState(state.gpsPoint);
  const current = useRef(state.gpsPoint);
  current.current = state.gpsPoint;
  const target =
    mode === "Google" || mode === "Runner"
      ? canFollow
        ? "Runner"
        : "Drop-off"
      : mode;
  // Only refresh when the runner pin is selected. Drop-off and pickup stay
  // stationary, so panning and zooming on those views are never interrupted.
  useEffect(() => {
    if (target !== "Runner" || !online) return;
    const sync = () => {
      if (!document.hidden) setPin(current.current);
    };
    sync();
    const timer = setInterval(sync, interval * 1000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [target, online, version, state.riding, interval, state.progress === 1]);
  if (!online)
    return (
      <div className="mapOffline">
        <WifiOff />
        <b>Google Maps is offline</b>
        <span>Reconnect to reload this map.</span>
      </div>
    );
  const coords =
    target === "Runner"
      ? pin
      : target === "Pickup"
        ? state.gpsFrom
        : mapPoint(state.to);
  const links = mapsLinks(coords, mapPoint(state.to));
  return (
    <div className="dGoogle">
      <div className="dTargets">
        {["Pickup", ...(canFollow ? ["Runner"] : []), "Drop-off"].map(
          (name) => (
            <button
              key={name}
              onClick={() => choose(name)}
              aria-pressed={target === name}
            >
              {name}
            </button>
          ),
        )}
        <button
          aria-label="Refresh Google map"
          onClick={() => refresh((x) => x + 1)}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <iframe
        title={"Google Maps · " + target}
        key={version}
        src={links.frame}
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      <div className="pinNote">
        <span>
          {target === "Runner"
            ? "Estimated pin · " + interval + "s updates"
            : "Approximate campus pin"}
        </span>
        <a href={links.open} target="_blank" rel="noopener noreferrer">
          Open map <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
