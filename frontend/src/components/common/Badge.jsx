/**
 * Pill badge for skills, tags, and labels.
 * variant: "default" | "domain" | "transferable" | "matched" | "missing" | "warning"
 * size: "sm" | "md" (default: "md")
 */
export default function Badge({ children, variant = "default", size = "md" }) {
  const styles = {
    default:      "bg-slate-100 text-slate-600",
    domain:       "bg-brand-50 text-brand-700",
    transferable: "bg-emerald-50 text-emerald-700",
    matched:      "bg-emerald-50 text-emerald-700",
    missing:      "bg-amber-50 text-amber-700",
    warning:      "bg-red-50 text-red-700",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-[11px]",
  };

  return (
    <span
      className={`inline-block rounded-lg font-medium ${sizes[size] ?? sizes.md} ${styles[variant] ?? styles.default}`}
    >
      {children}
    </span>
  );
}
