import RotatingGlobe from "./RotatingGlobe";

interface HeroProps {
  cvUrl?: string;
}

export default function Hero({ cvUrl = "/cv.pdf" }: HeroProps) {
  return (
    <section
      id="home"
      className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 lg:grid-cols-12 lg:py-20"
    >
      {/* Left Column: Status, Headline, Copy, Actions */}
      <div className="space-y-6 lg:col-span-6">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-950/50 px-3.5 py-1.5 font-mono text-xs text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          <span>&gt;_ system://online [ok]</span>
        </div>

        <h1 className="max-w-md text-5xl font-bold leading-[1.03] tracking-tight text-slate-100 sm:text-6xl">
          Developer &amp; Cybersecurity Engineer.
        </h1>

        <p className="max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg">
          I build resilient systems and uncover vulnerabilities before they
          become incidents.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="#projects"
            className="rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Explore My Work
          </a>
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-white/15 bg-white/3 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            View CV
          </a>
        </div>
      </div>

      {/* Right Column: Framed Viewport for RotatingGlobe */}
      <div className="lg:col-span-6">
        <div className="relative rounded-2xl bg-[#050c11]/80 p-6">
          {/* Corner brackets */}
          <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l border-cyan-500/40" />
          <span className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t border-r border-cyan-500/40" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l border-cyan-500/40" />
          <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r border-cyan-500/40" />

          {/* Subtle radial glow */}
          <div className="pointer-events-none absolute inset-10 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative flex min-h-80 items-center justify-center sm:min-h-95">
            <RotatingGlobe />
          </div>

          <div className="mt-4 flex items-center justify-between font-mono text-[11px] tracking-[0.18em] uppercase">
            <span className="text-slate-500">FIG 01 / GLOBAL TELEMETRY</span>
            <span className="text-cyan-400">WIREFRAME MODEL</span>
          </div>
        </div>
      </div>
    </section>
  );
}
