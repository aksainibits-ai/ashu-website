import {NextResponse} from "next/server";
import {createAdminClient} from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const secret=process.env.CRON_SECRET;
 if(!secret||request.headers.get("authorization")!=="Bearer "+secret)return NextResponse.json({error:"Unauthorised"},{status:401});
 const admin=createAdminClient();
 const {data:expired,error}=await admin.from("enquiries").delete().lte("retention_until",new Date().toISOString()).select("id");
 if(error)return NextResponse.json({error:"Enquiry retention cleanup failed."},{status:500});
 const reviewCutoff=new Date(Date.now()-90*24*60*60*1000).toISOString();
 const {data:expiredReviews,error:reviewError}=await admin.from("ai_question_reviews").delete().lt("created_at",reviewCutoff).select("id");
 if(reviewError)return NextResponse.json({error:"AI review-question retention cleanup failed."},{status:500});
 const {data:rateLimits,error:rateError}=await admin.rpc("cleanup_rate_limits");
 if(rateError)return NextResponse.json({error:"Rate-limit cleanup failed."},{status:500});
 return NextResponse.json({deletedEnquiries:expired?.length||0,deletedAiReviewQuestions:expiredReviews?.length||0,deletedRateLimitKeys:rateLimits||0},{headers:{"Cache-Control":"no-store"}});
}