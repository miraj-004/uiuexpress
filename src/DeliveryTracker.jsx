import React, { useState, useEffect, useMemo } from "react";
import { useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  PackageCheck,
  ChefHat,
  Bike,
  CircleCheck,
  MessageCircle,
  Store,
  MapPin,
  ReceiptText,
  Route,
  Map as MapIcon,
  Navigation,
  Send,
  RotateCcw,
  ChevronRight,
  WifiOff,
  Clock3,
  Play,
} from "lucide-react";
import { useApp, Sheet, Btn } from "./ui";
import { clock, pic, student, admin, owner } from "./data";
import {
  deliveryState,
  eligible,
  demoDeliveries,
  playback,
  tripFor,
  mapsLinks,
  mapPoint,
} from "./delivery";
import { IllustratedRoute, GoogleView } from "./DeliveryMap";
import "./delivery.css";

function useConnection() {
  const [online, update] = useState(() => navigator.onLine);
  useEffect(() => {
    const sync = () => update(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return online;
}
function useClock(online, start) {
  const [now, tick] = useState(Date.now);
  const reduced = useReducedMotion();
  const runningDemo = start !== null && now - start < 23000;
  useEffect(() => {
    if (!online) return;
    const update = () => {
      if (!document.hidden) tick(Date.now());
    };
    update();
    const timer = setInterval(update, reduced ? 1700 : runningDemo ? 60 : 220);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [online, reduced, runningDemo]);
  return now;
}
const stages = [
  ["Placed", PackageCheck],
  ["Preparing", ChefHat],
  ["En route", Bike],
  ["Delivered", CircleCheck],
];
function Timeline({ stage }) {
  return (
    <ol className="dSteps" aria-label="Delivery progress">
      {stages.map(([label, Icon], i) => (
        <li
          key={label}
          className={i < stage ? "reached" : i === stage ? "current" : ""}
          aria-current={i === stage ? "step" : undefined}
        >
          <span>
            <Icon size={20} strokeWidth={2.15} />
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
function DemoChat({ order, shopName }) {
  const [messages, set] = useState([]),
    [text, type] = useState("");
  const to = order.assigned || shopName;
  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    set((old) => [
      ...old,
      text.trim(),
      order.assigned
        ? "Got it! I’ll meet you at " + order.destination + "."
        : "Thanks! We’ll update you when it’s ready.",
    ]);
    type("");
  }
  return (
    <Sheet title={"Chat with " + to}>
      <small>Demo conversation · {order.id}</small>
      <div
        className="sampleThread"
        role="log"
        ref={(node) => {
          if (node) node.scrollTop = node.scrollHeight;
        }}
      >
        <p className="bubble">
          {order.assigned
            ? "Hi! I’ll message when I reach " + order.destination + "."
            : "Your food is being prepared."}
        </p>
        {messages.map((m, i) => (
          <p key={i} className={i % 2 ? "bubble" : "mine"}>
            {m}
          </p>
        ))}
      </div>
      <form className="flex" onSubmit={send}>
        <input
          aria-label="Your message"
          value={text}
          maxLength={240}
          onChange={(e) => type(e.target.value)}
          placeholder="Write a message"
        />
        <Btn aria-label="Send message" disabled={!text.trim()}>
          <Send size={18} />
        </Btn>
      </form>
    </Sheet>
  );
}
function PreviewReceipt({ order, shopName }) {
  return (
    <Sheet title={"Order " + order.id}>
      <strong>{shopName} · Demo order</strong>
      <div className="line">
        <span>1 × {order.items[0].name}</span>
        <b>৳{order.items[0].price}</b>
      </div>
      <div className="line">
        <span>Campus delivery</span>
        <b>৳{order.fee}</b>
      </div>
      <div className="line">
        <strong>Total</strong>
        <strong>৳{order.total}</strong>
      </div>
      <small>For classroom preview only. No payment or dispatch.</small>
    </Sheet>
  );
}
function Summary({ order, state, online, shopName, openMap, preview }) {
  const { role, modal, db } = useApp();
  const { stage, arrival, remaining, status, done, progress } = state;
  const assigned = order.assigned;
  const isRunner = role === assigned && !order.demo;
  const isShop = role === owner && !order.demo;
  const contact =
    isRunner || isShop
      ? order.name
      : assigned?.replace(/^Runner · /, "") || shopName;
  const tag =
    isRunner || isShop
      ? "Ordering student"
      : assigned
        ? "Delivery runner"
        : "Kitchen";
  const recipient = isRunner || isShop ? student : assigned || owner;
  const hint =
    !online && !done
      ? "Updates paused"
      : done
        ? "Delivered at " + clock(arrival)
        : remaining
          ? "Arriving in " +
            (remaining === 1 ? "1 minute" : remaining + " minutes")
          : state.riding
            ? "At the drop-off"
            : "Waiting for an update";
  const desc = done
    ? "Handoff complete"
    : !online
      ? "Reconnect for a fresh ETA"
      : remaining
        ? "Estimated arrival " + clock(arrival)
        : state.riding
          ? "Waiting for confirmation"
          : "The kitchen will update your order";
  const message = () =>
    order.demo
      ? modal({ demoChat: order.id })
      : modal({ chat: order.id, recipient });
  const details = () =>
    order.demo ? modal({ demoReceipt: order.id }) : modal({ order: order.id });
  return (
    <section className="dSummary" aria-label="Delivery details">
      <div className="dHeading">
        <div className="dStatus" role="status">
          {done ? <CircleCheck size={18} /> : <span />}
          {status}
        </div>
        <h2>{hint}</h2>
        <p>
          <Clock3 size={15} />
          {desc}
        </p>
      </div>
      <Timeline stage={stage} />
      <div className="dStops">
        <button onClick={() => openMap("Pickup")} disabled={!online}>
          <Store size={19} />
          <span>
            <small>Pickup</small>
            <b>{shopName}</b>
          </span>
          <ChevronRight size={17} />
        </button>
        <button onClick={() => openMap("Drop-off")} disabled={!online}>
          <MapPin size={20} />
          <span>
            <small>Deliver to</small>
            <b>{order.destination}</b>
          </span>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="dCourier">
        {order.demo && assigned ? (
          <span
            className={"faceSample" + (order.shop === 6 ? " secondFace" : "")}
          />
        ) : assigned ? (
          <div className="runnerLetter">{contact.slice(0, 1)}</div>
        ) : (
          <img
            src={pic(order.items[0].image || db.shops[order.shop].image)}
            alt=""
          />
        )}
        <div>
          <strong>{contact}</strong>
          <small>{tag}</small>
        </div>
        {(order.demo || role !== admin) && !done && (
          <button
            className="dChat"
            aria-label={"Message " + contact}
            onClick={message}
          >
            <MessageCircle size={20} />
            <span>Chat</span>
          </button>
        )}
      </div>
      <div className="dLower">
        <button onClick={details}>
          <ReceiptText size={17} />
          Order details
        </button>
        {order.demo ? (
          <button onClick={preview} disabled={!online}>
            {done || progress >= 1 ? (
              <>
                <RotateCcw size={16} />
                Replay trip
              </>
            ) : (
              <>
                <Play size={16} />
                {order.playingDemo ? "Restart demo" : "Quick demo"}
              </>
            )}
          </button>
        ) : (
          <button onClick={() => openMap("Drop-off")} disabled={!online}>
            <MapPin size={16} />
            View pin
          </button>
        )}
      </div>
    </section>
  );
}
function Journey({ trip, online, shopName, view, setView }) {
  const { db, panel } = useApp();
  const [start, setStart] = useState(null);
  const now = useClock(online, start);
  const route = useMemo(() => tripFor(trip, db.shops), [trip, db.shops]);
  const { order } = playback(trip, start, now, route);
  const state = deliveryState(order, now, route);
  const google = view !== "Route";
  const link = mapsLinks(state.gpsPoint, mapPoint(state.to));
  return (
    <>
      <div className={google ? "dGrid dGridGoogle" : "dGrid"}>
        <div className="dSurface" id="tracking-map">
          <div className="dSwitcher">
            <div role="group" aria-label="Map view">
              <button aria-pressed={!google} onClick={() => setView("Route")}>
                <Route size={16} />
                {trip.km ? "Route to UIU" : "Campus route"}
              </button>
              <button aria-pressed={google} onClick={() => setView("Google")}>
                <MapIcon size={16} />
                Google Maps
              </button>
            </div>
            {online && (
              <a
                className="dDirections"
                href={link.directions}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Walking directions in Google Maps"
              >
                <Navigation size={17} />
                <span>Directions</span>
              </a>
            )}
          </div>
          {google ? (
            <GoogleView
              key={order.id}
              mode={view}
              choose={setView}
              fast={start !== null && !state.done}
              state={state}
              online={online}
              assigned={order.assigned}
            />
          ) : (
            <IllustratedRoute
              key={start}
              route={route}
              state={state}
              assigned={order.assigned}
            />
          )}
        </div>
        <Summary
          order={order}
          shopName={shopName}
          online={online}
          state={state}
          openMap={(target) => {
            setView(target);
            document
              .getElementById("tracking-map")
              ?.scrollIntoView({ block: "start", behavior: "instant" });
          }}
          preview={() => {
            setStart(Date.now());
            setView("Route");
            window.scrollTo(0, 0);
          }}
        />
      </div>
      <p className="dHint" role="status">
        {!online ? (
          <>
            <WifiOff size={16} /> You’re offline. Reconnect to resume map
            updates.
          </>
        ) : order.demo ? (
          <>
            {start !== null && !state.done
              ? "Quick demo in progress"
              : "Sample orders"}{" "}
            · Simulated runner and ETA
          </>
        ) : (
          <>
            {trip.km
              ? "~" + trip.km + " km to UIU · ৳" + trip.fee + " delivery"
              : "Estimated route"}{" "}
            · Simulated runner position and ETA
          </>
        )}
      </p>
      {panel?.demoChat === order.id && (
        <DemoChat order={order} shopName={shopName} />
      )}
      {panel?.demoReceipt === order.id && (
        <PreviewReceipt order={order} shopName={shopName} />
      )}
    </>
  );
}
export function DeliveryTracker({ requested, mapFirst }) {
  const { db, role, shop, go } = useApp();
  const online = useConnection();
  const [demos] = useState(() => demoDeliveries(Date.now()));
  const real = eligible(db.orders, role, shop);
  const [selected, select] = useState(requested || real[0]?.id || demos[0].id);
  const [view, setView] = useState(mapFirst ? "Google" : "Route");
  const rows = real.length ? real : demos;
  const order = rows.find((o) => o.id === selected) || rows[0];
  const name = (o) => db.shops[o.shop]?.name || "Campus kitchen";
  const list = useRefForSelection(order.id);
  const stopped =
    role !== "Guest" &&
    db.orders.find(
      (o) => o.id === selected && ["Rejected", "Cancelled"].includes(o.status),
    );
  if (stopped)
    return (
      <section className="dTracker">
        <h1>Order {stopped.id}</h1>
        <p>{stopped.status}. Delivery tracking has stopped.</p>
        <Btn onClick={() => go("Orders")}>Back to orders</Btn>
      </section>
    );
  return (
    <section className="dTracker" aria-label="Delivery tracker">
      <div className="dTitle">
        <button
          className="dBack"
          onClick={() => go(role === "Guest" ? "Home" : "Orders")}
          aria-label={role === "Guest" ? "Back to home" : "Back to orders"}
        >
          <ArrowLeft size={22} />
        </button>
        <h1>Delivery tracker</h1>
        <span className={"dLinkState" + (online ? "" : " offline")}>
          <i />
          {online ? (order.demo ? "Online demo" : "Online") : "Offline"}
        </span>
      </div>
      <div
        className="dRows"
        ref={list}
        role="group"
        aria-label="Select a delivery"
      >
        {rows.map((o) => (
          <button
            key={o.id}
            aria-pressed={order.id === o.id}
            onClick={() => {
              select(o.id);
              setView("Route");
            }}
          >
            <img alt="" src={pic(o.items[0].image || db.shops[o.shop].image)} />
            <span>
              <small>#{o.id}</small>
              <b>{name(o)}</b>
            </span>
          </button>
        ))}
      </div>
      <Journey
        key={order.id}
        trip={order}
        online={online}
        shopName={name(order)}
        view={view}
        setView={setView}
      />
    </section>
  );
}
function useRefForSelection(id) {
  const list = React.useRef(null);
  useEffect(() => {
    const box = list.current,
      active = box?.querySelector('[aria-pressed="true"]');
    if (active)
      box.scrollLeft +=
        active.getBoundingClientRect().left -
        box.getBoundingClientRect().left -
        (box.clientWidth - active.clientWidth) / 2;
  }, [id]);
  return list;
}
