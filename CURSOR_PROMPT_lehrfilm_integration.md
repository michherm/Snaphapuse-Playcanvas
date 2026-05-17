# Cursor-Prompt: Lehrfilm v3 + AIDE-Help in SnapHouse-Konfigurator einbinden

---

## Kontext

Das SnapHouse-Projekt läuft auf **PlayCanvas**. Es gibt zwei neue/aktualisierte Skripte,
die in den bestehenden Konfigurator eingearbeitet werden müssen:

### Script 1 — Lehrfilm + AIDE v3
**Datei:** `alt/snaphouse_lehrfilm.js`
Ersetzt das alte `snaphouse_lehrfilm.js` im PlayCanvas-Projekt.

Exportiert folgende globale Funktionen (alle via `window.*`):
- `SH_showModeSelector(onEin, onDirekt)` — Moduswahl-Overlay (Einführung / Direkt)
- `SH_showLehrfilm(onDone)` — 9-Slide-Einführungsfilm (4 Sprachen: de/en/fr/es)
- `SH_showAide(onClose)` — AIDE-Assistent Vollansicht
- `SH_initAide()` — bindet AIDE-Chat an bestehende DOM-Elemente
- `window._aideSearch(query)` — Keyword-Suche in der WikiHouse-Wissensdatenbank

Sprachsteuerung über `window.SHO_LANG = { code: 'de' }` (de/en/fr/es).

### Script 2 — Konfigurator-UI v2
**Datei:** `SnapHouse/snaphouse_v2_ui.js`
Ist bereits das aktive UI-Skript. Wurde aktualisiert:

- `_panelHelp()` — neues Help-Panel mit statischen Regeln + AIDE-Chat
- `_bindHlp(pi)` — verdrahtet AIDE-Chat im Help-Panel (nutzt `window._aideSearch`)
- `_bindPanel('hlp')` — war defekt (fehlender case), jetzt repariert

---

## Aufgabe für Cursor

### 1. Ladereihenfolge sicherstellen

`snaphouse_lehrfilm.js` muss **vor** `snaphouse_v2_ui.js` und **vor** `snaphouse_welcome.js`
geladen werden, damit `window._aideSearch` beim Aufbau des UI-Help-Panels bereits verfügbar ist.

Prüfe in der PlayCanvas-Projektkonfiguration (`__settings__.js` oder dem Script-Load-Order-Panel),
dass die Reihenfolge ist:
```
1. snaphouse_v2_core.js
2. snaphouse_lehrfilm.js      ← NEU / aktualisiert
3. snaphouse_v2_ui.js         ← aktualisiert
4. snaphouse_welcome.js
5. (alle anderen)
```

### 2. Altes snaphouse_lehrfilm.js ersetzen

Ersetze den Inhalt von `snaphouse_lehrfilm.js` im Projekt vollständig durch den Inhalt
aus `alt/snaphouse_lehrfilm.js`. Die neue Version ist abwärtskompatibel — alle bisherigen
Aufrufe in `snaphouse_welcome.js` funktionieren unverändert.

**Wichtig:** Die neue Version enthält am Ende eine automatische `SH_initAide`-Initialisierung:
```javascript
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.SH_initAide);
} else {
  setTimeout(window.SH_initAide, 500);
}
```
Diese Zeilen **nicht entfernen** — sie aktivieren den AIDE-Chat in bestehenden DOM-Elementen.

### 3. Sprachsynchronisation einbauen

`snaphouse_v2_ui.js` liest die Sprache aus `window.SHO_LANG.code`.
`snaphouse_lehrfilm.js` verwendet dieselbe Variable intern.

Stelle sicher, dass `window.SHO_LANG` initialisiert wird, **bevor** beide Skripte laufen.
Wenn im Projekt bereits eine Sprachvariable existiert (z.B. `SH2.i18n` oder `SHO_LANG`),
synchronisiere sie so:

```javascript
// Einmalig beim Start (z.B. in snaphouse_welcome.js oben, vor allem anderen)
if (!window.SHO_LANG) {
    var _storedLang = localStorage.getItem('sh_lang') || 'de';
    window.SHO_LANG = { code: _storedLang };
}
```

Wenn der User die Sprache im UI wechselt (falls ein Sprachumschalter vorhanden),
muss `window.SHO_LANG.code` aktualisiert werden.

### 4. Help-Button im Dock verdrahten

In `snaphouse_v2_ui.js` gibt es ein Dock mit Icons unten. Das Help-Icon (🛈 / ❓)
ruft `_openPanel('hlp')` auf. Prüfe, dass in `_buildDock()` der Help-Button korrekt
`_openPanel('hlp')` auslöst, **nicht** `_openPanel('help')` oder einen anderen Key.

Der Key muss exakt `'hlp'` sein, damit `_bindPanel` den richtigen Case trifft:
```javascript
// In _buildPanel / _bindPanel:
if (sec === 'hlp') _bindHlp(pi);
```

### 5. AIDE im Help-Panel — Fallback prüfen

`_bindHlp(pi)` in `snaphouse_v2_ui.js` nutzt `window._aideSearch` wenn vorhanden,
sonst einen internen 5-Einträge-Fallback. Sobald `snaphouse_lehrfilm.js` korrekt geladen
ist, steht die volle 20-Einträge-Wissensdatenbank zur Verfügung.

Prüfe nach der Integration mit einem `console.log`:
```javascript
console.log('_aideSearch available:', typeof window._aideSearch === 'function');
```
Muss `true` ausgeben.

### 6. sessionStorage-Flag für Lehrfilm

`snaphouse_welcome.js` überspringt den Lehrfilm wenn bereits gesehen:
```javascript
if (sessionStorage.getItem('sh_lehrfilm_done')) { ... }
```

Das neue `SH_showLehrfilm` setzt dieses Flag am Ende automatisch:
```javascript
sessionStorage.setItem('sh_lehrfilm_done', '1');
```
Keine Änderung nötig — nur sicherstellen, dass das Flag **nicht** im `localStorage`
(nur `sessionStorage`) gespeichert wird, damit der Film beim nächsten Browser-Start
wieder erscheint.

---

## Erwartetes Verhalten nach der Integration

1. **Erster Besuch:** Moduswahl erscheint → Nutzer wählt „Einführung" → 9-Slide-Film
   läuft (mit ↺ Neustart, ✕ Schließen, ←/→ Navigation, Keyboard-Shortcuts)
   → AIDE-Assistent öffnet sich → Konfigurator startet

2. **Wiederholter Besuch:** Moduswahl wird übersprungen, Konfigurator startet direkt

3. **Help-Button (🛈) im Konfigurator-Dock:** Öffnet das Help-Panel mit WikiHouse-Regeln
   + AIDE-Chat (Chips + Freitexteingabe) — AIDE nutzt die volle Wissensdatenbank
   aus `snaphouse_lehrfilm.js`

4. **Sprache:** Alle Overlays (Moduswahl, Lehrfilm, AIDE, Help-Panel) reagieren auf
   `window.SHO_LANG.code` — Standard `'de'`, unterstützt de/en/fr/es

---

## Dateipfade (relativ zum PlayCanvas-Projektordner)

| Datei | Status |
|-------|--------|
| `alt/snaphouse_lehrfilm.js` | ✅ NEU — Quelle für die Integration |
| `SnapHouse/snaphouse_v2_ui.js` | ✅ AKTUALISIERT — bereits korrekt |
| `SnapHouse/snaphouse_welcome.js` | ⚠️ Nur minimale Änderungen nötig (SHO_LANG-Init) |
| `SnapHouse/snaphouse_lehrfilm.js` | ❌ ALT — durch `alt/snaphouse_lehrfilm.js` ersetzen |
