import { NextResponse } from "next/server";
import { auth } from "@/auth";

const OWNER_EMAIL = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();
const ALLOWED_ACTIONS = new Set(["ping"]);

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || OWNER_EMAIL === "" || email !== OWNER_EMAIL) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let payload: { action?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const action = typeof payload.action === "string" ? payload.action : "";
  if (!ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json({ ok: false, error: "unknown_action" }, { status: 400 });
  }

  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    return NextResponse.json({ ok: false, error: "server_config" }, { status: 500 });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, action }),
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: data.ok ? 200 : 502 });
  } catch (err) {
    console.error("GAS error", err);
    return NextResponse.json({ ok: false, error: "upstream_error" }, { status: 502 });
  }
}
