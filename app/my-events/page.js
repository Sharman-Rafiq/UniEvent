"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";

// Student portal: the events this student has registered for

function formatDate(value) {
  return new Date(value).toLocaleString("en-PK", {
    weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function MyEventsPage() {
  const { user, profile, loading: userLoading } = useUser();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    if (!user) return;
    // the student's own registrations (Row Level Security returns only theirs)
    const { data: regs, error } = await supabase
      .from("registrations")
      .select("event_id, status, registered_at")
      .eq("user_id", user.id)
      .order("registered_at", { ascending: false });
    if (error) setMessage(error.message);

    const ids = (regs || []).map((r) => r.event_id);
    let events = [];
    if (ids.length) {
      const { data } = await supabase.from("event_details").select("*").in("event_id", ids);
      events = data || [];
    }
    setItems((regs || []).map((r) => ({ ...r, event: events.find((e) => e.event_id === r.event_id) })).filter((r) => r.event));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!userLoading) load();
  }, [userLoading, load]);

  async function cancel(eventId) {
    setBusyId(eventId);
    const { data, error } = await supabase.rpc("cancel_registration", { p_event_id: eventId });
    setMessage(error ? error.message : data);
    setBusyId(null);
    load();
  }

  if (userLoading) return <div className="card h-64 animate-pulse bg-slate-100" />;

  if (!user) {
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <div className="text-5xl">🎟️</div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Your registrations</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to see the events you have registered for.</p>
        <Link href="/login?as=student" className="btn-primary mt-6">Student Login</Link>
      </div>
    );
  }

  const now = new Date();
  const active = items.filter((i) => i.status === "registered" && i.event.status === "upcoming");
  const upcoming = active.filter((i) => new Date(i.event.start_time) > now);
  const other = items.filter((i) => !active.includes(i));

  const statusInfo = (i) => {
    if (i.event.status === "cancelled") return ["Event cancelled", "bg-rose-100 text-rose-700"];
    if (i.status === "cancelled") return ["You cancelled", "bg-slate-100 text-slate-600"];
    if (i.status === "attended") return ["Attended", "bg-emerald-100 text-emerald-700"];
    return ["Registered", "bg-emerald-100 text-emerald-700"];
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Student Portal</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-slate-900">
          My Registrations
        </h1>
        <p className="mt-2 text-slate-600">Hi {profile?.full_name?.split(" ")[0]}, here are the events you signed up for.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Upcoming registrations", value: upcoming.length, icon: "📅" },
          { label: "All registrations", value: items.length, icon: "🎟️" },
          { label: "Attended", value: items.filter((i) => i.status === "attended").length, icon: "✅" },
        ].map((s) => (
          <div key={s.label} className="card flex items-center gap-4 p-5">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl">{s.icon}</div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
              <p className="text-sm text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {message && <div className="alert">{message}</div>}

      {loading ? (
        <div className="card h-40 animate-pulse bg-slate-100" />
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl">🗓️</div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No registrations yet</h2>
          <p className="mt-1 text-sm text-slate-500">Find an event you like and save your seat.</p>
          <Link href="/events" className="btn-primary mt-6">Browse Events</Link>
        </div>
      ) : (
        <>
          <section>
            <h2 className="text-xl font-bold text-slate-900">Coming up</h2>
            {active.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No active registrations.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {active.map((i) => (
                  <div key={i.event_id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="flex items-center gap-4">
                      <div className="shrink-0 rounded-xl bg-brand-50 px-3 py-2 text-center">
                        <p className="text-xs font-bold uppercase text-brand-600">
                          {new Date(i.event.start_time).toLocaleDateString("en-PK", { month: "short" })}
                        </p>
                        <p className="text-2xl font-extrabold leading-none text-slate-900">
                          {new Date(i.event.start_time).getDate()}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{i.event.title}</p>
                        <p className="text-sm text-slate-500">
                          {i.event.society_name} · 📍 {i.event.venue} · 🕒 {formatDate(i.event.start_time)}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => cancel(i.event_id)} disabled={busyId === i.event_id} className="btn-danger disabled:opacity-60">
                      Cancel Registration
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {other.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900">History</h2>
              <div className="mt-4 space-y-3">
                {other.map((i) => {
                  const [label, style] = statusInfo(i);
                  return (
                    <div key={i.event_id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <p className="font-semibold text-slate-800">{i.event.title}</p>
                        <p className="text-sm text-slate-500">{i.event.society_name} · {formatDate(i.event.start_time)}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>{label}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
