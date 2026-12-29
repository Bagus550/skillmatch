/**
 * Surface card wrapper. All content sections use this for consistent borders.
 */
export default function Card({ children, className = "", padding = true }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white ${padding ? "p-5" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
