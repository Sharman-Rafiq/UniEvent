import "./globals.css";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ConfigBanner from "@/components/ConfigBanner";

export const metadata = {
  title: "UniEvent – University Event Management System",
  description: "Discover and register for UMT university events",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        <ConfigBanner />
        <Navbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">{children}</main>

        <footer className="mt-10 border-t border-slate-200/70 bg-white/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid gap-6 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-fuchsia-600 text-sm font-bold text-white">U</span>
                <span className="font-bold text-slate-900">Uni<span className="text-brand-600">Event</span></span>
              </div>
              <p className="mt-2 text-sm text-slate-500">Every campus event at UMT, in one place.</p>
              <p className="mt-3 text-sm text-slate-500">📍 C-II, Johar Town, Lahore</p>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-slate-800">Explore</p>
              <div className="mt-2 flex flex-col gap-1.5 text-slate-500">
                <Link href="/events" className="hover:text-brand-700">Upcoming events</Link>
                <Link href="/calendar" className="hover:text-brand-700">Event calendar</Link>
                <Link href="/societies" className="hover:text-brand-700">Societies</Link>
                <Link href="/about" className="hover:text-brand-700">About UniEvent</Link>
                <Link href="/contact" className="hover:text-brand-700">Contact us</Link>
              </div>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-slate-800">Portals</p>
              <div className="mt-2 flex flex-col gap-1.5 text-slate-500">
                <Link href="/login?as=student" className="hover:text-brand-700">Student login</Link>
                <Link href="/login?as=organizer" className="hover:text-brand-700">Organizer login</Link>
                <Link href="/login?as=admin" className="hover:text-brand-700">Admin login</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200/70 py-4 text-center text-xs text-slate-500">
            © 2026 UniEvent · University of Management and Technology · Advance Database Systems Lab
          </div>
        </footer>
      </body>
    </html>
  );
}
