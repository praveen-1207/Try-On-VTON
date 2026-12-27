import { NextResponse } from "next/server";
import { getNeonDatabase } from "@/lib/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getNeonDatabase();
    const [result] = await sql`
      select
        current_database() as database_name,
        current_user as database_user,
        1 as ready
    `;

    return NextResponse.json({
      connected: true,
      database: result.database_name,
      user: result.database_user,
      ready: result.ready === 1,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database error";

    return NextResponse.json(
      { connected: false, error: message },
      { status: 500 },
    );
  }
}
