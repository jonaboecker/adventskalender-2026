# Blödianes Adventskalender 2026 🐾🎄

Ein liebevoll gestalteter, statischer Single-Page-Adventskalender mit Katzen-Thema (HTML5, CSS3, Vanilla JavaScript & JSON-Konfiguration), optimiert für das **iPhone 11** (`375px`–`414px`, Safe-Area-Support, Touch-Targets ≥ `44×44px`, kein iOS-Zoom bei Inputs) und kostenlos hostbar über **GitHub Pages**.

Es ist **kein Build-Schritt** nötig: Alle Inhalte, Bilder und Rätsel lassen sich jederzeit direkt in `doors.json` und im Ordner `images/` pflegen.

---

## Dateistruktur

- `index.html` – Einstiegspunkt, Meta-Tags (inkl. `noindex, nofollow` gegen Suchmaschinen)
- `style.css` – Responsive Design (Tannengrün, Cremeweiß, Gold, Bordeaux & Soft-Pink), Animationen (Schneefall, Wackel-Effekt, Memory-Flip)
- `app.js` – Zugriffsschutz, Datumslogik, `localStorage`-Persistenz, Routing und alle 6 Rätsel-Engines
- `doors.json` – Zentrale Konfiguration (`accessKey`, Tagesbegrüßungen, Zufallssprüche, alle 24 Türchen)
- `images/` – Eigene Rätsel- und Memory-Bilder (inkl. Beispiel-SVGs)
- `README.md` – Diese Anleitung

---

## 1. GitHub Pages aktivieren (Schritt-für-Schritt)

1. Stelle sicher, dass dein Repository auf GitHub liegt (auch ein öffentliches Repository im kostenlosen Tarif ist geeignet – dank `?key=...` und `noindex, nofollow` bleibt der Kalender privat).
2. Öffne auf GitHub dein Repository und wechsle oben in den Tab **Settings**.
3. Klicke in der linken Seitenleiste unter *Code and automation* auf **Pages**.
4. Wähle unter **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` und Ordner `/ (root)`
5. Klicke auf **Save**.
6. Nach 1–2 Minuten erscheint oben auf derselben Seite deine fertige URL, z. B.:
   `https://<dein-username>.github.io/adventskalender-2026/`
7. **Wichtig:** Hänge beim Teilen immer deinen geheimen Zugriffsschlüssel aus `doors.json` an die URL an:
   `https://<dein-username>.github.io/adventskalender-2026/?key=miauw2026`

> **Tipp:** Ändere den Standardwert `"miauw2026"` in `doors.json` unter `"accessKey"` vor dem Teilen auf dein eigenes geheimes Passwort.

---

## 2. URL-Parameter & Test-Modus

Alle Parameter lassen sich beliebig mit `&` kombinieren. Bei internen Seitenwechseln im Kalender bleiben `key` und `date` automatisch erhalten.

| Parameter | Beispiel | Beschreibung |
| :--- | :--- | :--- |
| `?key=...` | `?key=miauw2026` | **Pflichtparameter.** Stimmt er mit `accessKey` in `doors.json` überein, öffnet sich der Kalender. Fehlt er oder ist falsch, erscheint ausschließlich eine neutrale „Zugang verweigert“-Seite ohne jegliche Kalenderinhalte. |
| `?date=YYYY-MM-DD` | `?key=miauw2026&date=2026-12-10` | **Test-Modus.** Simuliert ein beliebiges Datum statt der Systemuhr. Vor dem `01.12.2026` gilt `currentDay = 0` (alle Türchen gesperrt); ab dem `24.12.2026` gilt `currentDay = 24`. |
| `?reset=1` | `?key=miauw2026&reset=1` | **Fortschritt zurücksetzen.** Löscht alle gelösten Türchen (`bloediane_advent_2026_solved`) und aktive Multiple-Choice-Timer (`bloediane_advent_2026_cooldowns`) aus dem `localStorage`. Der Parameter `reset=1` wird nach dem Zurücksetzen automatisch aus der URL entfernt. |

### Praktische Test-Links
- Vorab-Check am 6. Dezember (Nikolaus-Memory): `?key=miauw2026&date=2026-12-06`
- Alle 24 Türchen freigeschaltet testen: `?key=miauw2026&date=2026-12-24`
- Vorfreude-Check vor Dezember: `?key=miauw2026&date=2026-11-30`
- Kompletten Test-Fortschritt zurücksetzen: `?key=miauw2026&date=2026-12-24&reset=1`

---

## 3. Eigene Bilder hochladen (`images/`)

1. Lege deine Fotos (`.jpg`, `.jpeg`, `.png`, `.webp` oder `.svg`) im Ordner `images/` ab (z. B. `images/tag2.jpg` oder `images/katze1.jpg`).
2. Verwende möglichst aussagekräftige, klein geschriebene Dateinamen **ohne Leerzeichen und Umlaute** (z. B. `images/tag10_tasse.jpg`).
3. Trage den relativen Pfad in `doors.json` beim entsprechenden Türchen oder Memory-Pärchen ein:
   ```json
   "imagePath": "images/tag10_tasse.jpg"
   ```
4. Für iPhone-Fotos empfiehlt sich eine Breite von ca. `800–1200 px`, damit die Bilder mobil blitzschnell laden.

---

## 4. Schema-Referenz für `doors.json`

### Top-Level-Felder

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `accessKey` | `string` | Geheimer Schlüssel für `?key=...`. |
| `defaultGreeting` | `string` | Standard-Begrüßungstext, falls für das heutige Datum kein eigener Eintrag in `dailyGreetings` existiert. |
| `dailyGreetings` | `object` | Zuordnung von Datum (`"YYYY-MM-DD"`) zu individuellem Begrüßungstext. |
| `wrongAnswerMessages` | `string[]` | Liste frecher Katzensprüche bei falscher Antwort (wird zufällig gewählt, empfohlen ≥ 8 Sprüche). |
| `doors` | `object[]` | Array mit allen 24 Türchen (`day: 1` bis `day: 24`). |

> **Empfehlung zur Textlänge der Tagesbegrüßung:**
> Halte die Texte in `dailyGreetings` und `defaultGreeting` kompakt bei **maximal ca. 180–200 Zeichen (etwa 3–4 Zeilen auf dem iPhone 11)**. Längere Texte werden nach 4 Zeilen sauber abgeschnitten, damit das 24er-Türchen-Grid immer gut sichtbar bleibt.

---

### Gemeinsame Felder jedes Türchens (`doors[]`)

| Feld | Typ | Pflicht | Beschreibung |
| :--- | :--- | :--- | :--- |
| `day` | `number` | Ja | Türchen-Nummer (`1` bis `24`). |
| `type` | `string` | Ja | Einer der 6 Typen: `"text"`, `"image"`, `"multiple_choice"`, `"slider"`, `"challenge"`, `"memory"`. |
| `question` | `string` | Ja | Aufgabenstellung / Rätseltext (unterstützt `\n` für Zeilenumbrüche und Emojis). |
| `solutionText` | `string` | Ja | Text in der Päckchen-Auflösung nach erfolgreichem Lösen (z. B. Versteck-Hinweis oder 4–8-stelliger Zahlencode; unterstützt `\n`). |

---

### Copy-Paste-Vorlagen für alle 6 Rätseltypen

#### 1. `text` — Text- oder Insider-Antwort (inkl. Emoji- & Songtext-Rätsel)
Die Eingabe wird case-insensitive und ohne Leerzeichen am Anfang/Ende geprüft. Sobald einer der Einträge aus `acceptedAnswers` **als Teilstring** in der Antwort vorkommt, gilt das Türchen als gelöst.

```json
{
  "day": 1,
  "type": "text",
  "question": "Welches Heißgetränk darf morgens nie fehlen? ☕\n(Emoji- oder Insider-Tipp)",
  "acceptedAnswers": ["Kaffee", "Ein Kaffee", "Cappuccino"],
  "solutionText": "Dein Päckchen liegt oben im Vorratsschrank! 🎁"
}
```

#### 2. `image` — Bilderrätsel / Foto-Zoom
Zeigt das Bild aus `imagePath` über der Frage. Gleiche tolerante Antwortprüfung wie bei `text`.

```json
{
  "day": 2,
  "type": "image",
  "imagePath": "images/tag2-zoom.svg",
  "question": "Was erkennst du auf diesem Zoom-Foto? 🔍",
  "acceptedAnswers": ["Katze", "Katzennase", "Samtpfote"],
  "solutionText": "Volltreffer! Der Code fürs Zahlenschloss lautet: 2402 🔐"
}
```

#### 3. `multiple_choice` — Multiple Choice mit 1-Minuten-Straf-Timer
Beliebig viele Antwort-Buttons (empfohlen 2–6). Bei falscher Wahl wackeln die Optionen und bleiben **60 Sekunden** lang (auch nach Neuladen der Seite über `localStorage`) gesperrt. `correctIndex` beginnt bei `0` (also `0` = 1. Option, `1` = 2. Option usw.). Alternativ wird auch `"correctAnswer": "Text der Option"` unterstützt.

```json
{
  "day": 3,
  "type": "multiple_choice",
  "question": "Wie viele Stunden schläft eine Hauskatze im Schnitt am Tag?",
  "options": [
    "6 bis 8 Stunden",
    "12 bis 16 Stunden",
    "20 bis 22 Stunden",
    "Gar nicht!"
  ],
  "correctIndex": 1,
  "solutionText": "Richtig! Schau heute mal hinter das Sofa. 🐾🎁"
}
```

#### 4. `slider` — Schätz-Slider mit Katzenkopf
Zeigt einen Schieberegler mit Katzenkopf-Griff. Die Antwort gilt als richtig, wenn `|Schätzwert - targetValue| <= tolerance`. Optional kann `initialValue` für die Startposition angegeben werden.

```json
{
  "day": 4,
  "type": "slider",
  "question": "Wie hoch kann eine Katze ungefähr aus dem Stand springen?",
  "min": 50,
  "max": 300,
  "step": 10,
  "unit": "cm",
  "targetValue": 180,
  "tolerance": 30,
  "solutionText": "Super geschätzt! Dein Päckchen-Code heute: 4815"
}
```

#### 5. `challenge` — Real-Life-Challenge mit Codewort
Zeigt die reale Aufgabe an. Nach Erfüllung gibt die Spielerin das von dir übermittelte geheime Codewort ein (Prüfung case-insensitive & exakt ohne führende/nachgestellte Leerzeichen).

```json
{
  "day": 5,
  "type": "challenge",
  "question": "Schick mir ein Selfie mit deiner Lieblingstasse! 📸☕",
  "acceptedAnswers": ["SCHNURRHAAR"],
  "solutionText": "Challenge gemeistert! Päckchen Nr. 5 wartet im Flur."
}
```

#### 6. `memory` — Katzen-Memory mit zweistufiger Code-Enthüllung
Standardmäßig 6 Pärchen (`12 Karten` im 3×4-Grid), die Anzahl im `pairs`-Array passt das Grid aber flexibel an. Sobald alle Pärchen gefunden wurden, verschwinden alle Fotos und die beiden Karten jedes Pärchens zeigen in einer gemeinsamen Paargruppen-Farbe + Symbol `positionLabel` und `valueLabel`. Den zusammengesetzten Code prüft das Feld `acceptedAnswers` (case-insensitive, Leerzeichen werden ignoriert).

```json
{
  "day": 6,
  "type": "memory",
  "question": "Finde alle 6 Katzen-Pärchen und kombiniere danach den 6-stelligen Code!",
  "pairs": [
    { "imagePath": "images/mem1.svg", "positionLabel": "Stelle 1", "valueLabel": "7" },
    { "imagePath": "images/mem2.svg", "positionLabel": "Stelle 2", "valueLabel": "4" },
    { "imagePath": "images/mem3.svg", "positionLabel": "Stelle 3", "valueLabel": "1" },
    { "imagePath": "images/mem4.svg", "positionLabel": "Stelle 4", "valueLabel": "2" },
    { "imagePath": "images/mem5.svg", "positionLabel": "Stelle 5", "valueLabel": "9" },
    { "imagePath": "images/mem6.svg", "positionLabel": "Stelle 6", "valueLabel": "0" }
  ],
  "acceptedAnswers": ["741290"],
  "solutionText": "Nikolaus-Code geknackt! Schau in deinen Winterstiefel. 🎅🎁"
}
```

---

## 5. Lokal testen

Da Browser aus Sicherheitsgründen `fetch('doors.json')` beim direkten Öffnen über `file://` blockieren, starte zum lokalen Testen einfach einen beliebigen kleinen HTTP-Server im Projektordner (z. B. VS Code *Live Server*, `python -m http.server 8080`, `npx serve` oder einen lokalen PowerShell-Webserver) und öffne die URL im Browser mit `?key=miauw2026`.
