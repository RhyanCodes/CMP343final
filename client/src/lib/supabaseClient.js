import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Helpful warning during local setup so missing env vars are obvious.
  console.warn(
    "VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. Auth and data calls will fail until configured.",
  );
}

export const supabaseClient = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabaseAnonKey || "public-anon-key-placeholder",
);
