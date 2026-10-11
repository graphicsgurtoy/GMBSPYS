import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jpuaxsnfhnhkqjojcoyi.supabase.co";
const supabaseKey = "sb_publishable_uRDPO1BHwd0qyl8YcZmZ9w_ynM_m8wY";

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);