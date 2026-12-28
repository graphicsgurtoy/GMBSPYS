import {authorized,input,response} from "../../../../lib/server-growreview";
export async function POST(req:Request){try{const {db,user}=await authorized(req);const v=await input(req);if(typeof v.keyword!=='string'||typeof v.city!=='string'||!v.keyword.trim()||!v.city.trim()||v.keyword.length>200||v.city.length>200)return response('Enter a keyword and city.');
 const provider=process.env.BUSINESS_PROVIDER_URL;if(!provider)return response('No licensed discovery provider configured. Use saved data, CSV/JSON import, or configure BUSINESS_PROVIDER_URL.',503);
 const endpoint=new URL(provider);if(endpoint.protocol!=='https:')return response('Provider must use HTTPS.',503);
 const quota=await db.rpc('gr_reserve_discovery',{});if(quota.error)return response(quota.error.message,429);
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(process.env.BUSINESS_PROVIDER_TOKEN?{Authorization:'Bearer '+process.env.BUSINESS_PROVIDER_TOKEN}:{})},body:JSON.stringify({keyword:v.keyword.trim(),city:v.city.trim(),limit:200}),redirect:'error',signal:AbortSignal.timeout(25000)});if(!r.ok)return response('Provider HTTP '+r.status,502);
 const raw=await r.text();if(raw.length>2000000)return response('Provider response too large.',502);
 const result=JSON.parse(raw);if(!Array.isArray(result.records)||result.records.length>200||result.storage_and_export_allowed!==true)return response('Provider must confirm storage/export rights and return at most 200 records.',502);
 const fields=['business_name','category','phone','email','website','address','city','state','country','google_maps_url','rating','review_count'];const rows=result.records.filter((x:any)=>typeof x?.business_name==='string'&&x.business_name.trim()).map((x:any)=>({source:'licensed_provider',...Object.fromEntries(fields.filter(f=>typeof x[f]==='string'||typeof x[f]==='number').map(f=>[f,String(x[f]).slice(0,2000)]))}));
 const log=await db.from('searches').insert({user_id:user.id,keyword:v.keyword.trim(),location:v.city.trim(),total_results:rows.length});if(log.error)return response('Search returned results but history could not be saved: '+log.error.message,502);
 return Response.json({records:rows});
 }catch(e){return response(e instanceof Error?e.message:'Discovery request failed.')}}
