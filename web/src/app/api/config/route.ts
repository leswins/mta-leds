import { NextRequest, NextResponse } from "next/server";
import { isUiAuthenticated } from "@/lib/auth";
import { getDisplayConfig, saveDisplayConfig } from "@/lib/config-store";
import { ROUTE_TO_GROUP } from "@/lib/mta-static";
import type { Direction, DisplayConfig, DisplayRowConfig } from "@/lib/types";

function isDirection(value: unknown): value is Direction {
  return value === "N" || value === "S";
}

function normalizeRow(input: unknown): DisplayRowConfig | null {
  if (!input || typeof input !== "object") {
    return null;
  }

  const row = input as Record<string, unknown>;
  const routeId = String(row.routeId ?? "").trim().toUpperCase();
  const stationId = String(row.stationId ?? "").trim().toUpperCase();
  const stationName = String(row.stationName ?? "").trim();
  const direction = row.direction;

  if (!routeId || !stationId || !stationName || !isDirection(direction)) {
    return null;
  }

  if (!ROUTE_TO_GROUP[routeId]) {
    return null;
  }

  return { routeId, stationId, stationName, direction };
}

interface ConfigRequest {
  name?: string;
  row1?: unknown;
  row2?: unknown;
}

export async function GET(request: NextRequest) {
  if (!isUiAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = await getDisplayConfig();
  return NextResponse.json(config);
}

export async function PUT(request: NextRequest) {
  if (!isUiAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as ConfigRequest;
  const row1 = normalizeRow(body.row1);
  const row2 = normalizeRow(body.row2);

  if (!row1 || !row2) {
    return NextResponse.json(
      { error: "Invalid payload. Ensure route, station, and direction are set." },
      { status: 400 },
    );
  }

  const config: DisplayConfig = {
    id: 1,
    name: body.name?.trim() || "default",
    row1,
    row2,
  };

  try {
    const saved = await saveDisplayConfig(config);
    return NextResponse.json(saved);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to save config in Supabase.", details: String(error) },
      { status: 500 },
    );
  }
}
