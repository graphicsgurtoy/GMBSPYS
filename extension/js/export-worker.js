importScripts("records.js","../lib/xlsx.full.min.js");
self.onmessage=({data:{rows,format}})=>{
 try{
 if(!Array.isArray(rows)||!rows.length)throw Error("No records to export.");
 if(rows.length>20000)throw Error("Export at most 20,000 records per file.");
 const columns=GMBRecords.fields;
 let blob;
 if(format==="csv"){const parts=["\uFEFF",columns.join(",")+"\r\n"];for(let i=0;i<rows.length;i+=250){parts.push(GMBRecords.csv(rows.slice(i,i+250),columns).split("\r\n").slice(1).join("\r\n")+"\r\n");self.postMessage({progress:Math.min(i+250,rows.length)});}blob=new Blob(parts,{type:"text/csv;charset=utf-8"});}
 else if(format==="xlsx"){const sheet=XLSX.utils.aoa_to_sheet([columns]);for(let i=0;i<rows.length;i+=250){XLSX.utils.sheet_add_aoa(sheet,rows.slice(i,i+250).map(r=>columns.map(c=>r[c]??"")),{origin:-1});self.postMessage({progress:Math.min(i+250,rows.length)});}const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,"Businesses");blob=new Blob([XLSX.write(book,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});}
 else throw Error("Unsupported format.");
 self.postMessage({blob});
 }catch(e){self.postMessage({error:e.message});}
};
