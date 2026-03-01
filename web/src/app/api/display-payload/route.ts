import { NextRequest, NextResponse } from "next/server";
import GtfsRealtimeBindings from "gtfs-realtime-bindings";
import { getDisplayConfig } from "@/lib/config-store";
import { isDisplayTokenAuthorized } from "@/lib/auth";
import { FEED_BY_GROUP, ROUTE_TO_GROUP } from "@/lib/mta-static";
import type { Direction, DisplayPayload, DisplayPayloadRow, DisplayRowConfig } from "@/lib/types";

type FeedMessage = InstanceType<
  typeof GtfsRealtimeBindings.transit_realtime.FeedMessage
>;

export const runtime = "nodejs";

function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "bigint") {
    return Number(value);
  }
  if (value && typeof value === "object" && "toNumber" in value) {
    const withToNumber = value as { toNumber: () => number };
    return withToNumber.toNumber();
  }
  return Number(value);
}

function normalizeTargetStopId(stationId: string, direction: Direction) {
  const normalized = stationId.trim().toUpperCase();
  if (normalized.endsWith("N") || normalized.endsWith("S")) {
    return normalized;
  }
  return `${normalized}${direction}`;
}

function directionLabel(direction: Direction) {
  return direction === "N" ? "Uptown" : "Downtown";
}

async function fetchFeed(url: string): Promise<FeedMessage> {
  const response = await fetch(url, {
    next: { revalidate: 15 },
  });

  if (!response.ok) {
    throw new Error(`Feed request failed (${response.status}) for ${url}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  return GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(buffer);
}

function extractArrivalsForRow(
  row: DisplayRowConfig,
  feed: FeedMessage | undefined,
) {
  if (!feed) {
    return [];
  }

  const nowEpochSec = Math.floor(Date.now() / 1000);
  const targetStopId = normalizeTargetStopId(row.stationId, row.direction);
  const targetBaseStop = row.stationId.trim().toUpperCase();
  const arrivals: number[] = [];

  for (const entity of feed.entity ?? []) {
    const tripUpdate = entity.tripUpdate;
    if (!tripUpdate?.trip) {
      continue;
    }

    if ((tripUpdate.trip.routeId ?? "").toUpperCase() !== row.routeId) {
      continue;
    }

    for (const update of tripUpdate.stopTimeUpdate ?? []) {
      const stopId = (update.stopId ?? "").toUpperCase();
      if (!stopId) {
        continue;
      }

      const targetMatches =
        stopId === targetStopId ||
        stopId.startsWith(targetStopId) ||
        stopId === targetBaseStop;
      if (!targetMatches) {
        continue;
      }

      const eventTime = update.arrival?.time ?? update.departure?.time;
      if (eventTime === undefined || eventTime === null) {
        continue;
      }

      const epoch = toNumber(eventTime);
      if (!Number.isFinite(epoch)) {
        continue;
      }

      const minutes = Math.ceil((epoch - nowEpochSec) / 60);
      if (minutes >= 0) {
        arrivals.push(minutes);
      }
    }
  }

  return [...new Set(arrivals)].sort((a, b) => a - b).slice(0, 3);
}

function rowToPayload(
  row: DisplayRowConfig,
  feed: FeedMessage | undefined,
): DisplayPayloadRow {
  try {
    const arrivalsMin = extractArrivalsForRow(row, feed);
    return {
      routeId: row.routeId,
      stationId: row.stationId,
      stationName: row.stationName,
      direction: row.direction,
      directionLabel: directionLabel(row.direction),
      arrivalsMin,
      status: arrivalsMin.length ? "ok" : "no_data",
    };
  } catch {
    return {
      routeId: row.routeId,
      stationId: row.stationId,
      stationName: row.stationName,
      direction: row.direction,
      directionLabel: directionLabel(row.direction),
      arrivalsMin: [],
      status: "error",
    };
  }
}

export async function GET(request: NextRequest) {
  if (!isDisplayTokenAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const config = await getDisplayConfig();
  const groups = new Set([
    ROUTE_TO_GROUP[config.row1.routeId],
    ROUTE_TO_GROUP[config.row2.routeId],
  ]);

  const feedByGroup = new Map<string, FeedMessage>();
  await Promise.all(
    [...groups].map(async (group) => {
      if (!group) {
        return;
      }

      try {
        const feed = await fetchFeed(FEED_BY_GROUP[group]);
        feedByGroup.set(group, feed);
      } catch {
        // If one group fails to fetch, the row using it falls back to no_data/error.
      }
    }),
  );

  const row1 = rowToPayload(config.row1, feedByGroup.get(ROUTE_TO_GROUP[config.row1.routeId]));
  const row2 = rowToPayload(config.row2, feedByGroup.get(ROUTE_TO_GROUP[config.row2.routeId]));

  const payload: DisplayPayload = {
    generatedAt: new Date().toISOString(),
    rows: [row1, row2],
  };

  return NextResponse.json(payload, {
    headers: {
      "cache-control": "public, s-maxage=10, stale-while-revalidate=20",
    },
  });
}
