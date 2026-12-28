import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {Database} from "./database";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured=Boolean(url && key && !url.includes('YOUR_PROJECT') && !key.includes('YOUR_SUPABASE'));
let instance:SupabaseClient<Database>|undefined;
function getClient(){if(!configured)throw Error('Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in web/.env.local.');return instance??=createClient<Database>(url!,key!);}
// Lazy initialization keeps public pages/builds usable before configuration.
export const supabase=new Proxy({} as SupabaseClient<Database>,{get(_target,property){const client=getClient();const value=Reflect.get(client,property);return typeof value==='function'?value.bind(client):value;}});
