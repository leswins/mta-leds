This directory contains GTFS-Realtime schema assets used by the project.

- `nyct-subway.proto`: NYCT extension schema (copied from `gtfs-realtime-NYCT.proto.txt`).

The web backend uses `gtfs-realtime-bindings` to decode feed payloads and does not
need local proto compilation for runtime.
