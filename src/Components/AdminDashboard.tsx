import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import type { Project, Writeup, ContactMessage } from "../lib/supabase";
import {
  Plus,
  FileText,
  Folder,
  Mail,
  Pencil,
  Trash2,
  LogOut,
  Check,
  X,
} from "lucide-react";

type Filter = "all" | "projects" | "writeups" | "drafts";
type ActiveModal = "none" | "writeup" | "project";

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [writeups, setWriteups] = useState<Writeup[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [activeModal, setActiveModal] = useState<ActiveModal>("none");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(
    null,
  );

  // Writeup form state
  const [wTitle, setWTitle] = useState("");
  const [wTag, setWTag] = useState("WebSec");
  const [wExcerpt, setWExcerpt] = useState("");
  const [wContent, setWContent] = useState("");
  const [wReadTime, setWReadTime] = useState("5 min read");
  const [wStatus, setWStatus] = useState<"draft" | "published">("draft");

  // Project form state
  const [pTitle, setPTitle] = useState("");
  const [pCategory, setPCategory] = useState("Security Tools");
  const [pSummary, setPSummary] = useState("");
  const [pTechStack, setPTechStack] = useState("React, TypeScript, Supabase");
  const [pGithub, setPGithub] = useState("");
  const [pLive, setPLive] = useState("");
  const [pCaseStudy, setPCaseStudy] = useState("");
  const [pFeatured, setPFeatured] = useState(false);
  const [pStatus, setPStatus] = useState<"draft" | "published">("draft");

  const loadData = async () => {
    const [pRes, wRes, mRes] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase
        .from("writeups")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (pRes.data) setProjects(pRes.data as Project[]);
    if (wRes.data) setWriteups(wRes.data as Writeup[]);
    if (mRes.data) setMessages(mRes.data as ContactMessage[]);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveWriteup = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("writeups").insert([
      {
        title: wTitle.trim(),
        slug: toSlug(wTitle),
        tag: wTag.trim(),
        excerpt: wExcerpt.trim(),
        content_md: wContent,
        read_time: wReadTime.trim() || "5 min read",
        status: wStatus,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setWTitle("");
    setWExcerpt("");
    setWContent("");
    setActiveModal("none");
    loadData();
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    const techArray = pTechStack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const { error } = await supabase.from("projects").insert([
      {
        title: pTitle.trim(),
        slug: toSlug(pTitle),
        category: pCategory.trim(),
        summary: pSummary.trim(),
        tech_stack: techArray,
        github_url: pGithub.trim() || null,
        live_url: pLive.trim() || null,
        case_study_md: pCaseStudy.trim() || null,
        featured: pFeatured,
        status: pStatus,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    setPTitle("");
    setPSummary("");
    setPGithub("");
    setPLive("");
    setPCaseStudy("");
    setPFeatured(false);
    setActiveModal("none");
    loadData();
  };

  const toggleStatus = async (
    table: "projects" | "writeups",
    id: string,
    current: string,
  ) => {
    const next = current === "published" ? "draft" : "published";
    await supabase
      .from(table)
      .update({ status: next, updated_at: new Date().toISOString() })
      .eq("id", id);
    loadData();
  };

  const deleteContent = async (table: "projects" | "writeups", id: string) => {
    if (!confirm("Delete this item permanently?")) return;
    await supabase.from(table).delete().eq("id", id);
    loadData();
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    await supabase
      .from("messages")
      .update({ is_read: !msg.is_read })
      .eq("id", msg.id);
    if (selectedMessage?.id === msg.id) {
      setSelectedMessage({ ...msg, is_read: !msg.is_read });
    }
    loadData();
  };

  const deleteMessage = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    await supabase.from("messages").delete().eq("id", id);
    if (selectedMessage?.id === id) setSelectedMessage(null);
    loadData();
  };

  const combined = [
    ...projects.map((p) => ({ ...p, kind: "projects" as const })),
    ...writeups.map((w) => ({ ...w, kind: "writeups" as const })),
  ].sort(
    (a, b) =>
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );

  const filtered = combined.filter((item) => {
    if (filter === "projects") return item.kind === "projects";
    if (filter === "writeups") return item.kind === "writeups";
    if (filter === "drafts") return item.status === "draft";
    return true;
  });

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const draftCount = combined.filter((i) => i.status === "draft").length;

  return (
    <div className="min-h-screen bg-obsidian p-6 text-slate-200">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
              01 // Workspace
            </p>
            <h1 className="text-3xl font-bold text-slate-100">Dashboard</h1>
            <p className="text-sm text-slate-400">
              Manage what you publish and follow up on new inquiries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() =>
                setActiveModal(activeModal === "writeup" ? "none" : "writeup")
              }
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-950/30 px-4 py-2 text-sm font-medium text-cyan-300 hover:bg-cyan-900/40"
            >
              <Plus className="h-4 w-4" /> New writeup
            </button>
            <button
              onClick={() =>
                setActiveModal(activeModal === "project" ? "none" : "project")
              }
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
            >
              <Plus className="h-4 w-4" /> New project
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-400 hover:text-slate-100"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard
            label="Projects"
            value={projects.length}
            icon={<Folder className="h-4 w-4" />}
          />
          <KpiCard
            label="Writeups"
            value={writeups.length}
            icon={<FileText className="h-4 w-4" />}
          />
          <KpiCard
            label="Unread messages"
            value={unreadCount}
            icon={<Mail className="h-4 w-4" />}
          />
          <KpiCard
            label="Content drafts"
            value={draftCount}
            icon={<Pencil className="h-4 w-4" />}
          />
        </div>

        {/* New Writeup Form */}
        {activeModal === "writeup" && (
          <form
            onSubmit={handleSaveWriteup}
            className="space-y-4 rounded-2xl border border-cyan-500/30 bg-surface p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-100">
                Write New Security Note
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                required
                placeholder="Title (e.g. WebAssembly trust boundaries)"
                value={wTitle}
                onChange={(e) => setWTitle(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100 sm:col-span-2"
              />
              <input
                required
                placeholder="Tag (WebSec, CTF, AppSec)"
                value={wTag}
                onChange={(e) => setWTag(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                required
                placeholder="Short excerpt shown on portfolio landing page"
                value={wExcerpt}
                onChange={(e) => setWExcerpt(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100 sm:col-span-2"
              />
              <input
                placeholder="Read time (e.g. 5 min read)"
                value={wReadTime}
                onChange={(e) => setWReadTime(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <textarea
              required
              rows={8}
              placeholder="Write your full Markdown content here..."
              value={wContent}
              onChange={(e) => setWContent(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2 font-mono text-sm text-slate-100"
            />
            <div className="flex items-center justify-between">
              <select
                value={wStatus}
                onChange={(e) =>
                  setWStatus(e.target.value as "draft" | "published")
                }
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Immediately</option>
              </select>
              <button
                type="submit"
                className="rounded-full bg-cyan-400 px-6 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              >
                Save Writeup
              </button>
            </div>
          </form>
        )}

        {/* New Project Form */}
        {activeModal === "project" && (
          <form
            onSubmit={handleSaveProject}
            className="space-y-4 rounded-2xl border border-cyan-500/30 bg-surface p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-100">
                Add New Project
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal("none")}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Project title"
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
              <input
                required
                placeholder="Category (Security Tools, Full-Stack, Game Dev)"
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <input
              required
              placeholder="Short summary for the project card"
              value={pSummary}
              onChange={(e) => setPSummary(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                placeholder="Tech stack (comma separated)"
                value={pTechStack}
                onChange={(e) => setPTechStack(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
              <input
                placeholder="GitHub URL (optional)"
                value={pGithub}
                onChange={(e) => setPGithub(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
              <input
                placeholder="Live URL (optional)"
                value={pLive}
                onChange={(e) => setPLive(e.target.value)}
                className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
              />
            </div>
            <textarea
              rows={6}
              placeholder="Optional Markdown case study..."
              value={pCaseStudy}
              onChange={(e) => setPCaseStudy(e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2 font-mono text-sm text-slate-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <select
                  value={pStatus}
                  onChange={(e) =>
                    setPStatus(e.target.value as "draft" | "published")
                  }
                  className="rounded-lg border border-border-subtle bg-obsidian px-3 py-2 text-sm text-slate-100"
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Immediately</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  Featured
                </label>
              </div>
              <button
                type="submit"
                className="rounded-full bg-cyan-400 px-6 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300"
              >
                Save Project
              </button>
            </div>
          </form>
        )}

        {/* Main Split Grid: Content Manager + Contact Inbox */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Content Manager */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-100">
                Content manager
              </h2>
              <div className="flex gap-2">
                {(["all", "projects", "writeups", "drafts"] as Filter[]).map(
                  (f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`rounded-full px-3.5 py-1.5 text-xs capitalize transition ${
                        filter === f
                          ? "border border-cyan-500/40 bg-cyan-950 text-cyan-300"
                          : "border border-white/10 text-slate-400 hover:text-slate-100"
                      }`}
                    >
                      {f}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="divide-y divide-border-subtle">
              {filtered.map((item) => (
                <div
                  key={`${item.kind}-${item.id}`}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-100">{item.title}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {item.kind === "projects" ? "Project" : "Writeup"} ·{" "}
                      {new Date(item.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        toggleStatus(item.kind, item.id, item.status)
                      }
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.status === "published"
                          ? "border border-emerald-500/30 bg-emerald-950 text-emerald-300"
                          : "border border-amber-500/30 bg-amber-950 text-amber-300"
                      }`}
                    >
                      {item.status === "published" ? "Published" : "Draft"}
                    </button>
                    <button
                      onClick={() => deleteContent(item.kind, item.id)}
                      title="Delete"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No items yet. Click "+ New writeup" or "+ New project".
                </p>
              )}
            </div>
          </div>

          {/* Contact Inbox */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-100">
                Contact inbox
              </h2>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-950/60 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300 uppercase">
                {String(unreadCount).padStart(2, "0")} unread
              </span>
            </div>

            <div className="divide-y divide-border-subtle">
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-1.5 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedMessage(
                          selectedMessage?.id === msg.id ? null : msg,
                        )
                      }
                      className="text-left"
                    >
                      <p
                        className={`text-sm ${
                          msg.is_read
                            ? "text-slate-400"
                            : "font-semibold text-slate-100"
                        }`}
                      >
                        {!msg.is_read && (
                          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-cyan-400" />
                        )}
                        {msg.sender_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {msg.subject || "Portfolio Inquiry"}
                      </p>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => toggleMessageRead(msg)}
                        title={msg.is_read ? "Mark unread" : "Mark read"}
                        className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-cyan-300"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteMessage(msg.id)}
                        title="Delete"
                        className="rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {selectedMessage?.id === msg.id && (
                    <div className="mt-2 space-y-2 rounded-xl border border-border-subtle bg-obsidian p-3 text-xs text-slate-300">
                      <p className="font-mono text-cyan-400">
                        {msg.sender_email}
                      </p>
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {msg.body}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              {messages.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No messages yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-5">
      <div className="flex items-center justify-between text-slate-400">
        <span className="text-xs">{label}</span>
        <span className="text-cyan-400">{icon}</span>
      </div>
      <p className="mt-3 font-mono text-3xl font-bold text-slate-100">
        {String(value).padStart(2, "0")}
      </p>
    </div>
  );
}
