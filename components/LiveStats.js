"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Live numbers on the home page, worked out from the public event list
// (public.event_details), so every visitor can see them
export default function LiveStats({ light = false }) {
  const [s, setS] = useState(null);

  useEffect(() => {
    supabase
      .from("event_details")
      .select("event_id, society_id, max_seats, registered_count, status")
      .eq("status", "upcoming")
      .then(({ data }) => {
        const rows = data || [];
        setS({
          events: rows.length,
          seats: rows.reduce((a, r) => a + r.max_seats, 0),
          registrations: rows.reduce((a, r) => a + Number(r.registered_count), 0),
          societies: new Set(rows.map((r) => r.society_id)).size,
        });
      });
  }, []);

  const items = [
    { label: "Upcoming events", value: s?.events },
    { label: "Seats offered", value: s?.seats },
    { label: "Seats booked", value: s?.registrations },
    { label: "Active societies", value: s?.societies },
  ];

  return (
    <div className={`relative grid grid-cols-2 gap-3 sm:grid-cols-4 ${light ? "" : "mt-10"}`}>
      {items.map((i) => (
        <div
          key={i.label}
          className={light ? "card px-5 py-4" : "rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"}
        >
          <p className={`text-2xl font-extrabold ${light ? "text-brand-700" : ""}`}>{s ? i.value ?? 0 : "–"}</p>
          <p className={`text-xs ${light ? "text-slate-500" : "text-indigo-100"}`}>{i.label}</p>
        </div>
      ))}
    </div>
  );
}
