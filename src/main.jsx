import { ensureNearby } from "./pricing";
import { FeeGuide } from "./DeliveryFees";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  MapPin,
  MapPinned,
  ShoppingBag,
  ChevronDown,
  UserRound,
  Heart,
  Bell,
  House,
  Utensils,
  Route,
  ClipboardList,
  Settings2,
  ArrowRight,
  Search,
  Menu,
  Users,
  Wallet as WalletIcon,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/hind-siliguri/500.css";
import "./styles.css";
import { motion, MotionConfig } from "motion/react";
import { ThemeSwitch } from "./Experience";
import { CampusPlanner } from "./CampusMap";
import { Context, Sheet, Btn, Field, values, Steps, Empty, Page } from "./ui";
import { seed, key, student, owner, runner, admin, zones, clock } from "./data";
import { bootstrap } from "./orders";
import { Checkout, Wallet } from "./Checkout";
import { Home, Market, Shops, Detail, available } from "./Market";
import { Orders, Ticket, Chat, Feedback, Tickets, visible } from "./Tracking";
import { Management, Reports, BusinessForm } from "./Manage";
const initial = { name: "Demo Student", sid: "0112000000" };
const load = () =>
  ensureNearby(
    JSON.parse(localStorage.getItem(key) || "null") || bootstrap(seed),
  );
import "./experience.css";
import { DeliveryTracker } from "./DeliveryTracker";
function App() {
  const [db, setDb] = useState(load),
    [role, setRole] = useState(sessionStorage.role || "Guest"),
    [shop, setShop] = useState(+sessionStorage.shop || 0),
    [page, setPage] = useState(
      ["#track", "#track-google"].includes(window.location.hash)
        ? "Track"
        : "Home",
    ),
    [tripId, setTripId] = useState(null),
    [mapFirst, setMapFirst] = useState(
      window.location.hash === "#track-google",
    ),
    [panel, modal] = useState(null),
    [filters, setFilters] = useState({}),
    [pickup, setPickup] = useState(false),
    [location, setLocation] = useState(zones[0]),
    [profile, setProfile] = useState(initial),
    [toast, message] = useState(""),
    [show, eye] = useState(false);
  useEffect(() => {
    function syncLink() {
      if (window.location.hash === "#track-google") go("Track", null, true);
      else if (window.location.hash === "#track") go("Track");
      else if (window.location.hash === "#community") {
        modal(null);
        setPage("Home");
        requestAnimationFrame(() =>
          document
            .getElementById("community")
            ?.scrollIntoView({ block: "start" }),
        );
      } else if (!window.location.hash) go("Home");
    }
    window.addEventListener("hashchange", syncLink);
    return () => window.removeEventListener("hashchange", syncLink);
  }, []);
  useEffect(() => {
    if (window.location.hash !== "#community") return;
    let canceled = false;
    const showCommunity = () => {
      document.fonts.ready.then(() =>
        requestAnimationFrame(() => {
          if (!canceled)
            document
              .getElementById("community")
              ?.scrollIntoView({ block: "start", behavior: "instant" });
        }),
      );
    };
    if (document.readyState === "complete") showCommunity();
    else window.addEventListener("load", showCommunity, { once: true });
    return () => {
      canceled = true;
      window.removeEventListener("load", showCommunity);
    };
  }, []);
  useEffect(() => {
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify(db));
    function sync(e) {
      if (e.key === key) {
        let fresh = load();
        if (!fresh.shops[shop]) setShop(0);
        setDb(fresh);
      }
    }
    function close(e) {
      if (e.key === "Escape") modal(null);
    }
    window.addEventListener("storage", sync);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (toast) {
      let t = setTimeout(() => message(""), 2200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function change(fn) {
    try {
      let d = load();
      fn(d);
      localStorage.setItem(key, JSON.stringify(d));
      setDb(d);
      return true;
    } catch (e) {
      message(e.message);
      return false;
    }
  }
  function go(p, id = null, google = false) {
    setMapFirst(google);
    setTripId(p === "Track" ? id : null);
    const target = p === "Track" ? (google ? "#track-google" : "#track") : "";
    if (window.location.hash !== target) {
      try {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search + target,
        );
      } catch {
        /* Standalone files can limit history updates. */
      }
    }
    modal(null);
    setPage(p);
    window.scrollTo(0, 0);
  }
  function browse(f) {
    setFilters(f);
    go("Menu");
  }
  function switchTo(r, s = 0) {
    sessionStorage.role = r;
    sessionStorage.shop = s;
    setRole(r);
    setShop(s);
    go(
      r === admin
        ? "Approvals"
        : r === owner || r.startsWith(runner)
          ? "Orders"
          : r === student && db.cart.length
            ? "Cart"
            : "Home",
    );
  }
  function add(i, qty) {
    let replace =
      db.cart.length &&
      db.items.find((x) => x.id === db.cart[0].id)?.shop !== i.shop;
    if (replace && !confirm("Start a new cart for this shop?")) return;
    if (
      change((d) => {
        if (replace) d.cart = [];
        let line = d.cart.find((x) => x.id === i.id),
          item = d.items.find((x) => x.id === i.id);
        if (!available(item) || qty + (line?.qty || 0) > item.stock)
          throw Error("Not enough portions available");
        if (line) line.qty += qty;
        else d.cart.push({ id: i.id, qty, price: i.price });
      })
    ) {
      modal(null);
      message("Added to cart");
    }
  }
  const guest = role === "Guest",
    publicView = guest || role === student,
    count = db.cart.reduce((a, c) => a + c.qty, 0);
  const pages =
    role === admin
      ? ["Approvals", "Manage shops", "Orders", "Tickets", "Reports"]
      : role === owner
        ? ["Orders", "Inventory", "Messages", "Reports"]
        : role.startsWith(runner)
          ? ["Orders", "Messages", "Earnings"]
          : [
              "Home",
              "Menu",
              "Shops",
              "Kitchens",
              "Saved",
              "Track",
              ...(guest ? [] : ["Orders", "Messages", "Wallet", "Tickets"]),
            ];
  let alerts = db.alerts.filter((a) => a.to === role);
  let controls = {
    panel,
    db,
    role,
    shop,
    page,
    go,
    modal,
    browse,
    change,
    filters,
    setFilters,
    pickup,
    setPickup,
    location,
    setLocation,
    add,
    profile,
  };
  let cart = (
    <button
      className="cart"
      aria-label={"Cart " + count}
      onClick={() => go("Cart")}
    >
      <ShoppingBag />
      <span>Cart</span>
      <motion.b
        key={count}
        initial={{ scale: 0.65 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 13 }}
      >
        {count}
      </motion.b>
    </button>
  );
  let logo = (
    <button className="brand" onClick={() => go(pages[0])}>
      <svg width="43" height="39" viewBox="0 0 48 42">
        <path
          d="M13 10h32l-5 26q-.5 4-5 4H11q-5 0-4-5l1-6h12l1-3H4l1-4h13l1-3H1l1-4h10z"
          fill="currentColor"
        />
        <path
          d="M22 12C23 0 38 0 37 12"
          stroke="currentColor"
          strokeWidth="3.5"
          fill="none"
        />
        <path
          d="M24 21q3 10 12 0"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span>
        UIU <i>Express</i>
      </span>
    </button>
  );
  return (
    <Context.Provider value={controls}>
      <header>
        <nav>
          {logo}
          {publicView && (
            <button className="location" onClick={() => modal("location")}>
              <MapPin />
              <span>
                {location} <small>· UIU Campus</small>
              </span>
              <ChevronDown size={16} />
            </button>
          )}
          <div className="grow" />
          <button
            className="trackerNav"
            aria-label="Delivery tracker"
            onClick={() => go("Track")}
            aria-current={page === "Track" ? "page" : undefined}
          >
            <Route size={18} />
            <span>Track</span>
          </button>
          <button
            aria-label="Campus map"
            className="mapBtn"
            onClick={() => modal("map")}
          >
            <MapPinned size={19} />
            <span>Campus map</span>
          </button>
          <button className="roles" onClick={() => modal("roles")}>
            <Users size={17} />
            {guest ? "Demo roles" : role}
            <ChevronDown size={15} />
          </button>
          {guest ? (
            <button className="login" onClick={() => modal("login")}>
              <UserRound size={19} />
              Log in
            </button>
          ) : (
            <button
              className="relative"
              aria-label="Notifications"
              onClick={() => modal("alerts")}
            >
              <Bell />
              {alerts.some((a) => !a.read) && <i className="dot" />}
            </button>
          )}
          <ThemeSwitch />
          {publicView && cart}
          <button aria-label="Navigation" onClick={() => modal("nav")}>
            <Menu />
          </button>
        </nav>
      </header>
      <main>
        <motion.div
          key={page}
          initial={page === "Home" ? false : { opacity: 0.45, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          {page !== "Track" && (!publicView || page !== "Home") && (
            <>
              <Steps options={pages} current={page} choose={go} />
              {role === owner && (
                <Field
                  label="Managing"
                  options={db.shops.map((s) => ({
                    value: s.id,
                    label: s.name,
                  }))}
                  value={shop}
                  onChange={(e) => {
                    setShop(+e.target.value);
                    sessionStorage.shop = e.target.value;
                  }}
                />
              )}
            </>
          )}
          {page === "Track" ? (
            <DeliveryTracker
              key={(tripId || "main") + mapFirst}
              requested={tripId}
              mapFirst={mapFirst}
            />
          ) : page === "Home" ? (
            <Home />
          ) : page === "Menu" ? (
            <Market />
          ) : ["Shops", "Saved", "Kitchens", "Near UIU"].includes(page) ? (
            <Shops page={page} />
          ) : page === "Cart" ? (
            <Checkout />
          ) : page === "Orders" ? (
            <Orders />
          ) : page === "Tickets" ? (
            <Tickets />
          ) : page === "Reports" ? (
            <Reports />
          ) : page === "Messages" ? (
            <Page title="Messages">
              <p>Open an order to chat with its participants.</p>
              {visible(db, role, shop)
                .filter(
                  (o) =>
                    !o.sample &&
                    (!role.startsWith(runner) || o.assigned === role),
                )
                .map((o) => (
                  <button
                    className="panel full"
                    key={o.id}
                    onClick={() => modal({ chat: o.id })}
                  >
                    {o.id} · {db.shops[o.shop].name} ·{" "}
                    {
                      db.messages.filter(
                        (m) =>
                          m.id === o.id && (m.from === role || m.to === role),
                      ).length
                    }{" "}
                    messages
                  </button>
                ))}
            </Page>
          ) : ["Wallet", "Earnings"].includes(page) ? (
            <Wallet />
          ) : (
            <Management page={page} />
          )}
        </motion.div>
        <footer>
          {logo}
          <div className="actions">
            {pages.map((x) => (
              <button key={x} onClick={() => go(x)}>
                {x}
              </button>
            ))}
            <button onClick={() => modal("help")}>Help & sources</button>
            <button onClick={() => modal("roles")}>Demo roles</button>
          </div>
          <small>
            UIU Express · Classroom prototype · Illustrative menus, prices,
            ratings and photos
          </small>
        </footer>
      </main>
      {publicView && (
        <div className="mobile">
          {[
            ["Home", House],
            ["Menu", Utensils],
            ["Track", Route],
            [guest ? "Cart" : "Orders", guest ? ShoppingBag : ClipboardList],
            ["Profile", UserRound],
          ].map(([x, Icon]) => (
            <button
              key={x}
              className={page === x ? "active" : ""}
              onClick={() =>
                x === "Profile"
                  ? modal("nav")
                  : x === "Orders" && guest
                    ? modal("login")
                    : go(x)
              }
            >
              <Icon />
              {x}
            </button>
          ))}
        </div>
      )}
      {panel === "fees" && (
        <Sheet title="Delivery fees">
          <FeeGuide />
        </Sheet>
      )}
      {panel === "map" && <CampusPlanner />}
      {panel === "location" && (
        <Sheet title="Campus destination">
          <Btn onClick={() => modal("map")}>Choose on campus map</Btn>
          {zones.map((z) => (
            <button
              key={z}
              className="row full"
              onClick={() => {
                setLocation(z);
                modal(null);
              }}
            >
              {z}
            </button>
          ))}
        </Sheet>
      )}
      {panel === "nav" && (
        <Sheet title={role === student ? profile.name : role}>
          {pages.map((p) => (
            <button key={p} className="line row full" onClick={() => go(p)}>
              {p}
              <ArrowRight />
            </button>
          ))}
          {!publicView && (
            <Btn kind="soft" onClick={() => go("Track")}>
              Delivery tracker
            </Btn>
          )}
          <Btn kind="soft" onClick={() => modal("map")}>
            Campus map
          </Btn>
          <Btn onClick={() => modal("roles")}>Switch demo role</Btn>
          <Btn
            kind="soft"
            onClick={() => (guest ? modal("login") : switchTo("Guest"))}
          >
            {guest ? "Log in" : "Sign out"}
          </Btn>
        </Sheet>
      )}
      {panel === "roles" && (
        <Sheet title="Demo roles">
          <small>Switch views on this device. Orders stay connected.</small>
          {[
            "Guest",
            student,
            owner,
            runner,
            "Runner 2",
            admin,
            ...db.applications
              .filter((a) => a.status === "Approved" && a.role === runner)
              .map((a) => "Runner · " + a.name),
          ].map((r) => (
            <button
              key={r}
              className="line full row"
              onClick={() => switchTo(r)}
            >
              {r}
              <ArrowRight />
            </button>
          ))}
          {db.applications
            .filter((a) => a.status === "Approved" && a.role === owner)
            .map((a) => (
              <Btn key={a.id} onClick={() => switchTo(owner, a.shopId)}>
                {a.shop}
              </Btn>
            ))}
          <Btn kind="soft" onClick={() => modal("outlet")}>
            Apply as shop owner
          </Btn>
          <button onClick={() => modal("pending")}>Application status</button>
          <button
            className="link"
            onClick={() => {
              if (confirm("Reset all local demo records?")) {
                localStorage.setItem(key, JSON.stringify(bootstrap(seed)));
                sessionStorage.removeItem("role");
                sessionStorage.removeItem("shop");
                window.location.reload();
              }
            }}
          >
            Reset demo data
          </button>
        </Sheet>
      )}
      {["login", "register", "forgot"].includes(panel) && (
        <Sheet
          title={
            panel === "login"
              ? "Student login"
              : panel === "register"
                ? "Create demo profile"
                : "Reset demo access"
          }
        >
          <form
            onSubmit={(e) => {
              let v = values(e);
              if (panel === "forgot") {
                modal("login");
                message("Demo access restored. Use any demo password.");
                return;
              }
              let p = db.profiles.find((x) => x.email === v.email) || initial;
              if (panel === "register") {
                delete v.password;
                change((d) => d.profiles.unshift(v));
                p = v;
              }
              setProfile(p);
              switchTo(student);
            }}
          >
            {panel === "register" && (
              <>
                <Field name="name" label="Name" required />
                <Field name="sid" label="Student ID" required />
              </>
            )}
            <Field
              name="email"
              type="email"
              required
              label="University email"
              placeholder="student@cse.uiu.ac.bd"
            />
            {panel !== "forgot" && (
              <>
                <Field
                  name="password"
                  type={show ? "text" : "password"}
                  label="Demo password"
                  required
                  minLength="6"
                />
                <label>
                  <input
                    type="checkbox"
                    checked={show}
                    onChange={() => eye(!show)}
                  />{" "}
                  Show password
                </label>
              </>
            )}
            <Btn>Continue</Btn>
          </form>
          <small>
            Simulated login only. Use a fictional email and any six-character
            demo password.
          </small>
          <Btn kind="soft" onClick={() => switchTo(student)}>
            Continue as demo student
          </Btn>
          <button
            onClick={() => modal(panel === "login" ? "register" : "login")}
          >
            {panel === "login" ? "Register" : "Log in"}
          </button>
          <button onClick={() => modal("forgot")}>Forgot password?</button>
        </Sheet>
      )}
      {panel === "pending" && (
        <Sheet title="Application status">
          {db.applications.map((a) => (
            <p key={a.id}>
              {a.name} · {a.role} · {a.status} {a.reason}
            </p>
          ))}
          <Btn onClick={() => modal("roles")}>Demo roles</Btn>
        </Sheet>
      )}
      {panel === "alerts" && (
        <Sheet title="Notifications">
          {alerts.map((a, i) => (
            <button
              className="row full"
              key={i}
              onClick={() => {
                change(
                  (d) => (d.alerts.filter((x) => x.to === role)[i].read = true),
                );
                if (a.body.startsWith("T-")) go("Tickets");
                else modal({ order: a.id });
              }}
            >
              {a.read ? "" : "● "}
              {a.id} · {a.body} · {clock(a.date)}
            </button>
          ))}
          {!alerts.length && "You’re all caught up."}
        </Sheet>
      )}
      {panel === "help" && (
        <Sheet title="About UIU Express">
          <p>
            Student-built campus marketplace concept. Orders, messages, payments
            and tickets stay in this browser. Use fictional details. Reset your
            records through Demo roles.
          </p>
          <p>
            To report an issue, open a completed order and select Report issue.
          </p>
          <a href="https://ciac.uiu.ac.bd/study-at-uiu/campus">
            UIU campus directory
          </a>
          <a href="https://www.touaskitchen.com/branches">
            Toua’s branch directory
          </a>
          <p>
            Menu prices and photos are examples. No live campus price feed is
            connected.
          </p>
        </Sheet>
      )}
      {panel?.item != null && <Detail id={panel.item} />}
      {panel?.order && <Ticket id={panel.order} />}
      {panel?.chat && <Chat id={panel.chat} recipient={panel.recipient} />}
      {(panel?.rate || panel?.report) && (
        <Feedback id={panel.rate || panel.report} rate={!!panel.rate} />
      )}
      {(panel?.mode || ["seller", "runner", "outlet"].includes(panel)) && (
        <BusinessForm mode={panel.mode || panel} id={panel.id} />
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
          {toast === "Added to cart" && (
            <button
              onClick={() => {
                go("Cart");
                message("");
              }}
            >
              View cart →
            </button>
          )}
        </div>
      )}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
