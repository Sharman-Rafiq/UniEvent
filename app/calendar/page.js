"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

// Month calendar of all events (public.event_details)

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function timeOf(value) {
  return new Date(value).toLocaleTimeString("en-PK", { hour: "numeric", minute: "2-digit" });
}

const statusDot = {
  upcoming: "bg-brand-500",
  completed: "bg-slate-400",
  cancelled: "bg-rose-400",
};

export default function CalendarPage() {
  // the current date is read in the browser only (not while the page is pre-built)
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState(null);
  const [selected, setSelected] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(now);
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelected(dayKey(now));
    supabase
      .from("event_details")
      .select("event_id, title, society_name, category_name, venue, start_time, end_time, status, seats_left")
      .order("start_time")
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        setEvents(data || []);
        setLoading(false);
      });
  }, []);

  // events grouped by day
  const byDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const k = dayKey(new Date(e.start_time));
      (map[k] = map[k] || []).push(e);
    });
    return map;
  }, [events]);

  // 6 x 7 grid starting on Monday
  const cells = useMemo(() => {
    if (!month) return [];
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);

  if (!month || !today) return <div className="card h-[520px] animate-pulse bg-slate-100" />;

  const monthEvents = events.filter((e) => {
    const d = new Date(e.start_time);
    return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
  });
  const nextEvent = events.find((e) => e.status === "upcoming" && new Date(e.start_time) >= today);
  const dayEvents = byDay[selected] || [];
  const selectedDate = new Date(`${selected}T00:00:00`);

  function moveMonth(step) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  }

  function goToday() {
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(dayKey(today));
  }

  function jumpTo(e) {
    const d = new Date(e.start_time);
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelected(dayKey(d));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Plan ahead</p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-slate-900">Event Calendar</h1>
          <p className="mt-2 text-slate-600">See every campus event by date. Click a day to see what is on.</p>
        </div>
        {nextEvent && (
          <button onClick={() => jumpTo(nextEvent)} className="card flex items-center gap-3 px-4 py-3 text-left hover:shadow-md">
            <span className="text-2xl">⏭️</span>
            <span>
              <span className="block text-xs font-semibold uppercase text-slate-500">Next event</span>
              <span className="block max-w-[220px] truncate text-sm font-bold text-slate-900">{nextEvent.title}</span>
            </span>
          </button>
        )}
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* month grid */}
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <h2 className="text-xl font-bold text-slate-900">
              {month.toLocaleDateString("en-PK", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={() => moveMonth(-1)} className="btn-outline !px-3 !py-1.5" aria-label="Previous month">←</button>
              <button onClick={goToday} className="btn-outline !py-1.5">Today</button>
              <button onClick={() => moveMonth(1)} className="btn-outline !px-3 !py-1.5" aria-label="Next month">→</button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-2">{w}</div>
            ))}
          </div>

          <div className={`grid grid-cols-7 ${loading ? "animate-pulse" : ""}`}>
            {cells.map((d) => {
              const k = dayKey(d);
              const inMonth = d.getMonth() === month.getMonth();
              const isToday = k === dayKey(today);
              const isSelected = k === selected;
              const list = byDay[k] || [];
              return (
                <button
                  key={k}
                  onClick={() => setSelected(k)}
                  data-day={k}
                  className={`min-h-[78px] sm:min-h-[96px] border-b border-r border-slate-100 p-1.5 text-left align-top transition focus:outline-none ${
                    isSelected ? "bg-brand-50 ring-2 ring-inset ring-brand-400" : "hover:bg-slate-50"
                  } ${inMonth ? "" : "bg-slate-50/60 text-slate-300"}`}
                >
                  <span
                    className={`inline-grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${
                      isToday ? "bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white" : inMonth ? "text-slate-700" : ""
                    }`}
                  >
                    {d.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {list.slice(0, 2).map((e) => (
                      <span
                        key={e.event_id}
                        className={`hidden sm:block truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                          e.status === "cancelled"
                            ? "bg-rose-50 text-rose-500 line-through"
                            : e.status === "completed"
                            ? "bg-slate-100 text-slate-500"
                            : "bg-brand-100 text-brand-700"
                        }`}
                      >
                        {e.title}
                      </span>
                    ))}
                    {list.length > 2 && <span className="hidden sm:block text-[11px] text-slate-500">+{list.length - 2} more</span>}
                    {list.length > 0 && (
                      <span className="flex gap-1 sm:hidden">
                        {list.slice(0, 3).map((e) => (
                          <span key={e.event_id} className={`h-1.5 w-1.5 rounded-full ${statusDot[e.status] || "bg-brand-500"}`} />
                        ))}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-4 px-5 py-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Upcoming</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Completed</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Cancelled</span>
            <span className="ml-auto">{monthEvents.length} {monthEvents.length === 1 ? "event" : "events"} this month</span>
          </div>
        </section>

        {/* selected day */}
        <aside className="card h-fit overflow-hidden">
          <div className="bg-gradient-to-r from-brand-600 to-fuchsia-600 px-5 py-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {selectedDate.toLocaleDateString("en-PK", { weekday: "long" })}
            </p>
            <p className="text-xl font-bold">
              {selectedDate.toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="divide-y divide-slate-100" id="day-events">
            {dayEvents.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">No events on this day.</p>
            ) : (
              dayEvents.map((e) => (
                <div key={e.event_id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900">{e.title}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        e.status === "upcoming"
                          ? "bg-emerald-100 text-emerald-700"
                          : e.status === "cancelled"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {e.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{e.society_name}</p>
                  <p className="mt-2 text-sm text-slate-600">
                    🕒 {timeOf(e.start_time)} – {timeOf(e.end_time)}
                    <br />📍 {e.venue}
                  </p>
                  {e.status === "upcoming" && new Date(e.start_time) > today && (
                    <Link
                      href={`/events?q=${encodeURIComponent(e.title)}`}
                      className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline"
                    >
                      {e.seats_left > 0 ? `View and register (${e.seats_left} seats left) →` : "View event (full) →"}
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
