import { DeliveryFees } from "./DeliveryFees";
import { extraMinutes, feeText } from "./pricing.js";
import { CampusScene, Community } from "./Experience";
import React, { useState, useRef } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  Plus,
  Star,
  Clock3,
  Bike,
  Store,
  SlidersHorizontal,
  MapPin,
} from "lucide-react";
import { useApp, Field, Btn, Steps, Photo, Sheet, Empty, Page } from "./ui";
import { categories, images, student, owner, clock } from "./data";
export function available(i) {
  return (
    i.stock > 0 &&
    (!i.deadline || Date.parse(i.deadline + "+06:00") > Date.now())
  );
}
function Shop({ s }) {
  let { db, change, browse, pickup } = useApp();
  let ratings = db.orders.filter((o) => o.shop === s.id && o.rating);
  let rating = ratings.length
    ? (ratings.reduce((a, o) => a + o.rating, 0) / ratings.length).toFixed(1)
    : s.rating || "New";
  let liked = db.likes.includes(s.id);
  return (
    <article className="shop">
      <button className="full" onClick={() => browse({ shop: s.id })}>
        <div className="cover">
          <Photo id={s.image} />
          <span className="chip">
            <Clock3 size={14} />{" "}
            {s.kitchen
              ? "Preorder"
              : s.km
                ? 15 + extraMinutes(s, pickup) + " min"
                : "10–15 min"}
          </span>
        </div>
        <div className="line">
          <h3>{s.name}</h3>
          <strong className="rating">
            <Star size={15} fill="#ffae12" color="#ffae12" />
            {rating}
          </strong>
        </div>
        <small>{s.description}</small>
        <span className="tariff">{feeText(s, pickup)}</span>
        {s.kitchen && (
          <p>
            {s.seller} ·{" "}
            {db.items
              .filter((i) => i.shop === s.id && available(i))
              .reduce((a, i) => a + i.stock, 0)}{" "}
            portions left
          </p>
        )}
      </button>
      <button
        className="like"
        aria-label={"Save " + s.name}
        onClick={() =>
          change(
            (d) =>
              (d.likes = liked
                ? d.likes.filter((id) => id !== s.id)
                : [...d.likes, s.id]),
          )
        }
      >
        <Heart
          size={19}
          fill={liked ? "#e66500" : "none"}
          color={liked ? "#e66500" : "currentColor"}
        />
      </button>
    </article>
  );
}
function Row({ title, list, more }) {
  return (
    <section className="block">
      <div className="line">
        <h2>{title}</h2>
        <button className="link" onClick={more}>
          See all <ArrowRight size={18} />
        </button>
      </div>
      <div className="grid">
        {list.map((s) => (
          <Shop key={s.id} s={s} />
        ))}
      </div>
    </section>
  );
}
export function Home() {
  let { db, browse, pickup, setPickup, modal, go } = useApp();
  let [query, setQuery] = useState(""),
    ref = useRef();
  let hits = db.items
    .filter((i) => db.shops[i.shop].active && matches(db, i, query))
    .slice(0, 4);
  return (
    <>
      <section className="hero" aria-label="Order on campus">
        <CampusScene />
        <div className="intro">
          <div className="modes">
            {["Delivery", "Pickup"].map((x, i) => (
              <button
                key={x}
                aria-pressed={!!i === pickup}
                className={!!i === pickup ? "chosen" : ""}
                onClick={() => setPickup(!!i)}
              >
                {i ? <Store /> : <Bike />}
                {x}
              </button>
            ))}
          </div>
          <h1>
            Campus food,
            <br />
            <em>{pickup ? "to go." : "delivered."}</em>
          </h1>
          <p lang="bn">ক্লাসের ফাঁকে, পছন্দের খাবার হাতের নাগালে।</p>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              browse({ q: query });
            }}
          >
            <Search />
            <input
              aria-label="Search food"
              placeholder="Search food, drinks or shops"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Btn>Search</Btn>
            {query && (
              <div className="hints">
                {hits.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => browse({ q: i.name })}
                  >
                    {i.name} · {db.shops[i.shop].name}
                  </button>
                ))}
                {!hits.length && "No matches"}
              </div>
            )}
          </form>
        </div>
      </section>
      <DeliveryFees />
      <section className="block">
        <div className="line">
          <h2>What are you craving?</h2>
          <div className="flex">
            {[-1, 1].map((n) => (
              <button
                key={n}
                aria-label={n < 0 ? "Previous categories" : "Next categories"}
                className="round"
                onClick={() =>
                  ref.current.scrollBy({
                    left: n * ref.current.clientWidth * 0.75,
                    behavior: "smooth",
                  })
                }
              >
                {n < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
        </div>
        <div ref={ref} className="cats">
          {categories.map((c, i) => (
            <button key={c} onClick={() => browse({ cat: i })}>
              <Photo id={images[i]} />
              {c}
            </button>
          ))}
        </div>
      </section>
      <Row
        title="Campus favourites"
        list={db.shops
          .filter((s) => s.active && !s.kitchen && !s.km)
          .slice(0, 4)}
        more={() => go("Shops")}
      />
      <Row
        title="Near UIU"
        list={db.shops.filter((s) => s.active && s.km).slice(0, 4)}
        more={() => go("Near UIU")}
      />
      <div className="deals">
        {["Under ৳100", "Today’s specials", "Ready in 15 minutes"].map(
          (x, i) => (
            <button
              key={x}
              onClick={() =>
                browse(
                  [{ budget: true }, { special: true }, { minutes: 15 }][i],
                )
              }
            >
              {x}
              <ArrowRight />
            </button>
          ),
        )}
      </div>
      <Row
        title="Student kitchens"
        list={db.shops.filter((s) => s.active && s.kitchen).slice(0, 4)}
        more={() => go("Kitchens")}
      />
      <Community />
    </>
  );
}
export function Shops({ page }) {
  let { db, modal } = useApp();
  let list = db.shops.filter(
    (s) =>
      s.active &&
      (page === "Saved"
        ? db.likes.includes(s.id)
        : page === "Kitchens"
          ? s.kitchen
          : page === "Near UIU"
            ? s.km
            : !s.kitchen && !s.km),
  );
  return (
    <Page
      title={page === "Kitchens" ? "Student kitchens" : page}
      action={
        page === "Near UIU" || page === "Shops" ? (
          <Btn onClick={() => modal("fees")}>Delivery fees</Btn>
        ) : (
          <Btn onClick={() => modal("seller")}>Start selling</Btn>
        )
      }
    >
      <div className="grid">
        {list.map((s) => (
          <Shop key={s.id} s={s} />
        ))}
      </div>
      {!list.length && <Empty>Save shops with the heart button.</Empty>}
    </Page>
  );
}
function matches(db, i, q) {
  return [
    i.name,
    db.shops[i.shop].name,
    db.shops[i.shop].aliases,
    db.shops[i.shop].location,
    ["খানস কিচেন খান্স কিচেন", "অলিম্পিয়া", "নেপচুন", "তাওয়াস কিচেন", "ব্রু কফি"][
      i.shop
    ],
    i.shop === 3 ? "Towa's Kitchen" : "",
    categories[i.cat],
  ]
    .join(" ")
    .replaceAll("’", "'")
    .toLowerCase()
    .includes(q.trim().toLowerCase().replaceAll("’", "'"));
}
export function Market() {
  let { db, filters: f, setFilters, modal, add, pickup } = useApp();
  let set = (p) => setFilters({ ...f, ...p });
  let shop = db.shops[f.shop];
  let items = db.items.filter((i) => {
    let s = db.shops[i.shop];
    return (
      s.active &&
      (!shop || s === shop) &&
      matches(db, i, f.q || "") &&
      (f.cat == null || f.cat === "" || i.cat == f.cat) &&
      (!f.budget || i.price < 100) &&
      (!f.special || i.special) &&
      (!f.veg || i.veg) &&
      (!f.stock || available(i)) &&
      (!f.kitchen || s.kitchen) &&
      (!f.minutes || i.minutes + extraMinutes(s, pickup) <= +f.minutes) &&
      (!f.max || i.price <= f.max) &&
      (!f.rating || s.rating >= 4.7)
    );
  });
  if (f.sort === "Price") items.sort((a, b) => a.price - b.price);
  if (f.sort === "Fastest")
    items.sort(
      (a, b) =>
        a.minutes +
        extraMinutes(db.shops[a.shop], pickup) -
        b.minutes -
        extraMinutes(db.shops[b.shop], pickup),
    );
  if (f.sort === "Popular")
    items.sort(
      (a, b) =>
        db.orders.filter((o) => o.items.some((i) => i.id === b.id)).length -
        db.orders.filter((o) => o.items.some((i) => i.id === a.id)).length,
    );
  return (
    <Page
      title={shop?.name || "Explore menu"}
      action={
        <Btn kind="soft" onClick={() => setFilters({})}>
          Clear filters
        </Btn>
      }
    >
      {shop && (
        <p>
          {shop.location} · <b>{feeText(shop, pickup)}</b>{" "}
          {shop.km && !pickup
            ? " · Estimated to UIU · ৳5 per started km, up to ৳25"
            : ""}
          {shop.id === 3 ? "· Listed hours 7 AM – 5 PM" : ""}
        </p>
      )}
      <div className="filters">
        <input
          placeholder="Search menu"
          aria-label="Search menu"
          value={f.q || ""}
          onChange={(e) => set({ q: e.target.value })}
        />
        {[
          ["shop", "All shops", db.shops.map((s) => s.name)],
          ["cat", "All categories", categories],
          ["minutes", "Break length", [10, 15, 20, 30]],
          ["sort", "Sort by", ["Price", "Fastest", "Popular"]],
        ].map(([k, t, ops]) => (
          <select
            aria-label={t}
            key={k}
            value={f[k] ?? ""}
            onChange={(e) => set({ [k]: e.target.value })}
          >
            <option value="">{t}</option>
            {ops.map((x, i) => (
              <option key={x} value={["shop", "cat"].includes(k) ? i : x}>
                {x}
                {k === "minutes" ? " min" : ""}
              </option>
            ))}
          </select>
        ))}
        <input
          type="number"
          min="0"
          placeholder="Max ৳"
          aria-label="Maximum price"
          value={f.max || ""}
          onChange={(e) => set({ max: e.target.value })}
        />
      </div>
      <div className="steps">
        {Object.entries({
          budget: "Under ৳100",
          special: "Specials",
          veg: "Vegetarian",
          stock: "Available",
          kitchen: "Student kitchens",
          rating: "4.7+ shops",
        }).map(([k, v]) => (
          <button
            key={k}
            className={f[k] ? "selected" : ""}
            onClick={() => set({ [k]: !f[k] })}
          >
            {v}
          </button>
        ))}
      </div>
      <small>
        Sample menu and prices · {pickup ? "Pickup" : "Delivery"} ·{" "}
        {items.length} items
      </small>
      <div className="grid">
        {items.map((i) => (
          <article key={i.id} className="food">
            <button className="full" onClick={() => modal({ item: i.id })}>
              <Photo id={i.image} />
              <small>
                {db.shops[i.shop].name} · {i.minutes} min prep <br />
                {feeText(db.shops[i.shop], pickup)}
              </small>
              <h3>{i.name}</h3>
              {db.shops[i.shop].kitchen && (
                <small>
                  {i.stock} left · {i.window || "Flexible pickup"}{" "}
                  {i.deadline && "· Order by " + i.deadline.replace("T", " ")}
                </small>
              )}
            </button>
            <div className="line">
              <b>৳{i.price}</b>
              <Btn disabled={!available(i)} onClick={() => add(i, 1)}>
                {available(i) ? (
                  <>
                    <Plus size={16} />
                    Add
                  </>
                ) : (
                  "Unavailable"
                )}
              </Btn>
            </div>
          </article>
        ))}
      </div>
      {!items.length && <Empty>No dishes match these filters.</Empty>}
    </Page>
  );
}
export function Detail({ id }) {
  let { db, add, pickup } = useApp(),
    i = db.items.find((x) => x.id === id);
  let [qty, set] = useState(1);
  return (
    <Sheet title={i.name}>
      <Photo id={i.image} />
      <p>
        {db.shops[i.shop].name} · {i.minutes} minutes · {i.stock} portions
        <br />
        <b>{feeText(db.shops[i.shop], pickup)}</b>
      </p>
      <p>
        Ingredients · {i.ingredients || "Ask the shop"}
        <br />
        Allergens · {i.allergens || "Information unavailable"}
      </p>
      <Field
        label="Quantity"
        type="number"
        min="1"
        max={i.stock}
        value={qty}
        onChange={(e) => set(+e.target.value)}
      />
      <Btn
        disabled={
          !available(i) || !Number.isInteger(qty) || qty < 1 || qty > i.stock
        }
        onClick={() => add(i, qty)}
      >
        Add to cart · ৳{i.price * qty}
      </Btn>
    </Sheet>
  );
}
