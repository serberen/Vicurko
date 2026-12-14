import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const env = (k: string) => Deno.env.get(k) ?? "";
const url=env("SUPABASE_URL"), service=env("SUPABASE_SERVICE_ROLE_KEY");
const token=env("DISCORD_TOKEN"), trigger=env("SYNC_TRIGGER_SECRET");
const add="1026443101188935740", change="1026235145017114684";
const db=createClient(url,service,{auth:{persistSession:false}});
const startedAt=Date.now(), MAX=120000;
const api="https://discord.com/api/v10";
async function discord(path:string) {
 const r=await fetch(api+path,{headers:{Authorization:"Bot "+token}});
 if(!r.ok) throw new Error("Discord "+r.status+": "+await r.text());
 return r.status===204?null:await r.json();
}
type W={norwegian:string;vicurko:string;pos:string|null};
function parse(line:string):W|null {
 const m=line.match(/^\s*(.+?)\s*\/\s*(.+?)\s*$/); if(!m)return null;
 let vc=m[2].trim(); const suffix=vc.match(/\s+([VSA])\s*$/i);
 const pos=suffix?({V:"Verb",S:"Substantiv",A:"Adjektiv"} as Record<string,string>)[suffix[1].toUpperCase()]:null;
 if(suffix)vc=vc.slice(0,suffix.index).trim();
 return m[1].trim()&&vc?{norwegian:m[1].trim(),vicurko:vc,pos}:null;
}
function addWord(content:string){for(const l of content.split(/\r?\n/)){const w=parse(l);if(w)return w;}return null;}
function changeWords(content:string){const ws=content.split(/\r?\n/).map(parse).filter((x):x is W=>!!x);return ws.length>1?{before:ws[0],after:ws[1]}:null;}
async function approvals(m:any){
 const us=await discord("/channels/"+m.channel_id+"/messages/"+m.id+"/reactions/%E2%9C%85?limit=100") as any[];
 return Array.isArray(us)&&new Set(us.filter(u=>!u.bot).map(u=>u.id)).size>=2;
}
async function cursor(ch:string){const {data,error}=await db.from("discord_sync_state").select("last_message_id").eq("channel_id",ch).maybeSingle();if(error)throw error;return data?.last_message_id??null;}
async function setCursor(ch:string,id:string){const {error}=await db.from("discord_sync_state").upsert({channel_id:ch,last_message_id:id,updated_at:new Date().toISOString()},{onConflict:"channel_id"});if(error)throw error;}
async function deactivate(id:string){
 const {data,error}=await db.from("words").select("*").eq("source_message_id",id).maybeSingle();if(error)throw error;if(!data?.active)return;
 const {error:e}=await db.from("words").update({active:false}).eq("source_message_id",id);if(e)throw e;
 if(data.change_from_norwegian&&data.change_from_vicurko){const {error:e2}=await db.from("words").update({active:true}).ilike("norwegian",data.change_from_norwegian).ilike("vicurko",data.change_from_vicurko);if(e2)throw e2;}
}
async function save(m:any,w:W,before?:W){
 if(before){const {error}=await db.from("words").update({active:false}).ilike("norwegian",before.norwegian).ilike("vicurko",before.vicurko).eq("active",true);if(error)throw error;}
 const {error}=await db.from("words").upsert({source_message_id:m.id,source_channel_id:m.channel_id,norwegian:w.norwegian,vicurko:w.vicurko,part_of_speech:w.pos??before?.pos??null,active:true,approved_at:new Date().toISOString(),change_from_norwegian:before?.norwegian??null,change_from_vicurko:before?.vicurko??null},{onConflict:"source_message_id"});if(error)throw error;
}
async function process(m:any){
 if(m.author?.bot)return;
 if(!(await approvals(m))){await deactivate(m.id);return;}
 if(m.channel_id===add){const w=addWord(m.content);if(w)await save(m,w);}
 else {const c=changeWords(m.content);if(!c)return;const {data,error}=await db.from("words").select("part_of_speech").ilike("norwegian",c.before.norwegian).ilike("vicurko",c.before.vicurko).eq("active",true).maybeSingle();if(error)throw error;await save(m,{...c.after,pos:c.after.pos??data?.part_of_speech??null},c.before);}
}
async function sync(ch:string){
 let after=await cursor(ch), count=0;
 while(Date.now()-startedAt<MAX-8000){
  const page=await discord("/channels/"+ch+"/messages"+(after?"?after="+after+"&limit=100":"?limit=100")) as any[];
  if(!page.length)break;
  page.sort((a,b)=>BigInt(a.id)<BigInt(b.id)?-1:1);
  for(const m of page){if(Date.now()-startedAt>=MAX-8000)break;await process(m);after=m.id;await setCursor(ch,after);count++;}
  if(page.length<100)break;
 }
 return {channel:ch,processed:count,cursor:after};
}
Deno.serve(async req=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 if(!trigger||req.headers.get("x-sync-secret")!==trigger)return new Response("Unauthorized",{status:401});
 if(!url||!service||!token)return Response.json({error:"Missing server secrets"},{status:500});
 try {const results=[];for(const ch of [add,change]){if(Date.now()-startedAt>MAX-8000)break;results.push(await sync(ch));}return Response.json({ok:true,results,durationMs:Date.now()-startedAt});}
 catch(e){console.error(e);return Response.json({error:String(e)},{status:500});}
});