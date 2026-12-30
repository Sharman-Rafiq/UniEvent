import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Problems with the two environment variables, shown by ConfigBanner.
// An empty list means the app is set up correctly.
export const configProblems = [];
if (!supabaseUrl) configProblems.push("NEXT_PUBLIC_SUPABASE_URL is missing");
else if (!/^https?:\/\/[^/]+$/.test(supabaseUrl.trim()) || supabaseUrl !== supabaseUrl.trim())
  configProblems.push("NEXT_PUBLIC_SUPABASE_URL must look like https://<project-id>.supabase.co (no spaces, no / at the end)");
if (!supabaseAnonKey) configProblems.push("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing");
else if (supabaseAnonKey.startsWith("sb_secret_"))
  configProblems.push("NEXT_PUBLIC_SUPABASE_ANON_KEY is a secret key; use the publishable key instead");
else if (supabaseAnonKey !== supabaseAnonKey.trim())
  configProblems.push("NEXT_PUBLIC_SUPABASE_ANON_KEY has a space at the start or end");

// One Supabase client for the whole app (browser side)
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key"
);
