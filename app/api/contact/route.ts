import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: noStore });
export async function POST(request: Request) {
  if (process.env.ENABLE_CONTACT_SUBMISSIONS !== "true") return reply({ error: "Contact submissions are not enabled." }, 403);
  try {
    const origin = request.headers.get("origin"), requestOrigin = new URL(request.url).origin;
    const canonicalOrigin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : null;
    if (!origin || (origin !== requestOrigin && origin !== canonicalOrigin)) return reply({ error: "Invalid request origin." }, 403);
    if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return reply({ error: "JSON requests only." }, 415);
    if (Number(request.headers.get("content-length") || 0) > 12000) return reply({ error: "Submission is too large." }, 413);
    const raw = await request.text(); if (raw.length > 12000) return reply({ error: "Submission is too large." }, 413);
    let body: unknown; try { body = JSON.parse(raw); } catch { return reply({ error: "Invalid submission." }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ error: "Invalid submission." }, 400);
    const input = body as Record<string, unknown>;
    if (typeof input.website === "string" && input.website.trim()) return reply({ ok: true });
    const { name, phone, email, category, consent } = input;
    const validEmail = email === undefined || email === null || email === "" || (typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
    const validCategory = category === undefined || category === null || (typeof category === "string" && category.length <= 80);
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100 || typeof phone !== "string" || !/^[+0-9() .-]{7,24}$/.test(phone.trim()) || consent !== true || !validEmail || !validCategory) return reply({ error: "Please check the required fields and consent." }, 400);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const clientKey = createHash("sha256").update("contact:"+ip).digest("hex");
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("submit_enquiry", { p_name:name.trim(),p_phone:phone.trim(),p_email:typeof email==="string"?email.trim()||null:null,p_category:typeof category==="string"?category.trim()||null:null,p_message:"General professional enquiry submitted through the website contact form. No case details were requested.",p_consent:consent,p_client_key:clientKey });
    if (error) { if (/request limit reached/i.test(error.message)) return reply({ error: "Please try again later." },429); return reply({ error:"Submissions are temporarily unavailable." },503); }
    return reply({ ok:true,enquiryId:data },201);
  } catch (error) {
    console.error("[contact-submit] request failed", { name:error instanceof Error?error.name:"UnknownError", message:error instanceof Error?error.message:"Unknown error" });
    return reply({ error:"Submissions are temporarily unavailable." },503);
  }
}
