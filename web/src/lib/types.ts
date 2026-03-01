export type Direction = "N" | "S";

export interface DisplayRowConfig {
  routeId: string;
  stationId: string;
  stationName: string;
  direction: Direction;
}

export interface DisplayConfig {
  id: number;
  name: string;
  row1: DisplayRowConfig;
  row2: DisplayRowConfig;
  updatedAt?: string;
}

export interface DisplayPayloadRow {
  routeId: string;
  stationId: string;
  stationName: string;
  direction: Direction;
  directionLabel: string;
  arrivalsMin: number[];
  status: "ok" | "no_data" | "error";
}

export interface DisplayPayload {
  generatedAt: string;
  rows: [DisplayPayloadRow, DisplayPayloadRow];
}
