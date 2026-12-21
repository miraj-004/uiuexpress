import { ensureNearby } from "./pricing.js";
export const zones = [
  "Library Entrance",
  "Main Entrance",
  "Academic Building Lobby",
  "Cafeteria",
  "Football Field",
  "Student Lounge",
  "Department Office Area",
  "Classroom",
];
export const categories = [
  "Biryani",
  "Burgers",
  "Momo",
  "Rice & Curry",
  "Snacks",
  "Coffee",
  "Desserts",
  "Breakfast",
  "Drinks",
  "Essentials",
  "Fast Food",
  "Homemade",
];
export const images =
  "biryani burger momo curry snacks coffee brownie bread juice water shawarma khichuri".split(
    " ",
  );
export const pic = (id) =>
  id?.startsWith("data:")
    ? id
    : globalThis.localPhotos?.["./food/" + id + ".jpg"] ||
      "./food/" + id + ".jpg";
export const names = [
  "Khan’s Kitchen",
  "Olympia",
  "Neptune",
  "Toua’s Kitchen",
  "Brew Coffee",
  "Campus Handi",
  "The Momo Corner",
  "Bashar Ranna",
  "The Brownie Lab",
  "Polao Project",
  "Adda & Achar",
  "Mirpur Biryani Box",
];
const covers =
  "biryani burger chicken shawarma coldcoffee khichuri momo fish brownie rice snacks curry".split(
    " ",
  );
const menus = [
  "Chicken Rice Bowl|160|rice|3,Milk Tea|20|tea|8,Chicken Biryani|150|biryani|0,Beef Tehari|160|biryani|0,ভাত ও ডাল|50|dal|3,ভাত ও গরুর মাংস|180|curry|3,ভাত ও মাছ|130|fish|3",
  "Chicken Burger|120|burger|1,Chicken Sandwich|80|sandwich|10,Singara|15|snacks|4,Chicken Roll|50|roll|4,Double Burger|180|burger|1,Orange Juice|70|juice|8",
  "Fried Chicken|110|chicken|10,Chicken Pasta|120|pasta|10,Veg Khichuri|65|khichuri|7,Paratha|15|bread|7,Dal & Paratha|40|dal|7,Mineral Water|20|water|9",
  "Shawarma|110|shawarma|10,Chicken Momo|100|momo|2,Chicken Wrap|90|roll|10,Vegetable Sandwich|65|sandwich|10,Samosa|20|snacks|4,Lemonade|50|juice|8",
  "Cold Coffee|100|coldcoffee|5,Cappuccino|120|coffee|5,Black Coffee|60|coffee|5,Chocolate Cake|90|cake|6,Firni|50|dessert|6,Bottled Water|20|water|9",
  "Bhuna Khichuri|140|khichuri|11,Beef Curry|130|curry|3",
  "Steamed Momo|100|momo|2,Chicken Dumplings|120|momo|2",
  "মাছ ভাত|130|fish|11,Mixed Vegetables|50|vegetables|11",
  "Chocolate Brownie|70|brownie|6,Cake Slice|85|cake|6",
  "Polao & Chicken Korma|190|rice|11,Morog Polao|180|biryani|0",
  "Spicy Singara|20|snacks|4,Payesh|60|dessert|6",
  "Kacchi Biryani|210|biryani|0,Beef Biryani|180|biryani|0",
];
export const key = "uiu-express-v1";
export const time = () => Date.now();
export const day = (t = time()) =>
  new Date(t + 21600000).toISOString().slice(0, 10);
export const clock = (t) =>
  new Date(t).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
export const runner = "Runner";
export const student = "Student";
export const owner = "Shop Owner";
export const admin = "Admin";
export function seed() {
  let shops = names.map((name, id) => ({
    id,
    name,
    image: covers[id],
    active: true,
    kitchen: id >= 5,
    location: id >= 5 ? "Student Lounge" : "Cafeteria",
    rating: [4.8, 4.6, 4.7, 4.5, 4.9][id] || 4.7,
    description:
      [
        "Biryani • Bangla meals",
        "Burgers • Snacks",
        "Fast food • Breakfast",
        "Shawarma • Momo",
        "Coffee • Desserts",
      ][id] || "Student kitchen • Preorder",
    seller: ["Nusrat", "Rafi", "Anika", "Nabil", "Arif", "Asha", "Tamim"][
      id - 5
    ],
  }));
  let items = menus.flatMap((menu, shop) =>
    menu.split(",").map((row, i) => {
      let [name, price, image, cat] = row.split("|");
      return {
        id: shop * 100 + i,
        shop,
        name,
        price: +price,
        image,
        cat: +cat,
        stock: name === "Double Burger" ? 0 : shop >= 5 ? 12 : 40,
        minutes: [4, 5, 6, 7, 8, 9].includes(+cat) ? 5 : 10,
        veg: /Veg|Paratha|Dal|Coffee|Tea|Singara|Juice|Water|ভাত ও ডাল/.test(
          name,
        ),
        special: i === 0,
        ingredients:
          !shop && !i
            ? "Rice, chicken, vegetables"
            : name === "Milk Tea"
              ? "Milk, tea, sugar"
              : "",
        allergens: name === "Milk Tea" ? "Milk" : "",
      };
    }),
  );
  return ensureNearby({
    shops,
    items,
    cart: [],
    likes: [],
    orders: [],
    tickets: [],
    ledger: [],
    messages: [],
    alerts: [],
    balance: 1000,
    applications: [
      { id: 1, name: "Ria", role: runner },
      { id: 2, name: "Ratul", role: owner, shop: "Lunch Club", kitchen: true },
    ].map((a) => ({ ...a, status: "Pending" })),
    profiles: [],
    online: {},
    serial: 41,
  });
}
