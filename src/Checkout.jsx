import { feeFor, runnerCredit } from "./pricing.js";
import React, { useState } from "react";
import {
  useApp,
  Photo,
  Btn,
  Field,
  Page,
  Sheet,
  Empty,
  Steps,
  values,
} from "./ui";
import { zones, student, clock, time, day } from "./data";
import { place, pay } from "./orders";
export function Checkout() {
  const {
    db,
    change,
    go,
    modal,
    role,
    pickup,
    setPickup,
    location,
    setLocation,
    profile,
  } = useApp();
  const [promo, setPromo] = useState(false),
    [room, setRoom] = useState("");
  let rows = db.cart.map((c) => ({
    ...db.items.find((i) => i.id === c.id),
    qty: c.qty,
  }));
  if (!rows.length)
    return (
      <Page title="Your cart">
        <Empty>
          Your cart is empty.<Btn onClick={() => go("Menu")}>Explore food</Btn>
        </Empty>
      </Page>
    );
  const sub = rows.reduce((sum, i) => sum + i.qty * i.price, 0),
    shop = db.shops[rows[0].shop],
    fee = feeFor(shop, pickup),
    discount = promo && sub >= 100 ? 10 : 0;
  function adjust(id, n) {
    change((d) => {
      let row = d.cart.find((i) => i.id === id);
      row.qty += n;
      d.cart = d.cart.filter((c) => c.qty > 0);
    });
  }
  function submit(e) {
    let info = values(e);
    if (role !== student) {
      modal("login");
      return;
    }
    if (info.slot !== "ASAP" && +info.slot < time())
      return alert("Please select a future time");
    let id;
    if (
      change((d) => {
        id = place(d, {
          ...info,
          pickup,
          promo,
          destination: pickup
            ? d.shops[rows[0].shop].location
            : location + (location === "Classroom" ? " " + room : ""),
        });
      })
    ) {
      go("Orders");
      modal({ order: id });
    }
  }
  return (
    <Page title="Your cart">
      <form className="columns" onSubmit={submit}>
        <article className="panel">
          <div className="line">
            <h2>{db.shops[rows[0].shop].name}</h2>
            <button
              type="button"
              className="link"
              onClick={() => change((d) => (d.cart = []))}
            >
              Clear cart
            </button>
          </div>
          {rows.map((i) => (
            <div className="line row" key={i.id}>
              <Photo id={i.image} />
              <div className="grow">
                {i.name}
                <br />
                <b>৳{i.price * i.qty}</b>
              </div>
              <button
                className="round"
                type="button"
                onClick={() => adjust(i.id, -1)}
              >
                −
              </button>
              {i.qty}
              <button
                className="round"
                disabled={i.qty >= i.stock}
                type="button"
                onClick={() => adjust(i.id, 1)}
              >
                +
              </button>
            </div>
          ))}
          <button className="link" type="button" onClick={() => go("Menu")}>
            + Add more items
          </button>
          <Field
            label="Special instructions"
            name="note"
            placeholder="Less spicy, no onions…"
          />
          {sub >= 100 && (
            <label>
              <input
                type="checkbox"
                checked={promo}
                onChange={(e) => setPromo(e.target.checked)}
              />{" "}
              Apply ৳10 student discount
            </label>
          )}
          <p>
            Subtotal · ৳{sub}
            <br />
            {pickup ? "Pickup" : "Delivery"} · ৳{fee}
            <br />
            <small>
              {pickup
                ? shop.location
                : shop.km
                  ? "~" + shop.km + " km to UIU · ৳5 per started km · ৳25 cap"
                  : shop.kitchen
                    ? "Student kitchen rate"
                    : "Free campus canteen delivery"}
            </small>
            <br />
            Discount · −৳{discount}
          </p>
          <h2>Total ৳{sub + fee - discount}</h2>
        </article>
        <article className="panel">
          <h2>Checkout</h2>
          {role !== student ? (
            <Btn type="button" onClick={() => modal("login")}>
              Sign in to checkout
            </Btn>
          ) : (
            <>
              <Field
                label="Name"
                name="name"
                defaultValue={profile.name}
                required
              />
              <Field
                label="Student ID"
                name="sid"
                defaultValue={profile.sid}
                required
              />
              <Field
                label="Mobile"
                name="phone"
                defaultValue="01000000000"
                pattern="01[0-9]{9}"
                required
              />
              <Field
                label="Order type"
                value={pickup ? "Pickup" : "Delivery"}
                options={["Delivery", "Pickup"]}
                onChange={(e) => setPickup(e.target.value === "Pickup")}
              />
              {!pickup && (
                <>
                  <Field
                    label="Deliver to"
                    options={zones}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                  {location === "Classroom" && (
                    <Field
                      label="Room number"
                      required
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                    />
                  )}
                </>
              )}
              <Field
                label={pickup ? "Collection time" : "Delivery time"}
                name="slot"
                options={[
                  "ASAP",
                  ...Array.from({ length: 16 }, (_, n) => {
                    let t = (Math.ceil(time() / 900000) + 1 + n) * 900000;
                    return {
                      value: t,
                      label:
                        day(t) + " · " + clock(t) + " – " + clock(t + 900000),
                    };
                  }),
                ]}
              />
              <Field
                label={"Payment · Wallet ৳" + db.balance}
                name="method"
                options={[
                  "Wallet",
                  pickup ? "Cash at pickup" : "Cash on delivery",
                ]}
              />
              <Btn>Place order · ৳{sub + fee - discount}</Btn>
            </>
          )}
        </article>
      </form>
    </Page>
  );
}
export function Wallet() {
  let { db, role, change } = useApp();
  let list = db.ledger.filter((x) => x.user === role);
  return (
    <Page title={role === student ? "Wallet" : "Earnings"}>
      <article className="panel">
        <h1>
          ৳
          {role === student
            ? db.balance
            : list.reduce((a, x) => a + x.amount, 0)}
        </h1>
        {role === student ? (
          <Btn onClick={() => change((d) => pay(d, 500, "Demo top-up"))}>
            Top up ৳500
          </Btn>
        ) : (
          <p>
            Today ৳
            {list.filter((x) => day(x.date) === day()).length * runnerCredit} ·
            Last 7 days ৳
            {list.filter((x) => time() - x.date < 604800000).length *
              runnerCredit}
          </p>
        )}
        <h2>Transactions</h2>
        {list.map((x, i) => (
          <div key={i} className="line row">
            <span>
              {x.title} · {clock(x.date)}
            </span>
            <b>৳{x.amount}</b>
          </div>
        ))}
        {!list.length && <p>No transactions yet.</p>}
      </article>
    </Page>
  );
}
