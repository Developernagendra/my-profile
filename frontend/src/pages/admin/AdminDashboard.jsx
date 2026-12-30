import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Users,
  FolderKanban,
  Mail,
  BookOpen,
  Eye,
  Cpu,
  Activity,
  ArrowUpRight,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { api } from "../../lib/api";
import { formatRelativeTime } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";

const deviceIcons = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({ title: "Admin Dashboard" });

  useEffect(() => {
    api
      .get("/analytics/dashboard")
      .then((res) => setData(res.data?.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading live analytics..." />;

  const totals = data?.totals || {};
  const cards = [
    {
      label: "Total Visitors",
      value: totals.uniqueVisitors ?? 0,
      sub: `${totals.views ?? 0} total pageviews`,
      icon: Users,
      glow: "from-violet-600/20 to-indigo-600/5 border-violet-500/30 text-violet-300",
    },
    {
      label: "Projects",
      value: totals.projects ?? 0,
      sub: `${totals.publishedProjects ?? 0} published`,
      icon: FolderKanban,
      glow: "from-blue-600/20 to-cyan-600/5 border-blue-500/30 text-blue-300",
    },
    {
      label: "Messages",
      value: totals.messages ?? 0,
      sub: `${totals.unreadMessages ?? 0} unread`,
      icon: Mail,
      glow: "from-cyan-600/20 to-blue-600/5 border-cyan-500/30 text-cyan-300",
    },
    {
      label: "Blog Posts",
      value: totals.blogs ?? 0,
      sub: `${totals.publishedBlogs ?? 0} published`,
      icon: BookOpen,
      glow: "from-emerald-600/20 to-cyan-600/5 border-emerald-500/30 text-emerald-300",
    },
  ];

  const totalDeviceCount = (data?.devices || []).reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="space-y-7">
      <div className="glass-card gradient-border flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-300">
            Live SaaS Console
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Real-time analytics, content stats, and inbox status synced with MongoDB.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/admin/resume" className="btn-secondary !py-2.5 !px-4 text-xs">
            Manage Resume
          </Link>
          <Link to="/admin/projects" className="btn-secondary !py-2.5 !px-4 text-xs">
            Manage Projects
          </Link>
          <Link to="/admin/messages" className="btn-primary !py-2.5 !px-4 text-xs">
            Inbox ({totals.unreadMessages ?? 0})
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, glow }) => (
          <div key={label} className={`glass-card bg-gradient-to-br ${glow.split(" ").slice(0, 2).join(" ")} p-5`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
                  {label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">{value}</p>
                <p className="mt-1 text-xs text-slate-400">{sub}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl border bg-black/30 ${glow.split(" ").slice(2).join(" ")}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="glass-card p-5 sm:p-6 xl:col-span-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Traffic (Last 14 Days)</h2>
              <p className="text-xs text-slate-400">Pageviews &amp; unique daily visitors</p>
            </div>
            <Eye className="h-4 w-4 text-violet-400" />
          </div>
          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.trafficChart || []}>
                <defs>
                  <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="visitorsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090914",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="views" stroke="#8B5CF6" fill="url(#viewsGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="visitors" stroke="#22D3EE" fill="url(#visitorsGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 sm:p-6 xl:col-span-4">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Top Pages</h2>
              <p className="text-xs text-slate-400">Most viewed routes</p>
            </div>
            <Cpu className="h-4 w-4 text-blue-400" />
          </div>
          {(data?.topPages || []).length === 0 ? (
            <p className="py-16 text-center text-sm text-slate-500">No traffic recorded yet.</p>
          ) : (
            <div className="h-64 w-full sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topPages} layout="vertical" margin={{ left: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <YAxis type="category" dataKey="path" width={82} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#090914",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "14px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="views" fill="#6366F1" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity + Devices */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="glass-card p-5 sm:p-6 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Activity className="h-5 w-5 text-violet-400" />
              Recent Activity
            </h2>
            <span className="font-mono text-xs text-slate-400">
              {totals.skills ?? 0} skills · {totals.subscribers ?? 0} subscribers
            </span>
          </div>

          {(data?.recentActivity || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No recent activity.</p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {data.recentActivity.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{item.title}</p>
                    <p className="truncate text-xs text-slate-400">{item.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-violet-200">
                      {item.badge}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                    <ArrowUpRight className="hidden h-3.5 w-3.5 text-slate-600 sm:block" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-5 sm:p-6 xl:col-span-4">
          <h2 className="font-display text-lg font-bold text-white">Visitor Devices</h2>
          <p className="text-xs text-slate-400">Traffic breakdown by device type</p>
          <div className="mt-5 space-y-3">
            {(data?.devices || []).length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No device data yet.</p>
            ) : (
              data.devices.map((d) => {
                const Icon = deviceIcons[d.name] || Monitor;
                const pct = totalDeviceCount ? Math.round((d.value / totalDeviceCount) * 100) : 0;
                return (
                  <div key={d.name} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 capitalize text-slate-200">
                        <Icon className="h-4 w-4 text-cyan-300" />
                        {d.name}
                      </span>
                      <span className="font-mono text-xs text-violet-300">
                        {d.value} ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
