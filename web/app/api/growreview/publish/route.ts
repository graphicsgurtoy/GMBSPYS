import {authorized,input,uuid,response} from "../../../../lib/server-growreview";
// Only approved, explicitly allowlisted locations managed by the agency owner.
// Never retry an uncertain write: reconcile against Google first.
export async function POST(req:Request){try{
 const {db,user}=await authorized(req);const v=await input(req);if(!uuid(v.clientId)||!uuid(v.contentId))return response('Invalid input.');
 const {data:c,error:ce}=await db.from('gr_clients').select('id,owner_id').eq('id',v.clientId).single();if(ce||!c||c.owner_id!==user.id)return response('Only the business owner can publish.',403);
 const {data:j,error:je}=await db.from('gr_content').select('*').eq('id',v.contentId).eq('client_id',c.id).single();if(je||!j||j.status!=='ready'||!['post','reply'].includes(j.kind)||!j.body.trim())return response('Save an approved, ready post or review reply first.');
 const config=process.env.GBP_ALLOWED_LOCATIONS,clientId=process.env.GOOGLE_CLIENT_ID,secret=process.env.GOOGLE_CLIENT_SECRET,refresh=process.env.GOOGLE_REFRESH_TOKEN;if(!config||!clientId||!secret||!refresh)return response('Google API not configured. Set agency OAuth credentials and allowed locations.',503);
 const location=JSON.parse(config)[c.id];if(typeof location!=='string'||!/^accounts\/[A-Za-z0-9_-]+\/locations\/[A-Za-z0-9_-]+$/.test(location))return response('This business has no approved Google location mapping.',403);
 if(j.kind==='reply'&&!/^[A-Za-z0-9_-]{1,256}$/.test(j.external_ref))return response('Enter the actual Google review ID.');if(j.body.length>(j.kind==='post'?1500:4000))return response('Content exceeds the supported length.');
 const oauth=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:secret,refresh_token:refresh,grant_type:'refresh_token'}),signal:AbortSignal.timeout(15000)});if(!oauth.ok)return response('Google OAuth refresh failed. Check authorization.',502);const token=(await oauth.json()).access_token;if(!token)return response('Google OAuth did not return an access token.',502);
 const claim=await db.from('gr_publish_attempts').insert({client_id:c.id,content_id:j.id,status:'pending'});if(claim.error)return response('A previous publish attempt exists or claim failed. Check the Google profile before creating another item.',409);
 const endpoint='https://mybusiness.googleapis.com/v4/'+location+(j.kind==='post'?'/localPosts':'/reviews/'+encodeURIComponent(j.external_ref)+'/reply');
 let google:Response;try{google=await fetch(endpoint,{method:j.kind==='post'?'POST':'PUT',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(j.kind==='post'?{languageCode:'en',summary:j.body,topicType:'STANDARD'}:{comment:j.body}),signal:AbortSignal.timeout(25000)})}catch{await db.from('gr_publish_attempts').update({status:'uncertain'}).eq('content_id',j.id);return response('Google response uncertain. Verify manually; do not retry automatically.',502);}
 if(!google.ok){await db.from('gr_publish_attempts').update({status:google.status>=500?'uncertain':'rejected'}).eq('content_id',j.id);return response('Google API HTTP '+google.status+'. Verify access/content and reconcile the attempt before resubmitting.',502);}
 const result=await google.json().catch(()=>({}));const externalId=typeof result.name==='string'?result.name: j.kind==='reply'?j.external_ref:'';
 const attempt=await db.from('gr_publish_attempts').update({status:'confirmed',external_id:externalId}).eq('content_id',j.id).select('content_id').single();
 const saved=await db.from('gr_content').update({status:'completed',external_ref:externalId||j.external_ref}).eq('id',j.id).select('id').single();
 if(attempt.error||saved.error)return response('Google confirmed success but CRM update failed. Do not publish again; verify the Google profile.',502);
 return Response.json({confirmed:true});
 }catch(e){return response(e instanceof Error?e.message:'Publishing request failed. Check configuration.')}
}
