import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn(
    "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing. Supabase admin client will fail until env vars are configured.",
  );
}

export const supabaseAdmin = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabaseServiceRoleKey || "public-anon-key-placeholder",
  {
    auth: {
      persistSession: false,
    },
  },
);
