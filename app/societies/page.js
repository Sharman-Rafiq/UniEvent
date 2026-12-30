"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

// Public page: every society with its number of upcoming events

export default function SocietiesPage() {
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [soc, ev] = await Promise.all([
        supabase.from("societies").select("society_id, name, description").order("name"),
        supabase.from("event_details").select("society_id, status"),
      ]);
      if (soc.error || ev.error) setError((soc.error || ev.error).message);
      const upcoming = {};
      (ev.data || []).forEach((e) => {
        if (e.status === "upcoming") upcoming[e.society_id] = (upcoming[e.society_id] || 0) + 1;
      });
      setSocieties((soc.data || []).map((s) => ({ ...s, upcoming: upcoming[s.society_id] || 0 })));
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Community</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-slate-900">Societies</h1>
        <p className="mt-2 text-slate-600">The societies and departments that bring events to campus.</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card h-48 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : societies.length === 0 ? (
        <div className="card p-12 text-center text-sm text-slate-500">No societies have been added yet.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {societies.map((s) => (
            <div key={s.society_id} className="card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
              <div className="h-2 bg-gradient-to-r from-brand-500 to-fuchsia-500" />
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-100 to-fuchsia-100 text-lg font-extrabold text-brand-700">
                    {s.name.replace(/^UMT\s+/i, "").charAt(0)}
                  </span>
                  <h2 className="text-lg font-bold leading-snug text-slate-900">{s.name}</h2>
                </div>
                <p className="mt-3 flex-1 text-sm text-slate-600">{s.description || "No description yet."}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      s.upcoming ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {s.upcoming} upcoming {s.upcoming === 1 ? "event" : "events"}
                  </span>
                  {s.upcoming > 0 && (
                    <Link href={`/events?society=${encodeURIComponent(s.name)}`} className="text-sm font-semibold text-brand-600 hover:underline">
                      View events →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
