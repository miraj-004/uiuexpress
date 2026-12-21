import fs from "node:fs";
import path from "node:path";
const files = fs.readdirSync("dist/assets");
const read = (file) => fs.readFileSync(file, "utf8");
const url = (file, mime) =>
  "data:" + mime + ";base64," + fs.readFileSync(file).toString("base64");
const assets = "dist/assets/";
const css = read(assets + files.find((x) => x.endsWith(".css"))).replace(
  /url\(([^)]+)\)/g,
  (_, src) => {
    const file = path.resolve(assets, src.replace(/["']/g, ""));
    const ext = path.extname(file).slice(1);
    return (
      "url(" + url(file, ext === "webp" ? "image/webp" : "font/" + ext) + ")"
    );
  },
);
const photos = Object.fromEntries(
  fs
    .readdirSync("dist/food")
    .map((f) => ["./food/" + f, url("dist/food/" + f, "image/jpeg")]),
);
const script = read(assets + files.find((f) => f.endsWith(".js"))).replaceAll(
  "</script",
  "<\\/script",
);
const html = read("dist/index.html")
  .replace(/<script.*?<\/script>/, "")
  .replace(/<link[^>]+>/g, "")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    "</body>",
    () =>
      "<script>window.localRide=" +
      JSON.stringify(url("dist/ride.mp4", "video/mp4")) +
      ";window.localPhotos=" +
      JSON.stringify(photos) +
      '</script><script type="module">' +
      script +
      "</script></body>",
  );
fs.writeFileSync("UIU-Express.html", html);
fs.writeFileSync("index.html", html);
