import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured.");
  return neon(url);
}

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, name, created_at, payload
      FROM scenarios
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ scenarios: rows });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Database error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "Untitled scenario").trim().slice(0, 100);
    const payload = body.payload;
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "A scenario payload object is required." }, { status: 400 });
    }
    const id = randomUUID();
    const sql = getSql();
    await sql`
      INSERT INTO scenarios (id, name, payload)
      VALUES (${id}, ${name}, ${JSON.stringify(payload)}::jsonb)
    `;
    return NextResponse.json({ id, name, url: `/scenario/${id}` }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save scenario" }, { status: 500 });
  }
}
