# VocabTrainer

A minimalist, pen-first flashcard app for learning German ↔ French vocabulary. No keyboard required — everything is handwritten with a stylus or finger. Cards are saved in a local `.vkd` file that you manage yourself.

---

## Features

- **Handwritten input** — draw words directly on the canvas with a stylus, pen, or finger
- **File-based storage** — all cards live in a single `.vkd` file (JSON) that you download and re-open
- **Flip cards** — tap a card to reveal the other side
- **Known / Unknown tracking** — mark cards as correct or incorrect during a session; status is saved to the file
- **Flexible learning modes** — study only unknown cards, or go through all of them
- **Dark theme** — high-contrast dark UI, optimized for stylus use on tablets and touchscreens

---

## How to Use

### 1. Open or create a file

When you launch the app, you are greeted by the main menu.

- **Open an existing file** — tap the file zone and select a `.vkd` file from your device. Your cards and their known/unknown status will load instantly.
- **Create a new file** — tap *+ Neue Datei erstellen*. A new empty file called `vokabeln.vkd` is created in memory. You will be taken directly to the edit screen to start adding cards.

---

### 2. Add cards (Edit screen)

Tap **Bearbeiten** from the main menu to open the edit screen.

1. Draw the **German word** on the top canvas using your stylus or finger.
2. Draw the **French word** on the bottom canvas.
3. Tap **Hinzufügen +** to save the card to the current file.
4. Repeat for as many cards as you like.

Existing cards are shown at the top of the screen as thumbnails with a badge indicating their current status (✓ known / ? open). You can delete any card by tapping the ✕ button on the right.

When you are done, tap **Speichern & herunterladen ↓**. The file is downloaded to your device and you are returned to the main menu, where the file remains selected.

> **Tip:** Always download the file after editing so your changes are not lost. The app has no server — everything is local.

---

### 3. Learn

Tap **Lernen** from the main menu to open the learning setup.

**Choose a mode:**

| Mode | Description |
|---|---|
| Nur Unbekannte | Only shows cards not yet marked as known |
| Alle Karten | Shows every card in the file |

The large number in the center shows how many cards will be shown. Tap **Starten →** to begin.

**During a session:**

1. A card is shown face-up (German side).
2. Tap the card to flip it and reveal the French side.
3. Two buttons appear:
   - **✓ Richtig** — you knew it. The card is marked as *known* in the file.
   - **✗ Falsch** — you did not know it. The card is marked as *unknown*.
4. The next card is shown automatically.

The progress bar and score counter (✓ / ✗) at the top update as you go.

---

### 4. Results screen

After going through all cards in the session, you see a summary:

- Number of correct and incorrect answers
- Overall percentage for the round

From here you can:
- **Nochmal lernen** — go back to the learning setup to start a new session
- **Speichern & Menü ↓** — download the updated file (with the latest known/unknown statuses) and return to the main menu

---

## File Format

Cards are stored in a `.vkd` file, which is plain JSON. You can rename it to `.json` to inspect it in any text editor.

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
| `id` | number | Unix timestamp used as unique ID |
| `de` | string | Base64-encoded PNG of the German handwriting |
| `fr` | string | Base64-encoded PNG of the French handwriting |
| `known` | boolean | Whether the card was last answered correctly |

> Because images are stored as base64, file sizes can grow quickly. A file with 50 cards is typically 1–3 MB.

---

## Recommended Setup

The app is designed for **Windows tablets** or any touch device with stylus support:

- **Microsoft Surface** (Surface Pro, Surface Go) with Surface Pen
- Any Windows tablet with an active stylus
- iPad with Apple Pencil (via browser)
- Android tablet with S Pen or compatible stylus

**Browser:** Any modern browser (Chrome, Edge, Firefox, Safari). No installation needed — the app runs entirely in the browser.

---

## Limitations

- No server or cloud sync — files must be manually downloaded and re-opened each session
- No typed input — input is handwriting only by design
- Images are not compressed — large card sets will produce large files
- No undo for individual pen strokes — use the ✕ button to clear a whole canvas

---

## Privacy

The app runs entirely client-side. No data is sent to any server. Your cards never leave your device unless you share the file yourself.