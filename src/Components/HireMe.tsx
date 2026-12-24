import { useState, type FormEvent } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { supabase } from "../lib/supabase";

interface HireMeProps {
  contactEmail?: string;
}

export default function HireMe({
  contactEmail = "cayrilaguilar1@gmail.com",
}: HireMeProps) {
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase.from("messages").insert([
      {
        sender_name: senderName.trim(),
        sender_email: senderEmail.trim(),
        subject: subject.trim() || "Portfolio Inquiry",
        body: body.trim(),
        is_read: false,
      },
    ]);

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSubmitted(true);
    setSenderName("");
    setSenderEmail("");
    setSubject("");
    setBody("");
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-16">
      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-cyan-500/20 bg-surface p-8 lg:grid-cols-12 lg:p-10">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <p className="font-mono text-xs tracking-[0.2em] text-cyan-400 uppercase">
              05 // Contact
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              Let&apos;s build something secure.
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Open to entry-level roles, paid internships, security reviews, and
              full-stack collaborations.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3 py-1 font-mono text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Available for work
            </div>
          </div>

          <div className="border-t border-border-subtle pt-5 font-mono text-xs text-slate-400">
            <p className="text-slate-500 uppercase">Direct Email</p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-1 inline-block text-cyan-300 hover:underline"
            >
              {contactEmail}
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-400">
                Name
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-400">
                Email
              </label>
              <input
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-400">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Internship, SOC inquiry, or project scope"
              className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs text-slate-400">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Tell me a bit about what you're building..."
              className="w-full rounded-xl border border-border-subtle bg-obsidian px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          {submitted && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Message sent to the inbox.
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Send message"}
          </button>
        </form>
      </div>
    </section>
  );
}
