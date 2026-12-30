"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";

// Every user's own profile. Only the name and roll number can be changed;
// the database does not let anyone change their own role.

const roleInfo = {
  student: { label: "Student", text: "You can browse events and register for them.", home: "/my-events", homeLabel: "My Registrations" },
  organizer: { label: "Organizer", text: "You can create events and see who registered.", home: "/organizer", homeLabel: "Organizer Dashboard" },
  admin: { label: "Admin", text: "You can manage users, societies and every event.", home: "/admin", homeLabel: "Admin Portal" },
};

export default function ProfilePage() {
  const { user, profile, loading } = useUser();
  const [form, setForm] = useState({ full_name: "", roll_no: "" });
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (profile) setForm({ full_name: profile.full_name || "", roll_no: profile.roll_no || "" });
  }, [profile]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase
      .from("users")
      .update({ full_name: form.full_name.trim(), roll_no: form.roll_no.trim() || null })
      .eq("user_id", user.id);
    setSaving(false);
    setOk(!error);
    setMessage(error ? error.message : "Profile updated.");
  }

  if (loading) return <div className="card h-64 animate-pulse bg-slate-100" />;

  if (!user) {
    return (
      <div className="card mx-auto max-w-md p-10 text-center">
        <div className="text-5xl">👤</div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Your profile</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to see and edit your profile.</p>
        <Link href="/login" className="btn-primary mt-6">Go to Login</Link>
      </div>
    );
  }

  const info = roleInfo[profile?.role] || roleInfo.student;
  const initials = (profile?.full_name || "U").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-700 via-brand-600 to-fuchsia-600" />
        <div className="px-6 pb-6">
          <span className="-mt-10 grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-gradient-to-br from-brand-100 to-fuchsia-100 text-2xl font-extrabold text-brand-700 shadow">
            {initials}
          </span>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{profile?.full_name}</h1>
              <p className="text-sm text-slate-500">{profile?.email}</p>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{info.label}</span>
          </div>
        </div>
        <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-600">
          {info.text}{" "}
          <Link href={info.home} className="font-semibold text-brand-600 hover:underline">
            Open {info.homeLabel} →
          </Link>
        </div>
      </div>

      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Edit profile</h2>
        <p className="mt-1 text-sm text-slate-500">Your email and role cannot be changed here.</p>

        <form onSubmit={save} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Roll / employee number</label>
            <input value={form.roll_no} onChange={(e) => setForm({ ...form, roll_no: e.target.value })} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input value={profile?.email || ""} disabled className="input bg-slate-50 text-slate-500" />
          </div>
          <div>
            <label className="label">Role</label>
            <input value={info.label} disabled className="input bg-slate-50 text-slate-500" />
          </div>
          <div className="sm:col-span-2 flex items-center justify-between gap-4">
            <p className={`text-sm font-medium ${ok ? "text-emerald-700" : "text-rose-600"}`}>{message}</p>
            <button type="submit" disabled={saving} className="btn-primary !px-8">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
