export const Loader = ({ text = "Loading...", className = "" }) => (
  <div className={`flex flex-col items-center justify-center gap-3 py-16 ${className}`}>
    <div className="relative h-10 w-10">
      <div className="absolute inset-0 rounded-full border-2 border-purple-500/20" />
      <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-purple-500 border-r-blue-400" />
    </div>
    {text && <p className="text-sm text-slate-400">{text}</p>}
  </div>
);
