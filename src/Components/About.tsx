// src/Components/About.tsx
import { Shield, Terminal } from "lucide-react";

interface AboutProps {
  projectCount: number;
  writeupCount: number;
}

export default function About({ projectCount, writeupCount }: AboutProps) {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-8">
        <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
          01 // About
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
          Engineering with a security mindset
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Bio Card */}
        <div className="rounded-2xl border border-border-subtle bg-surface p-8 lg:col-span-7">
          <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-950/50 text-cyan-300">
            <Terminal className="h-5 w-5" />
          </div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-slate-500 uppercase">
            Profile // 01
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-100">
            Hi, I'm Cayril.
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
            I work across full-stack engineering and offensive/defensive
            security. I'm drawn to projects where a clean interface, a reliable
            backend, and thoughtful security decisions matter equally.
          </p>
          <p className="mt-6 font-mono text-xs tracking-[0.16em] text-cyan-400 uppercase">
            Full-Stack · AppSec · DevSecOps
          </p>
        </div>

        {/* Right Stacked Cards */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="mb-3 flex items-center gap-2 text-cyan-300">
              <Shield className="h-4 w-4" />
              <h3 className="font-semibold text-slate-100">
                Security by Design
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Define trust boundaries early, make safe defaults easy, and verify
              the controls that matter.
            </p>
          </div>

          <div className="flex-1 rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-100">
                Activity snapshot
              </h3>
              <span className="font-mono text-[10px] tracking-[0.16em] text-emerald-400 uppercase">
                Live Data
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-3xl font-bold text-slate-100">
                  {String(projectCount).padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs text-slate-500">Projects shipped</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-bold text-slate-100">
                  {String(writeupCount).padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Writeups published
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
