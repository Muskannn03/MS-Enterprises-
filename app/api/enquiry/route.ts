const reply=(message:string,status=200)=>Response.json({message},{status});
export async function POST(req:Request){
const b=await req.json().catch(()=>null);
if(!b)return reply("Invalid request.",400);
const s=(k:string)=>String(b[k]??"").trim().slice(0,2000);
if(s("website"))return reply("Enquiry sent.");
if(!s("name")||!/^[+\d][\d\s-]{6,}$/.test(s("phone"))||!/^\S+@\S+\.\S+$/.test(s("email")))return reply("Enter your name, a valid phone number and a valid email.",400);
const {RESEND_API_KEY:key,ENQUIRY_TO:to,ENQUIRY_FROM:from}=process.env;
if(!key||!to||!from)return reply("Online enquiries are not set up yet. Please try again later.",503);
const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to,reply_to:s("email"),subject:`Blinds enquiry from ${s("name").replace(/\s+/g," ")}`,text:["name","phone","email","product","quantity","message"].map(k=>`${k}: ${s(k)}`).join("\n")})}).catch(()=>null);
return r?.ok?reply("Enquiry sent. We will contact you."):reply("Your enquiry was not sent. Please try again.",502)}
