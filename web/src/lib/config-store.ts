import { DEFAULT_CONFIG } from "@/lib/mta-static";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { Direction, DisplayConfig } from "@/lib/types";

interface DisplayConfigRecord {
  id: number;
  name: string;
  row1_route: string;
  row1_station_id: string;
  row1_station_name: string;
  row1_direction: Direction;
  row2_route: string;
  row2_station_id: string;
  row2_station_name: string;
  row2_direction: Direction;
  updated_at?: string;
}

function recordToDisplayConfig(record: DisplayConfigRecord): DisplayConfig {
  return {
    id: record.id,
    name: record.name,
    row1: {
      routeId: record.row1_route,
      stationId: record.row1_station_id,
      stationName: record.row1_station_name,
      direction: record.row1_direction,
    },
    row2: {
      routeId: record.row2_route,
      stationId: record.row2_station_id,
      stationName: record.row2_station_name,
      direction: record.row2_direction,
    },
    updatedAt: record.updated_at,
  };
}

function displayConfigToRecord(config: DisplayConfig): DisplayConfigRecord {
  return {
    id: config.id,
    name: config.name,
    row1_route: config.row1.routeId,
    row1_station_id: config.row1.stationId,
    row1_station_name: config.row1.stationName,
    row1_direction: config.row1.direction,
    row2_route: config.row2.routeId,
    row2_station_id: config.row2.stationId,
    row2_station_name: config.row2.stationName,
    row2_direction: config.row2.direction,
  };
}

export async function getDisplayConfig() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("display_configs")
      .select("*")
      .eq("id", 1)
      .maybeSingle<DisplayConfigRecord>();

    if (error) {
      throw error;
    }

    return data ? recordToDisplayConfig(data) : DEFAULT_CONFIG;
  } catch {
    // Keep UI/API usable even before Supabase is fully configured.
    return DEFAULT_CONFIG;
  }
}

export async function saveDisplayConfig(config: DisplayConfig) {
  const supabase = getSupabaseAdmin();
  const payload = displayConfigToRecord(config);

  const { data, error } = await supabase
    .from("display_configs")
    .upsert(payload)
    .select("*")
    .single<DisplayConfigRecord>();

  if (error) {
    throw error;
  }

  return recordToDisplayConfig(data);
}
