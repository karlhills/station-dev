# Station

Station is a local-first development status board. It reads a file-based profile (`station.json`) from your project and tells you, at a glance, whether the project is ready to work on (ports open, HTTP checks passing, key processes running).

![Station UI](assets/screenshot1.png)

## Features
- File-based profile per project (`station.json`)
- Checks: open ports, HTTP status, process presence
- Local-only, no cloud dependencies
- Live reload when the profile file changes

## Install
```bash
npm install
```

## Run in development
```bash
npm run dev
```

Open the UI at `http://localhost:5173`.

## Build + run in production
```bash
npm run build
npm start
```

The server runs on `http://localhost:5180` and serves the UI from `apps/ui/dist`.

## Run from any directory (global CLI)
```bash
npm link
```

Then from anywhere:
```bash
station --profile /absolute/path/to/station.json
```

The CLI auto-builds on first run if needed.

### Initialize a profile in any folder
From a project directory:
```bash
station init
```

This creates `./station.json` if it does not exist, then starts the server.

## Profile file (`station.json`)
Station loads a profile from a file path. You can:
- Pass a path: `--profile /absolute/path/to/station.json`
- Or place `station.json` in the current directory (default)

Example:
```json
{
  "name": "My Project",
  "refreshSeconds": 2,
  "ports": [
    { "port": 3000, "label": "Web" },
    { "port": 5180, "label": "Station API" }
  ],
  "http": [
    { "url": "http://localhost:3000/health", "label": "Health", "method": "GET" }
  ],
  "processes": [
    { "name": "node", "label": "Node runtime" }
  ]
}
```

## CLI usage
- `node apps/server/dist/index.js --profile /absolute/path/to/station.json`
- `npm start -- --profile /absolute/path/to/station.json`
- `station --profile /absolute/path/to/station.json`

## Process detection notes
Process checks are best-effort and intentionally simple. On macOS/Linux we scan `ps -A -o comm=` and on Windows we scan `tasklist`. If the process name is contained in a command name (case-insensitive), the check is considered up.

## Roadmap
- Profiles per workspace with quick switching
- Grouping and tags
- Tray icon and quick actions
- Per-check command hooks
