"use client";

import { useMemo, useState } from "react";
import {
  COMMON_STATIONS_BY_ROUTE,
  DIRECTION_OPTIONS,
  ROUTE_OPTIONS,
} from "@/lib/mta-static";
import type { Direction, DisplayConfig } from "@/lib/types";

interface ConfigFormProps {
  initialConfig: DisplayConfig;
}

type RowKey = "row1" | "row2";

function padArrivals(arrivals: number[]) {
  if (arrivals.length === 0) {
    return "--";
  }
  return arrivals.join(", ");
}

export function ConfigForm({ initialConfig }: ConfigFormProps) {
  const [config, setConfig] = useState<DisplayConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const stationOptionsRow1 = useMemo(
    () => COMMON_STATIONS_BY_ROUTE[config.row1.routeId] ?? [],
    [config.row1.routeId],
  );
  const stationOptionsRow2 = useMemo(
    () => COMMON_STATIONS_BY_ROUTE[config.row2.routeId] ?? [],
    [config.row2.routeId],
  );

  function updateRow(
    rowKey: RowKey,
    next: Partial<DisplayConfig["row1"]>,
  ) {
    setConfig((prev) => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        ...next,
      },
    }));
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setMessage(body.error ?? "Save failed.");
        return;
      }

      const saved = (await response.json()) as DisplayConfig;
      setConfig(saved);
      setMessage("Saved.");
    } catch {
      setMessage("Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <main className="page-shell">
      <section className="card">
        <div className="heading-row">
          <h1>MTA LED Arrival Board</h1>
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
        <p className="muted">
          Configure each row, then save. The Pi polls the payload endpoint and
          renders this data on a 128x32 display.
        </p>

        <div className="grid">
          <RowEditor
            title="Row 1"
            row={config.row1}
            stationOptions={stationOptionsRow1}
            onChange={(next) => updateRow("row1", next)}
          />
          <RowEditor
            title="Row 2"
            row={config.row2}
            stationOptions={stationOptionsRow2}
            onChange={(next) => updateRow("row2", next)}
          />
        </div>

        <button type="button" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save configuration"}
        </button>
        {message ? <p className="muted">{message}</p> : null}
      </section>

      <section className="card">
        <h2>Preview</h2>
        <div className="led-preview">
          <PreviewRow row={config.row1} />
          <div className="divider" />
          <PreviewRow row={config.row2} />
        </div>
      </section>
    </main>
  );
}

interface RowEditorProps {
  title: string;
  row: DisplayConfig["row1"];
  stationOptions: Array<{ stationId: string; stationName: string }>;
  onChange: (next: Partial<DisplayConfig["row1"]>) => void;
}

function RowEditor({ title, row, stationOptions, onChange }: RowEditorProps) {
  return (
    <fieldset className="row-editor">
      <legend>{title}</legend>

      <label>
        Line
        <select
          value={row.routeId}
          onChange={(event) => {
            const routeId = event.target.value;
            const firstStation = (COMMON_STATIONS_BY_ROUTE[routeId] ?? [])[0];
            onChange({
              routeId,
              stationId: firstStation?.stationId ?? row.stationId,
              stationName: firstStation?.stationName ?? row.stationName,
            });
          }}
        >
          {ROUTE_OPTIONS.map((route) => (
            <option key={route} value={route}>
              {route}
            </option>
          ))}
        </select>
      </label>

      <label>
        Common station
        <select
          value={`${row.stationId}|${row.stationName}`}
          onChange={(event) => {
            const [stationId, stationName] = event.target.value.split("|");
            onChange({ stationId, stationName });
          }}
        >
          <option value={`${row.stationId}|${row.stationName}`}>
            Keep current
          </option>
          {stationOptions.map((station) => (
            <option
              key={`${station.stationId}-${station.stationName}`}
              value={`${station.stationId}|${station.stationName}`}
            >
              {station.stationName} ({station.stationId})
            </option>
          ))}
        </select>
      </label>

      <label>
        Station stop ID
        <input
          value={row.stationId}
          onChange={(event) =>
            onChange({ stationId: event.target.value.toUpperCase() })
          }
        />
      </label>

      <label>
        Station label
        <input
          value={row.stationName}
          onChange={(event) => onChange({ stationName: event.target.value })}
        />
      </label>

      <label>
        Direction
        <select
          value={row.direction}
          onChange={(event) =>
            onChange({ direction: event.target.value as Direction })
          }
        >
          {DIRECTION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}

function PreviewRow({ row }: { row: DisplayConfig["row1"] }) {
  return (
    <div className="preview-row">
      <span className="badge">{row.routeId}</span>
      <div className="preview-main">
        <strong>{row.direction === "N" ? "Uptown" : "Downtown"}</strong>
        <span>{padArrivals([])}</span>
      </div>
      <span className="preview-station">{row.stationName}</span>
    </div>
  );
}
