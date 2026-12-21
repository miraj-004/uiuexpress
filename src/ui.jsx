import React, { useContext } from "react";
import { X, ChevronLeft, ShoppingBag } from "lucide-react";
import { pic, zones } from "./data";
export const Context = React.createContext(null);
export const useApp = () => useContext(Context);
export function Btn({ children, kind = "", ...props }) {
  return (
    <button className={"btn " + kind} {...props}>
      {children}
    </button>
  );
}
export function Field({ label, options, ...props }) {
  return (
    <label>
      {label}
      {options ? (
        <select {...props}>
          {options.map((o, i) => (
            <option key={i} value={o.value ?? o}>
              {o.label ?? o}
            </option>
          ))}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  );
}
export function Page({ title, children, action }) {
  let { go } = useApp();
  return (
    <section className="page">
      <div className="line">
        <h1>{title}</h1>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <ShoppingBag />
      {children}
    </div>
  );
}
export function Photo({ id }) {
  return <img src={pic(id)} alt="" />;
}
export function Sheet({ title, children }) {
  let { modal } = useApp();
  return (
    <div
      className="shade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) modal(null);
      }}
    >
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="line">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={() => modal(null)}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function upload(file, save) {
  if (!file) return;
  if (file.size > 950000) return alert("Please select an image under 950 KB.");
  let r = new FileReader();
  r.onload = () => save(r.result);
  r.readAsDataURL(file);
}
export function values(e) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
export const stars = [5, 4, 3, 2, 1].map((n) => ({
  label: "★".repeat(n),
  value: n,
}));
export function Steps({ options, current, choose }) {
  return (
    <div className="steps">
      {options.map((x) => (
        <button
          key={x}
          className={current === x ? "selected" : ""}
          onClick={() => choose(x)}
        >
          {x}
        </button>
      ))}
    </div>
  );
}
