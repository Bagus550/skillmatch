import { SearchX } from "lucide-react";

export default function EmptyState({ title = "No results", description = "", icon: Icon = SearchX }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
      <div className="mb-4 rounded-full bg-slate-100 p-4 text-slate-400">
        <Icon size={28} />
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-xs text-slate-400">{description}</p>
      )}
    </div>
  );
}
