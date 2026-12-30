import Link from "next/link";
import LiveStats from "@/components/LiveStats";

export const metadata = { title: "About · UniEvent" };

const roles = [
  {
    icon: "🎓",
    title: "Students",
    points: ["Browse and search every campus event", "Register in one click and cancel any time", "See all your registrations in one place"],
  },
  {
    icon: "🧑‍💼",
    title: "Organizers",
    points: ["Publish events for their society", "See who has registered for each event", "Follow society activity in Reports and Analytics"],
  },
  {
    icon: "🛡️",
    title: "Admins",
    points: ["Manage users and their roles", "Add societies and cancel any event", "Read Contact messages and the activity log"],
  },
];

const values = [
  { icon: "⚡", title: "Fast", text: "Seats are checked live, so you never sign up for a full event." },
  { icon: "🔒", title: "Safe", text: "Each role sees only its own pages, and every rule is enforced by the database." },
  { icon: "📱", title: "Anywhere", text: "Works on phones, laptops and lab PCs with no installation." },
];

export default function AboutPage() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-fuchsia-700 px-6 py-12 text-white sm:px-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <p className="text-sm font-semibold uppercase tracking-wider text-white/80">About UniEvent</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
          One place for every event at the University of Management and Technology
        </h1>
        <p className="mt-4 max-w-2xl text-white/85">
          Events at UMT used to be shared through posters, WhatsApp groups and paper lists. Students missed events,
          organizers counted seats by hand, and nobody knew who was really coming. UniEvent brings all of it online:
          societies publish events, students register in seconds, and seat limits are handled automatically.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/events" className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow hover:bg-brand-50">
            Browse events
          </Link>
          <Link href="/contact" className="rounded-xl border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            Contact us
          </Link>
        </div>
      </section>

      <LiveStats light />

      <section>
        <h2 className="text-2xl font-bold text-slate-900">Built for three kinds of users</h2>
        <p className="mt-1 text-slate-600">Every role gets its own portal with only the tools it needs.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.title} className="card p-6">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-100 to-fuchsia-100 text-2xl">{r.icon}</div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{r.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {r.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="text-brand-600">✓</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {values.map((v) => (
          <div key={v.title} className="flex gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-5">
            <span className="text-2xl">{v.icon}</span>
            <div>
              <h3 className="font-bold text-slate-900">{v.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{v.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">A UMT student project</h2>
          <p className="mt-1 text-sm text-slate-600">
            UniEvent was built for the Advance Database Systems Lab (CS431L) at the University of Management and Technology, Lahore.
          </p>
        </div>
        <Link href="/signup" className="btn-primary shrink-0">Create an account</Link>
      </section>
    </div>
  );
}
