import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Cpu,
  Briefcase,
  Wrench,
  BookOpen,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Palette,
  LayoutList,
  Navigation,
  Image as ImageIcon,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const adminLinks = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/resume", label: "Resume", icon: FileText },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/skills", label: "Skills", icon: Cpu },
  { to: "/admin/experience", label: "Exp & Education", icon: Briefcase },
  { to: "/admin/services", label: "Services", icon: Wrench },
  { to: "/admin/blogs", label: "Blog Posts", icon: BookOpen },
  { to: "/admin/messages", label: "Messages", icon: Mail },
  { to: "/admin/sections", label: "Section Manager", icon: LayoutList },
  { to: "/admin/appearance", label: "Appearance", icon: Palette },
  { to: "/admin/navigation", label: "Nav & Footer", icon: Navigation },
  { to: "/admin/media", label: "Media Library", icon: ImageIcon },
  { to: "/admin/settings", label: "Site Settings", icon: Settings },
];

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    navigate("/admin/login");
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link to="/admin" className="mb-8 flex items-center gap-3 px-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/40 bg-charcoal-900 font-display text-sm font-bold text-gradient shadow-glow">
            NS
          </span>
          <div>
            <p className="font-display text-sm font-bold text-white">Portfolio CMS</p>
            <p className="font-mono text-[10px] text-purple-300">Admin Console</p>
          </div>
        </Link>

        <nav className="space-y-1">
          {adminLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-purple-600/25 to-blue-600/20 text-white border border-purple-500/35"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white border border-transparent"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/[0.08] pt-4">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-medium text-white">{admin?.name}</p>
          <p className="truncate font-mono text-[11px] text-slate-400">{admin?.email}</p>
        </div>
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          View Live Portfolio
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-charcoal-950/90 lg:block sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/10 bg-charcoal-950">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-obsidian/80 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-200 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-400">
            Secure Admin Workspace
          </p>
          <Link to="/" className="text-xs font-medium text-purple-300 hover:text-purple-200">
            ← Portfolio
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
