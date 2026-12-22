import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) =>
  NextResponse.json(body, { status, headers: noStore });

export async function POST(request: Request) {
  if (process.env.ENABLE_CONTACT_CAPTURE !== "true") {
    return reply({ error: "Contact requests are not enabled." }, 403);
  }

  try {
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;
    const canonicalOrigin = process.env.NEXT_PUBLIC_SITE_URL
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
      : null;
    if (!origin || (origin !== requestOrigin && origin !== canonicalOrigin)) {
      return reply({ error: "Invalid request origin." }, 403);
    }
    if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
      return reply({ error: "JSON requests only." }, 415);
    }
    const raw = await request.text();
    if (raw.length > 5000) return reply({ error: "Submission is too large." }, 413);

    let body: unknown;
    try { body = JSON.parse(raw); } catch { return reply({ error: "Invalid submission." }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return reply({ error: "Invalid submission." }, 400);
    }
    const input = body as Record<string, unknown>;
    if (typeof input.website === "string" && input.website.trim()) return reply({ ok: true });
    const { name, channel, contact, consent } = input;
    if (typeof name !== "string" || name.trim().length > 100 ||
        (channel !== "whatsapp" && channel !== "email") ||
        typeof contact !== "string" || contact.trim().length > 254 ||
        consent !== true) {
      return reply({ error: "Please check your contact details and consent." }, 400);
    }

    const cleanContact = contact.trim();
    const validEmail = channel === "email" &&
      cleanContact.length <= 254 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);
    const validPhone = channel === "whatsapp" &&
      cleanContact.length <= 24 &&
      /^\+?[0-9][0-9\s().-]{6,23}$/.test(cleanContact);
    if (!validEmail && !validPhone) return reply({ error: "Please enter a valid contact detail." }, 400);

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || request.headers.get("x-real-ip") || "unknown";
    const clientKey = createHash("sha256").update("contact-capture:" + ip).digest("hex");
    const supabase = createAdminClient();
    const { data: allowed, error: limitError } = await supabase.rpc("consume_rate_limit", {
      p_key: clientKey,
      p_limit: 3,
      p_window_seconds: 3600
    });
    if (limitError || allowed !== true) {
      return reply({ error: "Please try again later." }, 429);
    }

    const now = new Date();
    const retentionUntil = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase.from("enquiries").insert({
      name: name.trim() || "Website visitor",
      phone: validPhone ? cleanContact : "Not provided",
      email: validEmail ? cleanContact.toLowerCase() : null,
      category: "General enquiry",
      message: "Visitor voluntarily requested a response via the website contact prompt. Preferred channel: " +
        (validPhone ? "WhatsApp." : "Email."),
      consent_at: now.toISOString(),
      retention_until: retentionUntil,
      status: "new",
      internal_notes: null,
      updated_at: now.toISOString()
    }).select("id").single();

    if (error || !data) return reply({ error: "Submissions are temporarily unavailable." }, 503);
    return reply({ ok: true, requestId: data.id }, 201);
  } catch (error) {
    console.error("[contact-capture] request failed", { name:error instanceof Error?error.name:"UnknownError", message:error instanceof Error?error.message:"Unknown error" });
    return reply({ error: "Submissions are temporarily unavailable." }, 503);
  }
}
