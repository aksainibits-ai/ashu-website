import {NextResponse} from "next/server";
import {getStaff,canApprove} from "@/lib/authz";
import {createAdminClient} from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
const noStore={"Cache-Control":"private, no-store"};
const officialHosts=["indiacode.nic.in","legislative.gov.in","egazette.gov.in","sci.gov.in","delhihighcourt.nic.in","ecourts.gov.in","nalsa.gov.in","consumerhelpline.gov.in","lawmin.gov.in"];
function isOfficialSource(value:string){
 try{const url=new URL(value);return url.protocol==="https:"&&officialHosts.some(host=>url.hostname===host||url.hostname.endsWith("."+host));}catch{return false;}
}
async function authorised(request:Request){
 const staff=await getStaff();if(!staff)return {error:NextResponse.json({error:"Unauthorised"},{status:401,headers:noStore}),staff:null};
 const origin=request.headers.get("origin");const current=new URL(request.url).origin;
 const canonical=process.env.NEXT_PUBLIC_SITE_URL?new URL(process.env.NEXT_PUBLIC_SITE_URL).origin:null;
 if(request.method!=="GET"&&(!origin||(origin!==current&&origin!==canonical)))return {error:NextResponse.json({error:"Invalid request origin."},{status:403,headers:noStore}),staff:null};
 return {error:null,staff};
}
export async function GET(request:Request){
 const auth=await authorised(request);if(auth.error)return auth.error;
 const db=createAdminClient();
 const [entriesResult]=await Promise.all([
  db.from("ai_knowledge_entries").select("id,language,title,question_patterns,answer,source_urls,category,status,review_note,law_version,source_verified_at,updated_at").order("updated_at",{ascending:false}).limit(200)
 ]);
 const reviewsResult=canApprove(auth.staff!.role)
  ?await db.from("ai_question_reviews").select("id,question,language,confidence,outcome,created_at").eq("outcome","unanswered").order("created_at",{ascending:false}).limit(100)
  :{data:[],error:null};
 if(entriesResult.error||reviewsResult.error)return NextResponse.json({error:"Could not load the AI knowledge workspace."},{status:500,headers:noStore});
 return NextResponse.json({entries:entriesResult.data||[],reviews:reviewsResult.data||[]},{headers:noStore});
}
export async function POST(request:Request){
 const auth=await authorised(request);if(auth.error)return auth.error;const body=await request.json().catch(()=>null);
 if(!body||!["en","hi"].includes(body.language)||typeof body.title!=="string"||typeof body.answer!=="string"||typeof body.category!=="string"||!Array.isArray(body.question_patterns)||!Array.isArray(body.source_urls))return NextResponse.json({error:"Invalid knowledge entry."},{status:400,headers:noStore});
 if(body.title.length<3||body.title.length>180||body.answer.length<20||body.answer.length>5000||body.question_patterns.length>30||body.source_urls.length>10||(body.law_version!==undefined&&(typeof body.law_version!=="string"||body.law_version.length>160)))return NextResponse.json({error:"Entry exceeds allowed limits."},{status:400,headers:noStore});
 const patterns=body.question_patterns.filter((v:unknown)=>typeof v==="string"&&v.trim().length>1&&v.length<=160).map((v:string)=>v.trim());
 const rawUrls=body.source_urls.filter((v:unknown)=>typeof v==="string"&&v.trim().length>0).map((v:string)=>v.trim());
 if(!patterns.length||!rawUrls.length||rawUrls.some((url:string)=>!isOfficialSource(url)))return NextResponse.json({error:"Add at least one HTTPS source from an official Indian government or court website."},{status:400,headers:noStore});
 const db=createAdminClient();const {data,error}=await db.from("ai_knowledge_entries").insert({language:body.language,title:body.title.trim(),question_patterns:patterns,answer:body.answer.trim(),source_urls:rawUrls,category:body.category.slice(0,60),law_version:typeof body.law_version==="string"?body.law_version.trim()||null:null,status:"draft",created_by:auth.staff!.userId,updated_by:auth.staff!.userId}).select("id,title,status").single();
 if(error)return NextResponse.json({error:"Could not save the draft."},{status:500,headers:noStore});
 return NextResponse.json({entry:data},{status:201,headers:noStore});
}
export async function PATCH(request:Request){
 const auth=await authorised(request);if(auth.error)return auth.error;const body=await request.json().catch(()=>null);
 if(!body)return NextResponse.json({error:"Invalid update."},{status:400,headers:noStore});
 const db=createAdminClient();
 if(typeof body.review_id==="string"&&["reviewed","dismissed"].includes(body.review_status)){
  if(!canApprove(auth.staff!.role))return NextResponse.json({error:"Only an owner or advocate can review unanswered questions."},{status:403,headers:noStore});
  if(!/^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(body.review_id))return NextResponse.json({error:"Invalid review item."},{status:400,headers:noStore});
  const {data,error}=await db.from("ai_question_reviews").update({outcome:body.review_status,reviewed_at:new Date().toISOString(),reviewed_by:auth.staff!.userId}).eq("id",body.review_id).eq("outcome","unanswered").select("id,outcome").maybeSingle();
  if(error||!data)return NextResponse.json({error:"Could not update this review item."},{status:409,headers:noStore});
  return NextResponse.json({review:data},{headers:noStore});
 }
 if(typeof body.id!=="string"||!/^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(body.id)||!["approved","draft","archived"].includes(body.status))return NextResponse.json({error:"Invalid knowledge update."},{status:400,headers:noStore});
 if(body.status==="approved"&&!canApprove(auth.staff!.role))return NextResponse.json({error:"Only an owner or advocate can approve knowledge."},{status:403,headers:noStore});
 if(body.status==="approved"&&body.source_review_confirmed!==true)return NextResponse.json({error:"Confirm that you checked the official source and current law before approving."},{status:400,headers:noStore});
 const {data:current,error:readError}=await db.from("ai_knowledge_entries").select("source_urls").eq("id",body.id).maybeSingle();
 if(readError||!current)return NextResponse.json({error:"Knowledge entry not found."},{status:404,headers:noStore});
 if(body.status==="approved"&&(!Array.isArray(current.source_urls)||!current.source_urls.length||current.source_urls.some((url:string)=>!isOfficialSource(url))))return NextResponse.json({error:"Approval requires at least one valid official source URL."},{status:400,headers:noStore});
 const now=new Date().toISOString();
 const update:Record<string,unknown>={status:body.status,review_note:typeof body.review_note==="string"?body.review_note.slice(0,1000):null,updated_by:auth.staff!.userId,updated_at:now};
 if(body.status==="approved"){update.source_verified_at=now;update.source_verified_by=auth.staff!.userId;}
 const {data,error}=await db.from("ai_knowledge_entries").update(update).eq("id",body.id).select("id,status,source_verified_at").maybeSingle();
 if(error||!data)return NextResponse.json({error:"Could not update this entry."},{status:500,headers:noStore});
 return NextResponse.json({entry:data},{headers:noStore});
}
