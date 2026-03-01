# MTA LED Arrival Board

This repository contains:

- `web/`: Next.js app (deploy to Vercel) for password-protected display config and GTFS normalization APIs.
- `pi-display/`: Python renderer that polls the API and renders to a 128x32 HUB75 matrix on Raspberry Pi.
- `shared/gtfs/`: GTFS schema assets, including NYCT extension proto.

## 1) Web app setup (Vercel)

### Environment variables

Set these in Vercel project settings:

- `APP_PASSWORD` (set to `93linden` or your own)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DISPLAY_API_TOKEN` (shared secret the Pi sends as Bearer token)

You can start from `web/.env.example`.

### Supabase schema

Run SQL in your Supabase SQL editor:

- `web/supabase/schema.sql`

### Local dev

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:3000`, sign in with your app password, configure Row 1/Row 2, and save.

## 2) Pi renderer setup

Copy `pi-display/` to your Pi (or clone repo there), then:

```bash
cd pi-display
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set at least:

- `DISPLAY_API_URL=https://<your-vercel-domain>/api/display-payload`
- `DISPLAY_API_TOKEN=<same token as web env>`
- `LED_BRIGHTNESS=10`

Run manually:

```bash
python3 main.py
```

## 3) Run on boot with systemd

Use `pi-display/mta-led-display.service` as template:

```bash
sudo cp pi-display/mta-led-display.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable mta-led-display
sudo systemctl restart mta-led-display
sudo systemctl status mta-led-display
```

Adjust paths/user in the service file if your Pi checkout path differs.

## 4) API endpoints

- `GET /api/config` - returns current row config (UI-authenticated)
- `PUT /api/config` - saves row config (UI-authenticated)
- `GET /api/display-payload` - returns normalized 2-row arrival payload (Bearer token authenticated if token is configured)
- `POST /api/auth/login` and `POST /api/auth/logout` - UI auth

## 5) Verification checklist

1. Web login works and blocks unauthenticated access.
2. Saving config persists to Supabase and survives reload.
3. `/api/display-payload` returns two rows with `arrivalsMin`.
4. Pi updates LED rows every poll cycle.
5. Display stays stable on two chained panels at low brightness.
