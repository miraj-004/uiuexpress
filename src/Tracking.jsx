import { rewardFor } from "./pricing.js";
import { tripFor } from "./delivery.js";
import React, { useState } from "react";
import {
  Page,
  Btn,
  Empty,
  Steps,
  Field,
  useApp,
  Sheet,
  values,
  upload,
  stars,
} from "./ui";
import { student, runner, owner, admin, time, clock, zones } from "./data";
import { finished, live, transition, flow, notify } from "./orders";
import { OrderMap } from "./CampusMap";
import { minutes, zoneFor } from "./campus";
import { MessageCircle, Route } from "lucide-react";
export function visible(db, role, shop) {
  return db.orders.filter(
    (o) =>
      role === admin ||
      (role === owner && o.shop === shop) ||
      (role === student && !o.sample) ||
      (role.startsWith(runner) &&
        !o.pickup &&
        (o.assigned === role || (o.status === "Ready" && !o.assigned))),
  );
}
export function Orders() {
  let { db, role, shop, modal, change } = useApp();
  let [tab, set] = useState("All"),
    [from, start] = useState("Cafeteria"),
    [to, end] = useState(zones[0]);
  let running = role.startsWith(runner),
    online = db.online[role] !== false;
  let score = (o) =>
    Number(zoneFor(o.destination) === to) +
    Number((o.origin || db.shops[o.shop].location) === from);
  let list = visible(db, role, shop).filter(
    (o) =>
      tab === "All" ||
      tab === o.status ||
      (tab === "Active" && live(o)) ||
      (tab === "History" && !live(o)),
  );
  if (running)
    list = list
      .filter((o) => o.assigned || online)
      .sort((a, b) => score(b) - score(a));
  let completed = db.orders.filter((o) => o.assigned === role && finished(o)),
    ratings = completed.filter((o) => o.runnerRating);
  return (
    <Page
      title={
        running ? "Delivery tasks" : role === owner ? "Kitchen queue" : "Orders"
      }
    >
      {running && (
        <article className="panel">
          <div className="line">
            <h3>
              {completed.length} deliveries · ★{" "}
              {ratings.length
                ? (
                    ratings.reduce((a, o) => a + o.runnerRating, 0) /
                    ratings.length
                  ).toFixed(1)
                : "New"}
            </h3>
            <Btn onClick={() => change((d) => (d.online[role] = !online))}>
              {online ? "Online" : "Offline"}
            </Btn>
          </div>
          <div className="columns">
            <Field
              label="Starting from"
              options={zones}
              value={from}
              onChange={(e) => start(e.target.value)}
            />
            <Field
              label="Heading to"
              options={zones}
              value={to}
              onChange={(e) => end(e.target.value)}
            />
          </div>
          <small>
            Matching requests appear first. Go online to handle tasks.
          </small>
        </article>
      )}
      <Steps
        options={
          role === owner
            ? ["All", "Placed", "Accepted", "Preparing", "Ready", "History"]
            : ["All", "Active", "History"]
        }
        choose={set}
        current={tab}
      />
      {list.map((o) => (
        <button
          key={o.id}
          className="panel full"
          onClick={() => modal({ order: o.id })}
        >
          <div className="line">
            <strong>
              {o.id} · {db.shops[o.shop].name}
            </strong>
            <b className="badge">{o.status}</b>
          </div>
          <p>
            {o.items.map((i) => i.qty + " × " + i.name).join(", ")} · ৳{o.total}
          </p>
          <small>
            {o.pickup ? "Pickup" : "Delivery"} · {o.destination} ·{" "}
            {o.slot === "ASAP" ? "ASAP" : clock(+o.slot)}{" "}
            {running &&
              " · " +
                (score(o) === 2 ? "On your route · " : "") +
                minutes(tripFor(o, db.shops).seconds) +
                " · Earn ৳" +
                rewardFor(o)}
          </small>
        </button>
      ))}
      {!list.length && <Empty>No orders here yet.</Empty>}
    </Page>
  );
}
export function Ticket({ id }) {
  let { db, role, change, modal, go } = useApp(),
    o = db.orders.find((x) => x.id === id);
  if (!o) return null;
  let sequence = flow(o),
    next = sequence[sequence.indexOf(o.status) + 1];
  let ahead = db.orders.filter(
    (x) =>
      x.shop === o.shop &&
      x.date < o.date &&
      ["Placed", "Accepted", "Preparing"].includes(x.status),
  ).length;
  function advance(state) {
    let reason = state === "Rejected" ? prompt("Reason for rejection") : null;
    if (state === "Rejected" && !reason) return;
    change((d) => transition(d, id, state, role, reason));
  }
  let action =
    next &&
    live(o) &&
    ((role === owner &&
      [
        "Placed",
        "Accepted",
        "Preparing",
        ...(o.pickup ? ["Ready"] : []),
      ].includes(o.status)) ||
      (role.startsWith(runner) && !o.pickup));
  return (
    <Sheet title="Order details">
      <div className="ticket">
        <div className="line">
          <strong>UIU EXPRESS</strong>
          {o.pickup ? "Pickup" : "Delivery"}
        </div>
        <h1>{id}</h1>
        <b>
          {o.status} {o.reason}
        </b>
        <p>
          {db.shops[o.shop].name} · {o.destination}
        </p>
        {["Placed", "Accepted", "Preparing"].includes(o.status) && (
          <small>
            {ahead} ahead · Estimated{" "}
            {Math.max(...o.items.map((i) => i.minutes)) + ahead * 3} min
          </small>
        )}
      </div>
      {!o.pickup &&
        !o.sample &&
        (live(o) || finished(o)) &&
        (!role.startsWith(runner) || o.assigned === role) && (
          <Btn onClick={() => go("Track", o.id)}>
            <Route size={18} />
            Track delivery
          </Btn>
        )}
      {live(o) && (
        <div className="track">
          {sequence.map((s, i) => (
            <span
              key={s}
              className={i <= sequence.indexOf(o.status) ? "done" : ""}
            >
              {s}
            </span>
          ))}
        </div>
      )}
      {!o.pickup && (live(o) || finished(o)) && <OrderMap order={o} />}
      <p>
        {o.name} · {o.phone} · {o.slot === "ASAP" ? "ASAP" : clock(+o.slot)}{" "}
        {o.assigned && " · " + o.assigned}
      </p>
      {o.items.map((i) => (
        <div className="line" key={i.id}>
          {i.qty} × {i.name}
          <b>৳{i.price * i.qty}</b>
        </div>
      ))}
      <p>{o.note}</p>
      {o.rating && (
        <p>
          Shop ★{o.rating} · {o.feedback}
        </p>
      )}
      <small>
        Delivery ৳{o.fee}
        {o.km && !o.pickup ? " · ~" + o.km + " km" : ""} · Discount ৳
        {o.discount} · {o.method}
      </small>
      <h3>Total ৳{o.total}</h3>
      <div className="actions">
        {action && (
          <Btn onClick={() => advance(next)}>
            {{
              Accepted: "Accept order",
              Preparing: "Start preparing",
              Ready: "Mark ready",
              Collected: "Confirm collection",
              Assigned: "Accept delivery",
            }[next] || next}
          </Btn>
        )}
        {o.status === "Placed" && role === owner && (
          <Btn kind="soft" onClick={() => advance("Rejected")}>
            Reject
          </Btn>
        )}
        {o.status === "Placed" && role === student && (
          <Btn kind="soft" onClick={() => advance("Cancelled")}>
            Cancel order
          </Btn>
        )}
        {role !== admin &&
          !o.sample &&
          (role === student || role === owner || o.assigned === role) && (
            <Btn kind="soft" onClick={() => modal({ chat: id })}>
              <MessageCircle />
              Chat
            </Btn>
          )}
        {role === student && finished(o) && (
          <>
            <Btn onClick={() => modal({ rate: id })}>
              {o.rating ? "View rating" : "Rate order"}
            </Btn>
            <Btn kind="soft" onClick={() => modal({ report: id })}>
              Report issue
            </Btn>
          </>
        )}
      </div>
    </Sheet>
  );
}
export function Chat({ id, recipient }) {
  let { db, role, change, modal } = useApp(),
    o = db.orders.find((x) => x.id === id);
  let people = [student, owner, o.assigned].filter((p) => p && p !== role);
  let [to, set] = useState(
      (people.includes(recipient) && recipient) ||
        db.messages.findLast((m) => m.to === role && m.id === id)?.from ||
        people[0],
    ),
    [body, type] = useState("");
  function send(e) {
    e.preventDefault();
    if (!body.trim()) return;
    change((d) => {
      d.messages.push({ id, to, from: role, body, date: time() });
      notify(d, to, "Message from " + role, id);
    });
    type("");
  }
  return (
    <Sheet title={"Chat · " + id}>
      <Steps options={people} current={to} choose={set} />
      {db.messages
        .filter(
          (m) =>
            m.id === id &&
            ((m.to === to && m.from === role) ||
              (m.to === role && m.from === to)),
        )
        .map((m, i) => (
          <p key={i} className={m.from === role ? "mine" : "bubble"}>
            {m.body} <small>{clock(m.date)}</small>
          </p>
        ))}
      <button className="link" onClick={() => type("আমি লাইব্রেরির সামনে আছি।")}>
        আমি লাইব্রেরির সামনে আছি।
      </button>
      <form className="flex" onSubmit={send}>
        <input
          value={body}
          onChange={(e) => type(e.target.value)}
          placeholder="Write a message"
          required
        />
        <Btn>Send</Btn>
      </form>
      <button onClick={() => modal({ order: id })}>Back to order</button>
    </Sheet>
  );
}
export function Feedback({ id, rate }) {
  let { db, role, change, modal, go } = useApp(),
    o = db.orders.find((x) => x.id === id);
  let [image, set] = useState();
  function submit(e) {
    let v = values(e);
    if (
      change((d) => {
        if (rate)
          Object.assign(
            d.orders.find((x) => x.id === id),
            {
              rating: +v.shop,
              runnerRating: +v.runner || 0,
              feedback: v.description,
            },
          );
        else {
          let ticket = "T-" + (101 + d.tickets.length);
          d.tickets.unshift({
            ...v,
            id: ticket,
            order: id,
            image,
            status: "Submitted",
          });
          notify(d, admin, ticket + " submitted", id);
        }
      })
    ) {
      go(rate ? "Orders" : "Tickets");
    }
  }
  return (
    <Sheet title={(rate ? "Review " : "Report ") + id}>
      {rate && o.rating ? (
        <p>
          Shop ★{o.rating}{" "}
          {o.runnerRating ? " · Runner ★" + o.runnerRating : ""}
          <br />
          {o.feedback}
        </p>
      ) : (
        <form onSubmit={submit}>
          {rate ? (
            <>
              <Field name="shop" label="Shop" options={stars} />
              {!o.pickup && (
                <Field name="runner" label="Runner" options={stars} />
              )}
            </>
          ) : (
            <>
              <Field
                name="item"
                label="Item"
                options={o.items.map((i) => i.name)}
              />
              <Field
                label="Category"
                name="category"
                options={[
                  "Packaging",
                  "Food quality",
                  "Hygiene concern",
                  "Incorrect order",
                  "Missing item",
                  "Late delivery",
                  "Payment issue",
                  "Runner behaviour",
                  "Other",
                ]}
              />
              <Field
                label="Preferred resolution"
                name="resolution"
                options={["Replacement", "Refund review", "Investigation"]}
              />
              <Field
                type="file"
                accept="image/*"
                label="Evidence"
                onChange={(e) => upload(e.target.files[0], set)}
              />
              {image && <img src={image} />}
            </>
          )}
          <Field
            name="description"
            label="Describe your experience"
            required={!rate}
          />
          <Btn>Submit</Btn>
        </form>
      )}
    </Sheet>
  );
}
export function Tickets() {
  let { db, role, change } = useApp();
  return (
    <Page title="Complaint tickets">
      {!db.tickets.length && (
        <Empty>Report issues from a completed order.</Empty>
      )}
      {db.tickets.map((t) => (
        <article className="panel" key={t.id}>
          <h3>
            {t.id} · {t.order} · {t.status}
          </h3>
          <p>
            {t.item} · {t.category} · {t.resolution}
          </p>
          <p>{t.description}</p>
          {t.image && <img width="170" src={t.image} />}
          <p>{t.response}</p>
          {role === admin && (
            <form
              onSubmit={(e) => {
                let v = values(e);
                change((d) => {
                  Object.assign(
                    d.tickets.find((x) => x.id === t.id),
                    v,
                  );
                  notify(d, student, t.id + " " + v.status, t.order);
                });
              }}
            >
              <Field
                name="status"
                label="Status"
                defaultValue={t.status}
                options={[
                  "Submitted",
                  "Under review",
                  "Investigating",
                  "Resolved",
                  "Closed",
                ]}
              />
              <Field
                label="Reply"
                name="response"
                defaultValue={t.response}
                required
              />
              <Btn>Update ticket</Btn>
            </form>
          )}
        </article>
      ))}
    </Page>
  );
}
