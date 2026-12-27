import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const url = process.env.DATABASE_URL;
    if (!url) return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 500 });
    const sql = neon(url);
    const rows = await sql`
      SELECT id, name, created_at, payload
      FROM scenarios
      WHERE id = ${id}
      LIMIT 1
    `;
    if (!rows.length) return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    return NextResponse.json({ scenario: rows[0] });
  } catch {
    return NextResponse.json({ error: "Could not load scenario." }, { status: 500 });
  }
}
