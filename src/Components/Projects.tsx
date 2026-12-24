import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FolderGit2 } from "lucide-react";
import { supabase, type Project } from "../lib/supabase";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("featured", { ascending: false })
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setProjects(data as Project[]);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
            03 // Selected Work
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
            Selected projects
          </h2>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                    active
                      ? "border border-cyan-400/50 bg-cyan-950/70 text-cyan-300"
                      : "border border-white/10 bg-surface text-slate-400 hover:text-slate-100"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface"
            />
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center">
          <p className="font-mono text-xs tracking-[0.18em] text-slate-500 uppercase">
            No published projects yet
          </p>
          
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 transition hover:border-cyan-500/40"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-950/50 text-cyan-300">
                    <FolderGit2 className="h-4 w-4" />
                  </div>
                  <span className="rounded-full border border-cyan-500/25 bg-cyan-950/60 px-3 py-1 font-mono text-[11px] text-cyan-300 uppercase">
                    {project.category}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-semibold text-slate-100">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {project.summary}
                </p>

                {project.tech_stack?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-border-subtle bg-obsidian px-2.5 py-1 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center gap-5 border-t border-border-subtle pt-4 font-mono text-xs">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 transition hover:text-cyan-300"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 transition hover:text-cyan-300"
                  >
                    Live <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.case_study_md && (
                  <Link
                    to={`/projects/${project.slug}`}
                    className="ml-auto text-cyan-400 transition hover:text-cyan-300"
                  >
                    Case study →
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
