import type { Direction, DisplayConfig } from "@/lib/types";

export const FEED_BASE_URL =
  "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2F";

export const FEED_BY_GROUP = {
  "1234567": `${FEED_BASE_URL}gtfs`,
  ace: `${FEED_BASE_URL}gtfs-ace`,
  bdfm: `${FEED_BASE_URL}gtfs-bdfm`,
  g: `${FEED_BASE_URL}gtfs-g`,
  jz: `${FEED_BASE_URL}gtfs-jz`,
  nqrw: `${FEED_BASE_URL}gtfs-nqrw`,
  l: `${FEED_BASE_URL}gtfs-l`,
  sir: `${FEED_BASE_URL}gtfs-si`,
} as const;

export const ROUTE_TO_GROUP: Record<string, keyof typeof FEED_BY_GROUP> = {
  "1": "1234567",
  "2": "1234567",
  "3": "1234567",
  "4": "1234567",
  "5": "1234567",
  "6": "1234567",
  "7": "1234567",
  A: "ace",
  C: "ace",
  E: "ace",
  B: "bdfm",
  D: "bdfm",
  F: "bdfm",
  M: "bdfm",
  G: "g",
  J: "jz",
  Z: "jz",
  N: "nqrw",
  Q: "nqrw",
  R: "nqrw",
  W: "nqrw",
  L: "l",
  SIR: "sir",
};

export const ROUTE_OPTIONS = Object.keys(ROUTE_TO_GROUP).sort((a, b) =>
  a.localeCompare(b),
);

export const DIRECTION_OPTIONS: Array<{ value: Direction; label: string }> = [
  { value: "N", label: "Uptown / Northbound" },
  { value: "S", label: "Downtown / Southbound" },
];

export interface StationOption {
  stationId: string;
  stationName: string;
}

// Common stations for quick setup. You can always type a custom stop ID.
export const COMMON_STATIONS_BY_ROUTE: Record<string, StationOption[]> = {
  "1": [
    { stationId: "120", stationName: "96 St" },
    { stationId: "127", stationName: "Times Sq-42 St" },
    { stationId: "137", stationName: "South Ferry" },
  ],
  "2": [
    { stationId: "239", stationName: "Atlantic Av-Barclays Ctr" },
    { stationId: "247", stationName: "Times Sq-42 St" },
    { stationId: "250", stationName: "Wakefield-241 St" },
  ],
  "3": [
    { stationId: "232", stationName: "14 St" },
    { stationId: "239", stationName: "Atlantic Av-Barclays Ctr" },
    { stationId: "245", stationName: "Times Sq-42 St" },
  ],
  "4": [
    { stationId: "621", stationName: "125 St" },
    { stationId: "631", stationName: "14 St-Union Sq" },
    { stationId: "640", stationName: "Brooklyn Bridge-City Hall" },
  ],
  "5": [
    { stationId: "621", stationName: "125 St" },
    { stationId: "635", stationName: "Fulton St" },
    { stationId: "640", stationName: "Brooklyn Bridge-City Hall" },
  ],
  "6": [
    { stationId: "621", stationName: "125 St" },
    { stationId: "631", stationName: "14 St-Union Sq" },
    { stationId: "640", stationName: "Brooklyn Bridge-City Hall" },
  ],
  A: [
    { stationId: "A25", stationName: "34 St-Penn Station" },
    { stationId: "A31", stationName: "Fulton St" },
    { stationId: "A55", stationName: "Far Rockaway-Mott Av" },
  ],
  C: [
    { stationId: "A25", stationName: "34 St-Penn Station" },
    { stationId: "A31", stationName: "Fulton St" },
    { stationId: "A34", stationName: "Euclid Av" },
  ],
  E: [
    { stationId: "A25", stationName: "34 St-Penn Station" },
    { stationId: "D14", stationName: "7 Av" },
    { stationId: "G05", stationName: "Jamaica Center-Parsons/Archer" },
  ],
  N: [
    { stationId: "R14", stationName: "14 St-Union Sq" },
    { stationId: "R16", stationName: "Times Sq-42 St" },
    { stationId: "R45", stationName: "Coney Island-Stillwell Av" },
  ],
  Q: [
    { stationId: "R14", stationName: "14 St-Union Sq" },
    { stationId: "R16", stationName: "Times Sq-42 St" },
    { stationId: "D43", stationName: "Coney Island-Stillwell Av" },
  ],
};

export const DEFAULT_CONFIG: DisplayConfig = {
  id: 1,
  name: "default",
  row1: {
    routeId: "4",
    stationId: "640",
    stationName: "Brooklyn Bridge-City Hall",
    direction: "N",
  },
  row2: {
    routeId: "6",
    stationId: "640",
    stationName: "Brooklyn Bridge-City Hall",
    direction: "N",
  },
};
