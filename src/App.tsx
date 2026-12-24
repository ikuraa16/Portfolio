import { useEffect, useState, type FormEvent } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Navbar from "./Components/Navbar";
import Hero from "./Components/Hero";
import About from "./Components/About";
import Projects from "./Components/Projects";
import Research from "./Components/Research";
import HireMe from "./Components/HireMe";
import ProtectedRoute from "./Components/ProtectedRoute";
import AdminDashboard from "./Components/AdminDashboard";
import { supabase } from "./lib/supabase";
import type { Project, Writeup } from "./lib/supabase";
import "./App.css";

function HashScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

const markdownWrapperClass =
  "space-y-4 rounded-xl border border-border-subtle bg-obsidian p-6 text-sm leading-relaxed text-slate-200 [&_a]:text-cyan-400 [&_a]:underline [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-cyan-300 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border-subtle [&_pre]:bg-surface [&_pre]:p-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border-subtle [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-border-subtle [&_th]:bg-surface [&_th]:px-3 [&_th]:py-2 [&_th]:text-left";

function PortfolioHome() {
  const [counts, setCounts] = useState({ projects: 0, writeups: 0 });

  useEffect(() => {
    let active = true;

    Promise.all([
      supabase
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("writeups")
        .select("*", { count: "exact", head: true })
        .eq("status", "published"),
    ]).then(([projectsRes, writeupsRes]) => {
      if (!active) return;
      setCounts({
        projects: projectsRes.count ?? 0,
        writeups: writeupsRes.count ?? 0,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-obsidian text-slate-100">
      <Navbar />
      <main>
        <Hero />
        <About projectCount={counts.projects} writeupCount={counts.writeups} />
        <Projects />
        <Research />
        <HireMe />
      </main>
    </div>
  );
}

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    navigate("/admin", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 text-slate-100">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-4 rounded-2xl border border-border-subtle bg-surface p-8"
      >
        <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
          00 // Auth
        </p>
        <h1 className="text-2xl font-bold">Portfolio Admin Login</h1>

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Admin email"
          className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm outline-none focus:border-cyan-400"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm outline-none focus:border-cyan-400"
        />

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function WriteupDetail() {
  const { slug } = useParams();
  const [writeup, setWriteup] = useState<Writeup | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    supabase
      .from("writeups")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .single()
      .then(({ data }) => {
        setWriteup((data as Writeup | null) ?? null);
        setLoading(false);
      });
  }, [slug]);

  return (
    <div className="min-h-screen bg-obsidian px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/#research"
          className="inline-block font-mono text-xs text-cyan-400 hover:underline"
        >
          ← Back to research
        </Link>
        {loading ? (
          <p className="font-mono text-sm text-slate-400">Loading writeup...</p>
        ) : !writeup ? (
          <p className="text-slate-400">Writeup not found.</p>
        ) : (
          <article className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-cyan-300">
              <span>{writeup.tag}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">{writeup.read_time}</span>
            </div>
            <h1 className="text-3xl font-bold">{writeup.title}</h1>
            <p className="text-slate-400">{writeup.excerpt}</p>
            <div className={markdownWrapperClass}>
              <Markdown remarkPlugins={[remarkGfm]}>
                {writeup.content_md}
              </Markdown>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .single()
      .then(({ data }) => {
        setProject((data as Project | null) ?? null);
        setLoading(false);
      });
  }, [slug]);

  return (
    <div className="min-h-screen bg-obsidian px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/#projects"
          className="inline-block font-mono text-xs text-cyan-400 hover:underline"
        >
          ← Back to projects
        </Link>
        {loading ? (
          <p className="font-mono text-sm text-slate-400">
            Loading case study...
          </p>
        ) : !project ? (
          <p className="text-slate-400">Project not found.</p>
        ) : (
          <article className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
            <span className="font-mono text-xs text-cyan-300 uppercase">
              {project.category}
            </span>
            <h1 className="text-3xl font-bold">{project.title}</h1>
            <p className="text-slate-400">{project.summary}</p>
            {project.case_study_md && (
              <div className={markdownWrapperClass}>
                <Markdown remarkPlugins={[remarkGfm]}>
                  {project.case_study_md}
                </Markdown>
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <HashScrollHandler />
      <Routes>
        <Route path="/" element={<PortfolioHome />} />
        <Route path="/writeups/:slug" element={<WriteupDetail />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
