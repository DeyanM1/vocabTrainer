# VocabTrainer

A pen-first flashcard web app for learning German ↔ French vocabulary. Runs on your home server, accessible from any device on your network. No keyboard required — all input is handwritten with a stylus or finger. Vocabulary files are stored either on the server or locally on your device.

---

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [File Format](#file-format)
- [API Reference](#api-reference)
- [Nginx Proxy Manager Setup](#nginx-proxy-manager-setup)

---

## Features

- ✏️ **Handwritten input** — draw words with a stylus, pen, or finger. No keyboard needed.
- ☁️ **Server file storage** — save and load `.vkd` files directly from your home server
- 💾 **Local file support** — also works with files from your device
- 🎴 **Flashcard learning** — flip cards, mark them correct or incorrect
- 📊 **Progress tracking** — known/unknown status is persisted in the file
- 🔁 **Flexible learning modes** — study only unknown cards, or all cards
- 🔒 **Optional password protection** — protect the server API with a password
- 🌑 **Dark theme** — high-contrast UI built for stylus use on tablets

---

## Requirements

- Docker and Docker Compose (recommended)
- **Or** Node.js 18+ for running without Docker

---

## Installation

### Option A — Docker Compose (recommended)

```bash
# 1. Unzip the project
unzip vokabelkarten.zip && cd vokabelkarten

# 2. Start the container
docker compose up -d --build

# 3. Open in browser
http://localhost:3000
```

Your `.vkd` files will be stored in the `data/` folder next to the `docker-compose.yml`.

---

### Option B — Node.js directly

```bash
cd vokabelkarten
npm install
node server.js
```

The app runs on port `3000` by default.

---

## Configuration

All configuration is done via environment variables. When using Docker Compose, set them in `docker-compose.yml`:

```yaml
environment:
  - PORT=3000
  - DATA_DIR=/data
  - PASSWORD=          # Leave empty to disable password protection
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4040` | Port the server listens on |
| `DATA_DIR` | `./data` | Directory where `.vkd` files are stored |
| `PASSWORD` | *(empty)* | Password for the API. Leave empty to disable. |

### Setting a password

Edit `docker-compose.yml` and set the `PASSWORD` variable:

```yaml
- PASSWORD=meinPasswort
```

Then restart the container:

```bash
docker compose down && docker compose up -d
```

When a password is set, the app will prompt you to enter it the first time you open the server file list. The password is remembered for the browser session.

---

## Usage

Open the app in your browser at `http://your-server:3000`. On a tablet with a stylus, add it to your home screen for a full-screen app experience.

---

### Main Menu

When you open the app you see the main menu. If a file is already loaded, the filename, source (server or local), and card statistics (total / known / unknown) are displayed at the top.

From here you can:
- **Lernen →** — start a learning session with the loaded file
- **Bearbeiten** — add or remove cards
- **Datei öffnen / wechseln** — open a different file from the server or your device
- **+ Neue Datei erstellen** — create a new empty file

---

### Opening a File

Tap **Datei öffnen / wechseln** to reach the file picker. There are two tabs:

#### ☁️ Server tab

Shows all `.vkd` files stored on your home server. Tap a file to load it. The file is fetched directly from the server and stays in memory while you use it. Changes are saved back to the server when you tap **Speichern**.

You can also delete files from the server by tapping the **✕** button on any file row.

If a password is configured, a password field appears automatically before the list loads.

#### 💾 Lokal tab

Tap the upload zone to select a `.vkd` file from your device. The file is loaded into memory locally — saving will download it back to your device.

---

### Creating a New File

Tap **+ Neue Datei erstellen** from the main menu. A prompt asks for a filename (default: `vokabeln.vkd`). You are taken directly to the edit screen to start adding cards.

> New files are created as **local** by default. After saving and downloading, you can re-open them from the server tab if you upload them manually, or just keep working locally.

---

### Editing Cards

Tap **Bearbeiten** to open the edit screen.

**Existing cards** are shown at the top as small thumbnail previews with a status badge:
- `✓` green — marked as known
- `?` pink — not yet known

Tap **✕** on any card to delete it.

**Adding a new card:**

1. Draw the **German word** on the top canvas with your stylus or finger.
2. Draw the **French word** on the bottom canvas.
3. Tap **Hinzufügen +** to add the card to the file.
4. Repeat as many times as needed.

Tap the small **✕** button in the corner of a canvas to clear it and start over.

When done, tap **Speichern ↓**:
- If the file came from the **server** → it is saved back to the server automatically. No download needed.
- If the file is **local** → it is downloaded to your device.

---

### Learning

Tap **Lernen →** from the main menu to open the learning setup.

**Choose what to study:**

| Mode | Description |
|---|---|
| Nur Unbekannte | Only cards not yet marked as known |
| Alle Karten | Every card in the file, regardless of status |

The large number shows how many cards will be shown. Tap **Starten →** to begin.

**During a session:**

1. A card is shown with the German side facing up.
2. Tap the card to flip it and reveal the French side.
3. Two buttons appear after flipping:
   - **✓ Richtig** — you knew it. The card is marked as known in the file.
   - **✗ Falsch** — you did not know it. The card is marked as unknown.
4. The next card appears automatically.

The progress bar at the top and the live score counter (✓ correct / ✗ wrong) update as you go.

---

### Results

After going through all cards you see a summary screen with the number of correct and incorrect answers, and the overall percentage for the round.

From here:
- **Nochmal lernen** — return to the learning setup to start a new session
- **Speichern & Menü** — save the updated file (with new known/unknown statuses) and return to the main menu

---

## File Format

Files use the `.vkd` extension and are plain JSON. You can rename them to `.json` to inspect them in any text editor.

```json
{
  "version": 1,
  "cards": [
    {
      "id": 1718000000000,
      "de": "data:image/png;base64,...",
      "fr": "data:image/png;base64,...",
      "known": false
    }
  ]
}
```

| Field | Type | Description |
|---|---|---|
| `id` | number | Unix timestamp, used as a unique card ID |
| `de` | string | Base64-encoded PNG of the German handwriting |
| `fr` | string | Base64-encoded PNG of the French handwriting |
| `known` | boolean | Whether the card was last answered correctly |

> Because images are stored as base64, files grow with each card. A file with 50 cards is typically 1–3 MB.

---

## API Reference

All endpoints are prefixed with `/api`. If a password is set, every request must include the header `x-password: yourPassword`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/files` | List all `.vkd` files on the server |
| `GET` | `/api/files/:name` | Download a specific file |
| `POST` | `/api/files/:name` | Save / overwrite a file (JSON body) |
| `DELETE` | `/api/files/:name` | Delete a file |

### Examples

```bash
# List files
curl http://localhost:3000/api/files

# Download a file
curl http://localhost:3000/api/files/vokabeln.vkd -o vokabeln.vkd

# Save a file
curl -X POST http://localhost:3000/api/files/vokabeln.vkd \
  -H "Content-Type: application/json" \
  -d @vokabeln.vkd

# With password
curl http://localhost:3000/api/files -H "x-password: meinPasswort"
```

---

## Nginx Proxy Manager Setup

If you use Nginx Proxy Manager on your home server to expose the app under a domain or subdomain, follow these steps:

1. Make sure the container is running and reachable on your server's local network (e.g. `http://192.168.1.100:3000`).
2. In Nginx Proxy Manager, create a new **Proxy Host**:
   - **Domain Names:** your subdomain, e.g. `vokabeln.home.yourdomain.com`
   - **Scheme:** `http`
   - **Forward Hostname / IP:** the IP of your server, or the Docker container name (`vokabelkarten`) if on the same Docker network
   - **Forward Port:** `3000`
   - **Block Common Exploits:** on
3. Optionally add an SSL certificate via Let's Encrypt for HTTPS access.

Once set up, open the app from any device on your network at `https://vokabeln.home.yourdomain.com`.

---

## Privacy

The app runs entirely on your own hardware. No data is sent to any third-party server. Your vocabulary files never leave your home network unless you share them yourself.