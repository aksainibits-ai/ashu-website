import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";

function isValidOfficeSlot(startsAt: string, endsAt: string) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return false;
  if (end.getTime() - start.getTime() !== 30 * 60 * 1000) return false;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(start);
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  const startMinutes = hour * 60 + minute;
  return startMinutes >= 15 * 60 && startMinutes < 19 * 60;
}

export async function GET() {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("appointment_slots")
      .select("id,starts_at,ends_at").eq("is_available", true)
      .gt("starts_at", new Date().toISOString()).order("starts_at").limit(300);
    if (error) return NextResponse.json({ error: "Appointment availability is temporarily unavailable." }, { status: 503 });
    const slots = (data || []).filter((slot) => isValidOfficeSlot(slot.starts_at, slot.ends_at));
    return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Appointment availability is temporarily unavailable." }, { status: 503 });
  }
}
