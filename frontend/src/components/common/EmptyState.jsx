import { FolderOpen } from "lucide-react";

export const EmptyState = ({ icon: Icon = FolderOpen, title = "Nothing found", description = "", action }) => (
  <div className="glass-card flex flex-col items-center justify-center px-6 py-16 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-purple-400">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    {description && <p className="mt-2 max-w-md text-sm text-slate-400">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
