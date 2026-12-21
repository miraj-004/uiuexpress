import { rewardFor } from "./pricing.js";
import React, { useState } from "react";
import {
  useApp,
  Field,
  Btn,
  Sheet,
  Page,
  Photo,
  Empty,
  values,
  upload,
} from "./ui";
import {
  owner,
  runner,
  zones,
  images,
  categories,
  admin,
  day,
  time,
} from "./data";
import { live, finished } from "./orders";
export function BusinessForm({ mode, id }) {
  let { db, change, modal, shop, go } = useApp();
  let item = mode === "item",
    application = ["runner", "seller", "outlet"].includes(mode),
    run = mode === "runner";
  let old = (item ? db.items : db.shops).find((x) => x.id === id) || {};
  let [image, setImage] = useState(old.image);
  function submit(e) {
    let v = values(e);
    if (
      change((d) => {
        if (application) {
          d.applications.unshift({
            ...v,
            id: Date.now(),
            image,
            role: run ? runner : owner,
            kitchen: mode === "seller",
            status: "Pending",
          });
          return;
        }
        if (item) {
          let data = {
            ...v,
            price: +v.price,
            stock: +v.stock,
            minutes: +v.minutes,
            cat: +v.cat,
            shop,
            image: image || images[v.cat],
            veg: !!v.veg,
            special: !!v.special,
          };
          if (id == null) d.items.push({ ...data, id: Date.now() });
          else
            Object.assign(
              d.items.find((x) => x.id === id),
              data,
            );
        } else {
          let data = { ...v, image: image || "rice", kitchen: !!v.kitchen };
          if (old.km) data.km = Number(v.km);
          if (id == null)
            d.shops.push({ ...data, id: d.shops.length, active: true });
          else Object.assign(d.shops[id], data);
        }
      })
    ) {
      if (application) modal("pending");
      else modal(null);
    }
  }
  return (
    <Sheet
      title={
        application
          ? run
            ? "Runner application"
            : "Seller application"
          : (id == null ? "Add " : "Edit ") + (item ? "menu item" : "shop")
      }
    >
      <form onSubmit={submit}>
        <Field
          label={application ? "Your name" : item ? "Item name" : "Shop name"}
          name="name"
          required
          defaultValue={old.name}
        />
        {application && (
          <>
            <Field name="sid" label="Student or staff ID" required />
            <Field name="contact" label="Contact" required />
            {!run && (
              <>
                <Field name="shop" label="Business name" required />
                <Field label="Selling days" name="days" />
                <Field
                  label="Daily capacity"
                  name="capacity"
                  type="number"
                  min="1"
                />
              </>
            )}
          </>
        )}
        {item ? (
          <>
            <Field
              name="cat"
              label="Category"
              options={categories.map((label, value) => ({ label, value }))}
              defaultValue={old.cat}
            />
            {[
              ["price", "Price (৳)"],
              ["stock", "Available portions"],
              ["minutes", "Preparation (min)"],
            ].map(([k, l]) => (
              <Field
                key={k}
                name={k}
                label={l}
                required
                type="number"
                min={k === "stock" ? 0 : 1}
                defaultValue={old[k]}
              />
            ))}
            <Field
              label="Ingredients"
              name="ingredients"
              defaultValue={old.ingredients}
            />
            <Field
              label="Allergens"
              name="allergens"
              defaultValue={old.allergens}
            />
            <Field
              label="Preorder deadline (Dhaka)"
              type="datetime-local"
              name="deadline"
              defaultValue={old.deadline}
            />
            <Field
              label="Pickup / delivery window"
              name="window"
              defaultValue={old.window}
            />
            <label>
              <input type="checkbox" name="veg" defaultChecked={old.veg} />{" "}
              Vegetarian
            </label>
            <label>
              <input
                type="checkbox"
                name="special"
                defaultChecked={old.special}
              />{" "}
              Today’s special
            </label>
          </>
        ) : (
          !run && (
            <>
              <Field
                label="Description and cuisine"
                name="description"
                defaultValue={old.description}
              />
              <Field
                label="Pickup zone"
                name="location"
                defaultValue={old.location || "Cafeteria"}
                options={old.km ? [old.location] : zones}
              />
              {old.km > 0 && (
                <Field
                  label="Estimated distance to UIU (km)"
                  name="km"
                  type="number"
                  min="0.1"
                  step="0.1"
                  defaultValue={old.km}
                  required
                />
              )}
              {!application && !old.km && (
                <label>
                  <input
                    type="checkbox"
                    name="kitchen"
                    defaultChecked={old.kitchen}
                  />{" "}
                  Student kitchen
                </label>
              )}
            </>
          )
        )}
        {!run && (
          <>
            <Field
              label="Cover photo"
              type="file"
              accept="image/*"
              onChange={(e) => upload(e.target.files[0], setImage)}
            />
            {image && <Photo id={image} />}
          </>
        )}
        <Btn>{application ? "Send application" : "Save changes"}</Btn>
      </form>
    </Sheet>
  );
}
export function Management({ page }) {
  let { db, shop, change, modal } = useApp();
  if (page === "Approvals")
    return (
      <Page title="Account approvals">
        {db.applications.map((a) => (
          <article key={a.id} className="panel">
            <h3>
              {a.name} · {a.role} · {a.status}
            </h3>
            <p>
              {a.shop} {a.days} {a.capacity && a.capacity + " portions"}{" "}
              {a.contact} {a.sid} {a.reason}
            </p>
            {a.status === "Pending" && (
              <div className="actions">
                {["Approve", "Reject"].map((b) => (
                  <Btn
                    key={b}
                    kind={b === "Reject" ? "soft" : ""}
                    onClick={() => {
                      let reason = b === "Reject" ? prompt("Reason") : "";
                      if (b === "Reject" && !reason) return;
                      change((d) => {
                        let app = d.applications.find((x) => x.id === a.id);
                        if (app.status !== "Pending") return;
                        app.reason = reason;
                        app.status = reason ? "Rejected" : "Approved";
                        if (!reason && a.role === owner) {
                          app.shopId = d.shops.length;
                          d.shops.push({
                            id: app.shopId,
                            name: a.shop,
                            seller: a.name,
                            active: true,
                            image: a.image || "biryani",
                            kitchen: a.kitchen,
                            location: a.location || "Cafeteria",
                            description: a.description || "New campus shop",
                          });
                        }
                      });
                    }}
                  >
                    {b}
                  </Btn>
                ))}
              </div>
            )}
          </article>
        ))}
      </Page>
    );
  let item = page === "Inventory",
    mode = item ? "item" : "shop",
    list = item ? db.items.filter((i) => i.shop === shop) : db.shops;
  return (
    <Page
      title={page}
      action={<Btn onClick={() => modal({ mode })}>Add {mode}</Btn>}
    >
      {list.map((i) => (
        <article key={i.id} className="panel line wrap">
          <Photo id={i.image} />
          <div className="grow">
            <h3>{i.name}</h3>
            {item ? "৳" + i.price + " · " + i.stock + " left" : i.location}
          </div>
          <Btn kind="soft" onClick={() => modal({ mode, id: i.id })}>
            Edit
          </Btn>
          <Btn
            onClick={() =>
              change((d) => {
                if (!item) {
                  d.shops[i.id].active = !i.active;
                  return;
                }
                let x = d.items.find((x) => x.id === i.id);
                if (x.stock) {
                  x.previous = x.stock;
                  x.stock = 0;
                } else x.stock = x.previous || 1;
              })
            }
          >
            {item
              ? i.stock
                ? "Mark sold out"
                : "Restock"
              : i.active
                ? "Deactivate"
                : "Activate"}
          </Btn>
          {item && (
            <button
              onClick={() => {
                if (confirm("Remove item?"))
                  change((d) => {
                    d.items = d.items.filter((x) => x.id !== i.id);
                    d.cart = d.cart.filter((x) => x.id !== i.id);
                  });
              }}
            >
              Remove
            </button>
          )}
        </article>
      ))}
    </Page>
  );
}
export function Reports() {
  let { db, role, shop } = useApp(),
    [start, from] = useState(day()),
    [end, to] = useState(day()),
    [type, set] = useState(role === owner ? "Daily sales" : "Overall orders");
  let list = db.orders.filter(
    (o) =>
      (role === admin || o.shop === shop) &&
      day(o.date) >= start &&
      day(o.date) <= end &&
      (!["Delivery performance", "Runner earnings"].includes(type) ||
        !o.pickup),
  );
  let done = list.filter(finished),
    revenue = done.reduce((a, o) => a + o.total - o.fee, 0),
    credits = done.reduce((a, o) => a + rewardFor(o), 0);
  let metrics = {
    Orders: list.length,
    Completed: done.length,
    "Sales (BDT)": revenue,
    "Delivery fees (BDT)": done.reduce((a, o) => a + o.fee, 0),
    "Runner credits": credits,
    "Items sold": done.reduce(
      (n, o) => n + o.items.reduce((a, i) => a + i.qty, 0),
      0,
    ),
    Deliveries: done.filter((o) => !o.pickup).length,
  };
  let head = [
      "Token",
      "Shop",
      "Status",
      "Runner",
      "Sales BDT",
      "Delivery BDT",
      "Credits",
    ],
    rows = list.map((o) => [
      o.id,
      db.shops[o.shop].name,
      o.status,
      o.assigned || "—",
      finished(o) ? o.total - o.fee : 0,
      finished(o) ? o.fee : 0,
      finished(o) ? rewardFor(o) : 0,
    ]);
  async function pdf() {
    const { jsPDF } = await import("jspdf"),
      { autoTable } = await import("jspdf-autotable");
    let doc = new jsPDF();
    doc.setTextColor("#bc4700");
    doc.setFontSize(18);
    doc.text("UIU Express | " + type, 14, 19);
    doc.setFontSize(10);
    doc.setTextColor("#222222");
    doc.text(
      start + " to " + end + "    |    Generated " + new Date().toISOString(),
      14,
      29,
    );
    Object.entries(metrics).forEach(([k, v], n) =>
      doc.text(k + ": " + v, 14 + (n % 3) * 62, 38 + Math.floor(n / 3) * 7),
    );
    autoTable(doc, {
      head: [head],
      body: rows.map((row) =>
        row.map((v) =>
          typeof v === "string" ? v.replaceAll("’", "\u0027") : v,
        ),
      ),
      startY: 53,
      headStyles: { fillColor: "#bc4700" },
      didDrawPage: (d) => doc.text("Page " + d.pageNumber, 14, 288),
    });
    doc.save("UIU-" + type + ".pdf");
  }
  return (
    <Page title="Reports" action={<Btn onClick={pdf}>Download PDF</Btn>}>
      <div className="filters">
        <Field
          label="Report"
          options={
            role === owner
              ? ["Daily sales", "Monthly sales"]
              : [
                  "Overall orders",
                  "Daily sales",
                  "Monthly sales",
                  "Delivery performance",
                  "Runner earnings",
                ]
          }
          value={type}
          onChange={(e) => {
            let t = e.target.value;
            set(t);
            from(t === "Monthly sales" ? day().slice(0, 8) + "01" : day());
            to(day());
          }}
        />
        <Field
          label="From"
          type="date"
          max={end}
          value={start}
          onChange={(e) => from(e.target.value)}
        />
        <Field
          label="Through"
          type="date"
          min={start}
          value={end}
          onChange={(e) => to(e.target.value)}
        />
      </div>
      <div className="stats">
        {Object.entries(metrics).map(([k, v]) => (
          <article className="panel" key={k}>
            {k}
            <h2>{v}</h2>
          </article>
        ))}
      </div>
      <div className="panel">
        <h3>Orders by shop</h3>
        {db.shops
          .filter((s) => list.some((o) => o.shop === s.id))
          .map((s) => (
            <p key={s.id}>
              {s.name}{" "}
              <progress
                value={list.filter((o) => o.shop === s.id).length}
                max={list.length}
              />{" "}
              {list.filter((o) => o.shop === s.id).length}
            </p>
          ))}
      </div>
      <Analytics list={list} db={db} />
      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  );
}
function Analytics({ list, db }) {
  const group = (rows, label, weight = () => 1) => {
    const counts = new Map();
    for (const row of rows) {
      const key = label(row);
      counts.set(key, (counts.get(key) || 0) + weight(row));
    }
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6);
  };
  const delivered = list.filter((o) => o.status === "Delivered");
  const closed = list.filter(finished);
  let charts = [
    [
      "Sales by day (BDT)",
      group(
        closed,
        (o) => day(o.date),
        (o) => o.total - o.fee,
      ),
    ],
    [
      "Busiest hours",
      group(
        list,
        (o) =>
          String(new Date(o.date + 21600000).getUTCHours()).padStart(2, "0") +
          ":00",
      ),
    ],
    [
      "Best sellers",
      group(
        closed.flatMap((o) => o.items),
        (i) => i.name,
        (i) => i.qty,
      ),
    ],
    ["Runner deliveries", group(delivered, (o) => o.assigned)],
    ["Order status", group(list, (o) => o.status)],
    [
      "Complaints by type",
      group(
        db.tickets.filter((t) => list.some((o) => o.id === t.order)),
        (t) => t.category,
      ),
    ],
  ];
  return (
    <section className="stats">
      {charts.map(([title, rows]) => (
        <article className="panel" key={title}>
          <h3>{title}</h3>
          {rows.length ? (
            rows.map(([label, n]) => (
              <div key={label} className="bar">
                <div className="line">
                  <small>{label}</small>
                  <b>{n}</b>
                </div>
                <progress max={rows[0][1] || 1} value={n} />
              </div>
            ))
          ) : (
            <p>No records in this period.</p>
          )}
        </article>
      ))}
    </section>
  );
}
