"use client";

import Link from "next/link";
import { useUser } from "@/lib/useUser";

// Shows its children only to organizers and admins
export default function StaffOnly({ children }) {
  const { user, profile, loading } = useUser();

  if (loading) return <div className="card h-64 animate-pulse bg-slate-100" />;

  const isStaff = profile?.role === "organizer" || profile?.role === "admin";
  if (isStaff) return children;

  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <div className="text-5xl">🔒</div>
      <h1 className="mt-4 text-xl font-bold text-slate-900">For organizers and admins</h1>
      <p className="mt-1 text-sm text-slate-500">
        {user
          ? "Reports and analytics are part of the organizer and admin portals."
          : "Please log in with an organizer or admin account to see this page."}
      </p>
      <Link href={user ? "/events" : "/login?as=organizer"} className="btn-primary mt-6">
        {user ? "Back to Events" : "Organizer Login"}
      </Link>
    </div>
  );
}
