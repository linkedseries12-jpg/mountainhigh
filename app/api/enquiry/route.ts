import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enquirySchema, type EnquiryInput } from "@/lib/validation";

// Every validated enquiry is saved to public.enquiries in Supabase (provisioned
// through the Vercel Marketplace; table in supabase/migrations). The secret key
// is server-only and bypasses Row Level Security, which keeps the browser's
// public keys out of that table entirely.
function enquiryStore() {
  const url = process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function toRow(e: EnquiryInput) {
  return {
    full_name: e.fullName,
    email: e.email,
    phone: e.phone,
    destination: e.destination,
    trek: e.trek || null,
    travel_date: e.travelDate || null,
    travellers: e.travellers,
    experience: e.experience,
    requests: e.requests || null,
    message: e.message || null,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400 }
    );
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: false, error: "Spam detected" }, { status: 400 });
  }

  const store = enquiryStore();
  const integrationConfigured =
    !!store ||
    !!process.env.ENQUIRY_WEBHOOK_URL ||
    !!process.env.ENQUIRY_EMAIL_API_KEY;

  if (!integrationConfigured) {
    console.info("[enquiry] received (no backend integration configured):", {
      email: parsed.data.email,
      destination: parsed.data.destination,
      travellers: parsed.data.travellers,
      at: new Date().toISOString(),
    });
    return NextResponse.json(
      {
        ok: false,
        pendingIntegration: true,
        message:
          "The form validated correctly, but Mountain High's email or CRM integration is not yet configured. Please email support@mountainhigh.in directly for now.",
      },
      { status: 503 }
    );
  }

  if (store) {
    const { error } = await store.from("enquiries").insert(toRow(parsed.data));
    if (error) {
      console.error("[enquiry] save failed:", error.message);
      return NextResponse.json(
        {
          ok: false,
          error:
            "We couldn't save your enquiry just now. Please email support@mountainhigh.in.",
        },
        { status: 502 }
      );
    }
  }

  try {
    if (process.env.ENQUIRY_WEBHOOK_URL) {
      await fetch(process.env.ENQUIRY_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source: "mountainhigh.in /booking",
          receivedAt: new Date().toISOString(),
          enquiry: parsed.data,
        }),
      });
    }
  } catch (err) {
    console.error("[enquiry] forward failed", err);
    // Already saved in Supabase, so the enquiry isn't lost; only fail when
    // the webhook was the sole destination.
    if (!store) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Your enquiry was received but we couldn't forward it. Please email support@mountainhigh.in.",
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}
