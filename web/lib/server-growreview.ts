import {createClient} from "@supabase/supabase-js";
import type {Database} from "./database";
export const response=(error:string,status=400)=>Response.json({error},{status});
export function serverClient(token?:string){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)throw Error('Supabase configuration missing.');return createClient<Database>(url,key,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},global:{headers:token?{Authorization:'Bearer '+token}:{}}})}
export async function authorized(req:Request){const token=req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];if(!token)throw Error('Authentication required.');const db=serverClient(token);const {data,error}=await db.auth.getUser(token);if(error||!data.user)throw Error('Session expired. Sign in again.');return {db,user:data.user}}
export async function input(req:Request){const s=await req.text();if(s.length>25000)throw Error('Request too large.');return JSON.parse(s);}
export function uuid(x:unknown):x is string{return typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)}
export async function generate(instructions:string,context:string){
 const key=process.env.OPENAI_API_KEY;if(!key)throw Error('AI is not configured. Add OPENAI_API_KEY on the server.');
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',instructions,input:context,max_output_tokens:900}),signal:AbortSignal.timeout(35000)});
 if(!r.ok)throw Error('AI provider returned HTTP '+r.status+'. Check server configuration and quota.');
 const data=await r.json();const text=(data.output||[]).flatMap((x:any)=>x.content||[]).filter((x:any)=>x.type==='output_text').map((x:any)=>x.text).join('\n').trim();if(!text)throw Error('AI returned no draft.');return text;
}
