"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";

function NavLink({ href, children, onClick }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition ${
        active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-brand-700"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { user, profile } = useUser();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    setOpen(false);
    await supabase.auth.signOut();
    router.push("/login");
  }

  const initials = (profile?.full_name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isOrganizer = profile?.role === "organizer" || profile?.role === "admin";
  const isAdmin = profile?.role === "admin";
  const close = () => setOpen(false);

  // Each role sees only its own portal pages
  const links = (
    <>
      <NavLink href="/events" onClick={close}>Events</NavLink>
      <NavLink href="/calendar" onClick={close}>Calendar</NavLink>
      {user && !isOrganizer && <NavLink href="/my-events" onClick={close}>My Registrations</NavLink>}
      {!isOrganizer && <NavLink href="/societies" onClick={close}>Societies</NavLink>}
      {isAdmin && <NavLink href="/admin" onClick={close}>Admin Portal</NavLink>}
      {isOrganizer && <NavLink href="/organizer" onClick={close}>Dashboard</NavLink>}
      {isOrganizer && <NavLink href="/reports" onClick={close}>Reports</NavLink>}
      {isOrganizer && <NavLink href="/analytics" onClick={close}>Analytics</NavLink>}
      {!user && <NavLink href="/about" onClick={close}>About</NavLink>}
      {!isAdmin && <NavLink href="/contact" onClick={close}>Contact</NavLink>}
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0" onClick={close}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white font-bold shadow-md shadow-brand-500/20">
            U
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Uni<span className="text-brand-600">Event</span>
          </span>
        </Link>

        {/* desktop */}
        <nav className="hidden lg:flex items-center gap-0.5">{links}</nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link href="/profile" title="My profile" className="flex items-center gap-2 rounded-xl px-1.5 py-1 hover:bg-slate-50">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-100 to-fuchsia-100 text-xs font-bold text-brand-700">
                  {initials}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[140px] truncate text-sm font-semibold text-slate-800">{profile?.full_name}</p>
                  <p className="text-xs capitalize text-slate-500">{profile?.role}</p>
                </div>
              </Link>
              <button onClick={handleLogout} className="btn-outline !py-1.5">Logout</button>
            </>
          ) : (
            <>
              <NavLink href="/login">Login</NavLink>
              <Link href="/signup" className="btn-primary !py-2">Sign up</Link>
            </>
          )}
        </div>

        {/* mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700"
          aria-label="Open menu"
        >
          <span className="text-xl leading-none">{open ? "✕" : "☰"}</span>
        </button>
      </div>

      {/* mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-slate-200/70 bg-white px-4 pb-4 pt-2">
          {user && (
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-100 to-fuchsia-100 text-xs font-bold text-brand-700">
                {initials}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-800">{profile?.full_name}</p>
                <p className="text-xs capitalize text-slate-500">{profile?.role}</p>
              </div>
            </div>
          )}
          <nav className="flex flex-col gap-1">{links}</nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {user ? (
              <>
                <Link href="/profile" onClick={close} className="btn-outline">My Profile</Link>
                <button onClick={handleLogout} className="btn-outline">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={close} className="btn-outline">Login</Link>
                <Link href="/signup" onClick={close} className="btn-primary">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
