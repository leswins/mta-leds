from __future__ import annotations

from dataclasses import dataclass
from typing import Any


try:
    from rgbmatrix import RGBMatrix, RGBMatrixOptions, graphics
except ImportError:  # pragma: no cover - allows local non-Pi testing
    RGBMatrix = None
    RGBMatrixOptions = None
    graphics = None


@dataclass
class RenderRow:
    route_id: str
    direction_label: str
    arrivals_min: list[int]
    station_name: str
    status: str


class MatrixRenderer:
    def __init__(self, brightness: int = 10, rows: int = 32, cols: int = 64, chain_length: int = 2):
        self._enabled = RGBMatrix is not None and graphics is not None
        self._matrix = None
        self._font_small = None
        self._font_tiny = None

        if not self._enabled:
            return

        options = RGBMatrixOptions()
        options.rows = rows
        options.cols = cols
        options.chain_length = chain_length
        options.parallel = 1
        options.brightness = brightness
        options.hardware_mapping = "adafruit-hat-pwm"
        options.disable_hardware_pulsing = True
        self._matrix = RGBMatrix(options=options)

        self._font_small = graphics.Font()
        self._font_small.LoadFont("/home/leslie/rpi-rgb-led-matrix/fonts/6x10.bdf")
        self._font_tiny = graphics.Font()
        self._font_tiny.LoadFont("/home/leslie/rpi-rgb-led-matrix/fonts/5x8.bdf")

        self._white = graphics.Color(230, 235, 255)
        self._yellow = graphics.Color(245, 221, 88)
        self._mint = graphics.Color(63, 190, 154)
        self._divider = graphics.Color(95, 113, 143)
        self._red = graphics.Color(235, 79, 79)

    def render(self, payload: dict[str, Any]) -> None:
        rows = payload.get("rows") or []
        if len(rows) < 2:
            return

        parsed_rows = [
            RenderRow(
                route_id=str(row.get("routeId", "?")),
                direction_label=str(row.get("directionLabel", "")),
                arrivals_min=[int(x) for x in (row.get("arrivalsMin") or []) if str(x).isdigit()],
                station_name=str(row.get("stationName", "")),
                status=str(row.get("status", "error")),
            )
            for row in rows[:2]
        ]

        if not self._enabled:
            line1 = self._format_row(parsed_rows[0])
            line2 = self._format_row(parsed_rows[1])
            print(f"[render preview] {line1} | {line2}")
            return

        canvas = self._matrix.CreateFrameCanvas()
        canvas.Clear()

        self._draw_row(canvas, y_base=12, row=parsed_rows[0])
        self._draw_row(canvas, y_base=28, row=parsed_rows[1])
        graphics.DrawLine(canvas, 0, 15, 127, 15, self._divider)

        self._matrix.SwapOnVSync(canvas)

    def _draw_row(self, canvas, y_base: int, row: RenderRow) -> None:
        route_text = row.route_id
        text = self._format_row(row)
        route_color = self._red if row.status == "error" else self._mint

        graphics.DrawText(canvas, self._font_small, 1, y_base, route_color, route_text)
        graphics.DrawText(canvas, self._font_tiny, 15, y_base - 4, self._white, row.direction_label)
        graphics.DrawText(canvas, self._font_small, 52, y_base, self._yellow, text)

    def _format_row(self, row: RenderRow) -> str:
        if row.status == "error":
            return "ERR"
        if not row.arrivals_min:
            return "--"
        return ",".join(str(v) for v in row.arrivals_min[:3])
