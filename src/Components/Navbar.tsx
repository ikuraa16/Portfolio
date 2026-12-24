import { useState } from "react";
import profImg from "../assets/WebProf.png";

type NavItem = "Home" | "About" | "Projects" | "Research" | "Contact";

const NAV_ITEMS: readonly { label: NavItem; href: `#${string}` }[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Research", href: "#research" },
];

export default function Navbar() {
  const [active, setActive] = useState<NavItem>("Home");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="w-full px-4 py-4">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-cyan-500/15 bg-[#071016]/90 px-3 py-2 text-[#9fb0b8] shadow-lg backdrop-blur"
      >
        {/* Left: Avatar + Name */}
        <a
          href="#home"
          onClick={() => setActive("Home")}
          className="flex items-center gap-3 pl-1"
        >
          <img
            src={profImg}
            alt="Cayril Aguilar"
            className="h-10 w-10 rounded-full border border-cyan-400/25 bg-cyan-950/70 object-cover"
          />
          <span className="font-mono text-xs tracking-[0.22em] text-slate-100 uppercase">
            Cayril Aguilar
          </span>
        </a>

        {/* Center: Nav Links (Desktop) */}
        <ul className="hidden items-center gap-1 md:flex lg:gap-2">
          {NAV_ITEMS.map(({ label, href }) => {
            const isActive = active === label;
            return (
              <li key={label}>
                <a
                  href={href}
                  onClick={() => setActive(label)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-block rounded-full px-4 py-2 text-sm transition ${
                    isActive
                      ? "bg-cyan-950/80 font-medium text-cyan-300"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: CTA + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <a
            href="#contact"
            onClick={() => setActive("Contact")}
            className="rounded-full border border-cyan-400/45 bg-cyan-950/30 px-5 py-2 text-sm font-medium text-cyan-300 transition hover:border-cyan-300 hover:bg-cyan-900/40"
          >
            Hire Me
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-200 transition hover:bg-white/5 md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <ul className="mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-3xl border border-cyan-500/15 bg-[#071016]/95 p-3 md:hidden">
          {NAV_ITEMS.map(({ label, href }) => {
            const isActive = active === label;
            return (
              <li key={label}>
                <a
                  href={href}
                  onClick={() => {
                    setActive(label);
                    setMenuOpen(false);
                  }}
                  className={`block rounded-full px-4 py-2 text-sm transition ${
                    isActive
                      ? "bg-cyan-950/80 font-medium text-cyan-300"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                  }`}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </header>
  );
}
