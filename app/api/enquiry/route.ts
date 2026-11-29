import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";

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

  const integrationConfigured =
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
    return NextResponse.json(
      {
        ok: false,
        error:
          "Your enquiry was received but we couldn't forward it. Please email support@mountainhigh.in.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
