/* Shared record normalization and portable export helpers. */
(function(root){
"use strict";
const fields=["business_name","category","phone","email","website","address","city","state","country","google_maps_url","rating","review_count","source"];
const aliases={name:"business_name",business:"business_name",businessname:"business_name",profileurl:"google_maps_url",averagerating:"rating",ratingcount:"review_count",reviews:"review_count",url:"website"};
const str=v=>v==null?"":String(v).trim();
const key=v=>str(v).toLowerCase().replace(/[^a-z0-9]/g,"");
const names=Object.fromEntries(fields.map(f=>[key(f),f]));
function normalize(row){
 if(!row||typeof row!=="object")return null;
 const r={};for(const [k,v] of Object.entries(row)){const f=names[key(k)]||aliases[key(k)];if(f&&["string","number","boolean"].includes(typeof v))r[f]=str(v).slice(0,2000);}
 if(!r.business_name)return null;
 for(const f of ["rating","review_count"]){if(r[f]!==undefined){const n=Number(r[f]);r[f]=r[f]!==""&&Number.isFinite(n)&&n>=0&&(f==="rating"?n<=5:Number.isInteger(n))?n:null;}}
 r.source=["authorized_import","manual","licensed_provider"].includes(r.source)?r.source:"authorized_import";return r;
}
function identity(r){return [r.business_name,r.address,r.city,r.phone,r.website].map(s=>str(s).toLowerCase().replace(/\s+/g," ")).join("|");}
function merge(old,added){const map=new Map();for(const raw of [...old,...added]){const r=normalize(raw);if(r)map.set(identity(r),{...map.get(identity(r)),...r});}return [...map.values()];}
function parseCSV(input){
 const text=input.replace(/^\uFEFF/,"");let rows=[],row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else quoted=false;}else cell+=c;}
 else if(c==='"'&&cell==="")quoted=true;else if(c===","){row.push(cell);cell="";}else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);if(row.some(v=>v!==""))rows.push(row);row=[];cell="";}else cell+=c;}
 if(quoted)throw Error("CSV contains an unclosed quoted field.");row.push(cell);if(row.some(v=>v!==""))rows.push(row);
 const headers=rows.shift()||[];if(!headers.some(h=>(names[key(h)]||aliases[key(h)])==="business_name"))throw Error("CSV requires a business_name or name column.");
 return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??""])));
}
function parse(text,name){const raw=/\.json$/i.test(name)?JSON.parse(text):parseCSV(text);if(!Array.isArray(raw))throw Error("Expected an array of records.");if(raw.length>20000)throw Error("Import up to 20,000 rows at a time.");const records=merge([],raw);return {records,skipped:raw.length-records.length};}
function csvCell(v){let s=v==null?"":String(v);if(typeof v==="string"&&/^[\s\uFEFF]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(rows,cols=fields){return "\uFEFF"+[cols.map(csvCell).join(","),...rows.map(r=>cols.map(c=>csvCell(r[c])).join(","))].join("\r\n");}
root.GMBRecords={fields,normalize,identity,merge,parse,csv};
if(typeof module!=="undefined")module.exports=root.GMBRecords;
})(globalThis);
