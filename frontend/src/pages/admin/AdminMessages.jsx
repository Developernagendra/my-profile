import { useEffect, useState } from "react";
import { Mail, MailOpen, Trash2, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../../lib/api";
import { formatRelativeTime } from "../../lib/utils";
import { useDocumentMeta } from "../../hooks/useDocumentMeta";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useDocumentMeta({ title: "Contact Messages" });

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/contact", {
        params: {
          limit: 50,
          ...(filter === "unread" ? { isRead: "false" } : {}),
          ...(filter === "read" ? { isRead: "true" } : {}),
        },
      });
      setMessages(data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [filter]);

  const updateStatus = async (id, payload) => {
    try {
      await api.patch(`/contact/${id}`, payload);
      toast.success("Message updated");
      fetchMessages();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm("Delete this contact message?")) return;
    try {
      await api.delete(`/contact/${id}`);
      toast.success("Message deleted");
      fetchMessages();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Contact Messages</h1>
          <p className="text-sm text-slate-400">Read, triage, and manage incoming inquiries.</p>
        </div>
        <div className="flex gap-2">
          {["all", "unread", "read"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
                filter === f
                  ? "bg-purple-600 text-white"
                  : "border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : messages.length === 0 ? (
        <EmptyState icon={Mail} title="No messages" description="Incoming contact form submissions will appear here." />
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div
              key={m._id}
              className={`glass-card p-5 transition ${
                !m.isRead ? "border-purple-500/40 bg-purple-950/15" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-white">{m.subject}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase ${
                        m.status === "new"
                          ? "bg-purple-500/20 text-purple-200"
                          : m.status === "replied"
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    From <strong className="text-slate-200">{m.name}</strong> ({m.email}) ·{" "}
                    {formatRelativeTime(m.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(m._id, { isRead: !m.isRead })}
                    className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10"
                    title={m.isRead ? "Mark unread" : "Mark read"}
                  >
                    {m.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4 text-purple-300" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(m._id, { status: "replied", isRead: true })}
                    className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-300"
                    title="Mark replied"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(m._id)}
                    className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
