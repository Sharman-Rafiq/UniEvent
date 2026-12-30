import { configProblems } from "@/lib/supabaseClient";

// Shows a clear message when the Supabase environment variables are wrong,
// instead of a vague "Failed to fetch" error on every page.
export default function ConfigBanner() {
  if (configProblems.length === 0) return null;
  return (
    <div className="border-b border-rose-200 bg-rose-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 text-sm text-rose-800">
        <p className="font-bold">The app is not connected to Supabase.</p>
        <ul className="mt-1 list-disc pl-5">
          {configProblems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="mt-1">
          Fix it in Vercel → Settings → Environment Variables (or in .env.local), then redeploy without build cache.
        </p>
      </div>
    </div>
  );
}
