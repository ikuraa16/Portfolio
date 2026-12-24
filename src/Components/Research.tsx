import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { supabase, type Writeup } from "../lib/supabase";

export default function Research() {
  const [writeups, setWriteups] = useState<Writeup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase
      .from("writeups")
      .select("*")
      .eq("status", "published")
      .order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) {
          setWriteups(data as Writeup[]);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="research" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
            04 // Research &amp; Writeups
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
            Security research &amp; writeups
          </h2>
        </div>
        <span className="font-mono text-xs tracking-[0.16em] text-slate-500 uppercase">
          {String(writeups.length).padStart(2, "0")} Articles
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-border-subtle bg-surface"
            />
          ))}
        </div>
      ) : writeups.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center">
          <p className="font-mono text-xs tracking-[0.18em] text-slate-500 uppercase">
            No published writeups yet
          </p>
          
        </div>
      ) : (
        <div className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface">
          {writeups.map((item) => (
            <Link
              key={item.id}
              to={`/writeups/${item.slug}`}
              className="group flex flex-col gap-3 px-6 py-5 transition hover:bg-white/2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-5">
                <span className="shrink-0 font-mono text-xs text-slate-500">
                  {new Date(item.updated_at).toISOString().slice(0, 10)}
                </span>
                <span className="w-fit rounded border border-cyan-500/30 bg-cyan-950/60 px-2 py-0.5 font-mono text-[10px] text-cyan-300 uppercase">
                  {item.tag}
                </span>
                <div>
                  <h3 className="font-medium text-slate-100 transition group-hover:text-cyan-300">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-400">
                    {item.excerpt}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-slate-400 group-hover:text-cyan-300">
                <span>{item.read_time || "5 min read"}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
