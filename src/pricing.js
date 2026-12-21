// Demo distances to the UIU gate. Runner credits have a separate budget.
export const runnerCredit = 15;
export const feeFor = (s, pickup = false) =>
  pickup ? 0 : s.km ? Math.min(25, 5 * Math.ceil(s.km)) : s.kitchen ? 15 : 0;
export const rewardFor = (o) => (o.pickup ? 0 : runnerCredit);
export const feeText = (s, pickup) =>
  pickup
    ? "Free pickup"
    : s.km
      ? "~" + s.km + " km · ৳" + feeFor(s) + " delivery"
      : s.kitchen
        ? "৳15 delivery"
        : "Free delivery";
export const extraMinutes = (s, pickup) =>
  pickup ? 0 : 5 + Math.ceil(4 * (s.km || 0));
const near = [
  [
    "Lahore Express",
    "Joty’s Garden · Opposite UIU",
    0.6,
    [23.79512, 90.44995],
    "লাহোর এক্সপ্রেস",
    "Chicken Dum Biryani|320|biryani|0,Plain Naan|60|bread|3,Chicken Tikka|210|chicken|10,Chicken Karahi Gosht|420|curry|3,Tandoori Pasta|390|pasta|10",
  ],
  [
    "Chef’s Table Courtside",
    "Madani Avenue · United City",
    0.8,
    [23.80031, 90.45477],
    "শেফস টেবিল শেফস টেবল chefs table",
    "Wok Way · Egg Fried Rice|245|rice|3,Wok Way · Chicken Spring Roll|195|roll|4,Wok Way · Chicken Suimai|345|momo|2,Afghan Grill · Chicken Tikka|395|chicken|10,Afghan Grill · Afghani Dal|380|dal|3,Afghan Grill · Kabuli Chicken|705|biryani|0",
  ],
  [
    "BFC",
    "North Badda · Rupayan Millennium Square",
    3.9,
    [23.78411, 90.42547],
    "বিএফসি Best Fried Chicken",
    "Crispy Fried Chicken|260|chicken|10,Juicy Cheeseburger|225|burger|1,Hot Wings (8 pcs)|250|chicken|4",
  ],
  [
    "KFC",
    "Bashundhara Gate · Adept NR Complex",
    4.8,
    [23.81218, 90.4152],
    "কেএফসি Kentucky Fried Chicken",
    "Classic Zinger Burger|339|burger|1,Hot & Crispy Chicken (1 pc)|179|chicken|10,Spicy Zinger Burger|359|burger|1",
  ],
];
// Append once. Existing shop IDs, carts and non-sample receipts stay intact.
export function ensureNearby(db) {
  if (db.pricingVersion) return db;
  for (const [name, location, km, pin, aliases, menu] of near) {
    const shop = db.shops.length;
    const entries = menu.split(",").map((row, i) => {
      const [name, price, image, cat] = row.split("|");
      return {
        name,
        price: +price,
        image,
        cat: +cat,
        id: 900000 + shop * 100 + i,
        shop,
        stock: 20,
        minutes: 15,
        special: i === 0,
        veg: /Naan|Dal/.test(name),
      };
    });
    db.shops.push({
      id: shop,
      name,
      aliases,
      location,
      description: location.split(" · ")[0],
      km,
      pin,
      active: true,
      image: entries[0].image,
      kitchen: false,
    });
    db.items.push(...entries);
  }
  for (const o of db.orders)
    if (o.sample) {
      o.fee = feeFor(db.shops[o.shop], o.pickup);
      o.total = o.subtotal + o.fee - o.discount;
    }
  db.pricingVersion = 2;
  return db;
}
