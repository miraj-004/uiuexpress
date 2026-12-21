import React, { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useApp } from "./ui";
import { feeFor } from "./pricing";

export function DeliveryFees() {
  const { modal } = useApp();
  return (
    <button
      type="button"
      className="deliveryFees"
      onClick={() => modal("fees")}
    >
      <MapPin size={18} aria-hidden="true" />
      <span>Free canteen delivery</span>
      <span aria-hidden="true">·</span>
      <b>Nearby from ৳5</b>
      <ArrowUpRight size={18} aria-hidden="true" />
    </button>
  );
}

export function FeeGuide() {
  const { db, browse } = useApp();
  const [km, set] = useState(0.8);
  return (
    <div className="fees">
      <h3>Free from campus canteens</h3>
      <p>
        Delivery from Khan’s Kitchen, Olympia, Neptune, Toua’s Kitchen and Brew
        Coffee is free. Student kitchens charge ৳15. Pickup is always free.
      </p>
      <h3>Outside campus</h3>
      <p>
        ৳5 per started kilometre to UIU, capped at ৳25 per order. Distances and
        prices are demo estimates.
      </p>
      <label>
        Try a distance
        <output>
          {km.toFixed(1)} km · ৳{feeFor({ km })}
        </output>
        <input
          aria-label="Try a delivery distance"
          type="range"
          min=".1"
          max="8"
          step=".1"
          value={km}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {db.shops
        .filter((s) => s.active && s.km)
        .map((s) => (
          <button
            className="line"
            key={s.id}
            onClick={() => browse({ shop: s.id })}
          >
            <span>
              {s.name}
              <small>~{s.km} km</small>
            </span>{" "}
            <b>
              ৳{feeFor(s)} <ArrowUpRight size={17} />
            </b>
          </button>
        ))}
    </div>
  );
}
