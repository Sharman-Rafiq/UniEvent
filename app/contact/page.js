"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";

// Contact form: saved through the submit_contact_message() RPC and read
// by admins in the Admin Portal

const topics = ["General question", "Problem with my registration", "Organizing an event", "Report a bug", "Other"];

const faqs = [
  { q: "How do I register for an event?", a: "Log in as a student, open Events and press Register Now. You can cancel from My Registrations." },
  { q: "How can my society post events?", a: "Ask an admin to make your account an organizer. You can request this with the form here." },
  { q: "Why can't I register?", a: "The event may be full, already started, or cancelled. The event card always shows the seats left." },
];

export default function ContactPage() {
  const { user, profile } = useUser();
  const [form, setForm] = useState({ name: "", email: "", topic: topics[0], subject: "", message: "" });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);

  // fill in name and email for logged-in users
  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((f) => ({ ...f, name: f.name || profile.full_name || "", email: f.email || profile.email || "" }));
    }
  }, [profile]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setStatus({ type: "", text: "" });
    const subject = form.subject.trim() ? `${form.topic}: ${form.subject.trim()}` : form.topic;
    const { data, error } = await supabase.rpc("submit_contact_message", {
      p_name: form.name,
      p_email: form.email,
      p_subject: subject,
      p_message: form.message,
    });
    setSending(false);
    if (error) return setStatus({ type: "error", text: error.message });
    if (data === "Message sent") {
      setStatus({ type: "ok", text: "Thank you! Your message has reached the UniEvent admin team. We will reply to your email." });
      setForm((f) => ({ ...f, subject: "", message: "" }));
    } else {
      setStatus({ type: "error", text: data });
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Help and support</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-slate-900">Contact Us</h1>
        <p className="mt-2 text-slate-600">Questions about an event, your account or organizing? Send us a message.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="c-name">Full name</label>
              <input id="c-name" className="input" value={form.name} onChange={set("name")} required maxLength={100} />
            </div>
            <div>
              <label className="label" htmlFor="c-email">Email</label>
              <input id="c-email" type="email" className="input" value={form.email} onChange={set("email")} required maxLength={150} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="c-topic">Topic</label>
              <select id="c-topic" className="input" value={form.topic} onChange={set("topic")}>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="c-subject">Subject (optional)</label>
              <input id="c-subject" className="input" value={form.subject} onChange={set("subject")} maxLength={100} placeholder="e.g. AI Bootcamp seats" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              className="input min-h-[150px]"
              value={form.message}
              onChange={set("message")}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Write your message here…"
            />
            <p className="mt-1 text-right text-xs text-slate-400">{form.message.length} / 2000</p>
          </div>

          {status.text && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                status.type === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {user ? "Sent from your UniEvent account." : "You can send a message without logging in."}
            </p>
            <button type="submit" disabled={sending} className="btn-primary">
              {sending ? "Sending…" : "Send Message"}
            </button>
          </div>
        </form>

        <aside className="space-y-6">
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-r from-brand-600 to-fuchsia-600 px-5 py-4 text-white">
              <p className="text-lg font-bold">Find us</p>
              <p className="text-sm text-white/80">University of Management and Technology</p>
            </div>
            <div className="space-y-4 p-5 text-sm text-slate-600">
              <p className="flex gap-3"><span>📍</span><span>C-II, Johar Town, Lahore, Pakistan</span></p>
              <p className="flex gap-3"><span>🕘</span><span>Monday to Friday, 9:00 am – 5:00 pm</span></p>
              <p className="flex gap-3"><span>💬</span><span>Messages are answered by the UniEvent admin team, usually within 2 working days.</span></p>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-bold text-slate-900">Common questions</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {faqs.map((f) => (
                <details key={f.q} className="group py-3">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-slate-800 group-open:text-brand-700">
                    {f.q}
                  </summary>
                  <p className="mt-2 text-sm text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
