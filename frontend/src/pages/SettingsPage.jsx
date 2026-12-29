import { Settings } from "lucide-react";
import Card from "../components/common/Card";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-5 md:p-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-500">Application preferences.</p>
      </div>
      <Card>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <Settings size={28} className="text-slate-300" />
          <p className="text-sm text-slate-500">Settings panel will be implemented in a future phase.</p>
        </div>
      </Card>
    </div>
  );
}
