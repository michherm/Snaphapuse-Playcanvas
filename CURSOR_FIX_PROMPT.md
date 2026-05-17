# Cursor Fix Prompt — SnapHouse PlayCanvas Konfigurator: Langsamer Start

Kopiere alles ab hier komplett in Cursor:

---

## KONTEXT

Das Projekt ist ein PlayCanvas-Konfigurator für WikiHouse/SnapHouse (Skylark 250/200).
Die Dateien liegen im Ordner `PlayCanvas_Skripte_zum_Kopieren/` und werden in PlayCanvas hochgeladen.

Der Konfigurator lädt beim Start sehr langsam (~5–15 Sekunden bis das 3D-Haus erscheint).

---

## URSACHEN (Analyse)

### 🔴 Hauptursache: Sequentielle GLB-Ladekette in `_rebuild`

In `snaphouse_konfigurator.js` lädt `_rebuild` alle GLB-Dateien **nacheinander** in einer verschachtelten Callback-Kette:

```
_meas(floor) → callback: _meas(end) → callback: _meas(end,180) →
callback: _meas(corner1) → ... → _meas(corner4) → _meas(wall) →
_meas(wall für Etagen) → _meas(roof) → ... → fertig
```

Jede `_meas`-Anfrage **wartet auf die vorherige** bevor sie die nächste startet.
Bei 15–25 GLB-Dateien à 100–400ms Netzwerk = **3–10 Sekunden nur für Laden**.

### 🟡 Problem 2: Preloader startet 800ms zu spät

In `snaphouse_preloader.js`:
```js
setTimeout(function() { self._startPreload(); }, 800);
```
Der Cache wird erst nach 800ms befüllt. Wenn der erste Rebuild vorher startet, ist kein Cache da.

### 🟡 Problem 3: Jedes `_meas` wartet einen extra Frame

In `_meas`:
```js
self.app.assets.loadFromUrl(src.file.url, 'container', function(err, asset) {
    var p = asset.resource.instantiateRenderEntity();
    self.app.root.addChild(p);
    setTimeout(function() {           // ← unnötiger extra Frame-Delay
        // ... messen ...
        p.destroy();
        cb(asset, r);
    }, 0);
});
```
Jedes `setTimeout(fn, 0)` kostet einen Frame (~16ms). Bei 20 GLBs = +320ms.

---

## FIXES

### FIX 1 — Preloader früher starten (Datei: `snaphouse_preloader.js`)

**Suche:**
```js
    setTimeout(function() {
        self._startPreload();
    }, 800);
```

**Ersetze durch:**
```js
    setTimeout(function() {
        self._startPreload();
    }, 150);
```

---

### FIX 2 — Neue Funktion `_preWarm` zum parallelen Vorladen (Datei: `snaphouse_konfigurator.js`)

Füge diese neue Methode **direkt vor** `WHKonf.prototype._rebuild = function()` ein:

```js
// ── _preWarm — lädt alle GLBs der aktuellen Konfig parallel vor Rebuild ──────
// Ruft cb() wenn alle Assets im Cache sind (oder Timeout nach 6s).
WHKonf.prototype._preWarm = function(cb) {
    var self = this;

    // Alle benötigten GLBs für die aktuelle Konfiguration sammeln
    var plat = self._sys === '200'
        ? (typeof PLATFORMS_200 !== 'undefined' ? PLATFORMS_200[self._span] : null)
        : (typeof PLATFORMS_250 !== 'undefined' ? PLATFORMS_250[self._span] : null);
    var wallDat = (typeof WALL_DATA !== 'undefined' && WALL_DATA[self._sys])
        ? WALL_DATA[self._sys][self._wallHArr[0] || 'XL']
        : null;

    if (!plat || !wallDat) { cb(); return; }

    var needed = [];

    // Boden & Enden
    if (plat.floor) needed.push({ n: plat.floor, rx: -90, ry: 0 });
    if (plat.end)   needed.push({ n: plat.end,   rx: -90, ry: 0 });
    if (plat.end)   needed.push({ n: plat.end,   rx: -90, ry: 180 });
    if (plat.end1)  needed.push({ n: plat.end1,  rx: -90, ry: 0 });

    // Ecken (alle 4 Orientierungen)
    if (plat.corner) {
        needed.push({ n: plat.corner, rx: 90, ry: 90  });
        needed.push({ n: plat.corner, rx: 90, ry: 0   });
        needed.push({ n: plat.corner, rx: 90, ry: 270 });
        needed.push({ n: plat.corner, rx: 90, ry: 180 });
    }

    // Wände (alle Etagen-Wandhöhen)
    var etagen = Math.max(1, parseInt(self._etagen) || 1);
    var wallHArr = self._wallHArr || ['XL'];
    for (var fi = 0; fi < etagen; fi++) {
        var wH = wallHArr[fi] || 'XL';
        var wd = (typeof WALL_DATA !== 'undefined' && WALL_DATA[self._sys])
            ? WALL_DATA[self._sys][wH]
            : null;
        if (wd && wd.wall) {
            needed.push({ n: wd.wall,   rx: 90, ry: 0 });
            needed.push({ n: wd.wall,   rx: 90, ry: 180 });
        }
        if (wd && wd.corner) {
            needed.push({ n: wd.corner, rx: 90, ry: 0 });
        }
    }

    // Boden zwischen Etagen
    if (etagen > 1 && plat.floor1) {
        needed.push({ n: plat.floor1, rx: -90, ry: 0 });
    }

    // Dach
    var roofName = (self._roofType === 'flat10') ? plat.roofFlat : plat.roof;
    if (roofName) {
        needed.push({ n: roofName, rx: 270, ry: 270 });
        needed.push({ n: roofName, rx: -90, ry:   0 });
    }

    // SK200: Verge
    if (plat.verge)  needed.push({ n: plat.verge,  rx: 90, ry: 0 });
    if (plat.verge1) needed.push({ n: plat.verge1, rx: 90, ry: 0 });

    // Giebel-Sequenz (G42)
    var g42Seq = self._sys === '200'
        ? (typeof G42_SEQ_200 !== 'undefined' ? G42_SEQ_200[self._span] : null)
        : (typeof G42_SEQ_250 !== 'undefined' ? G42_SEQ_250[self._span] : null);
    if (g42Seq && self._roofType === 'saddle') {
        for (var gi = 0; gi < g42Seq.length; gi++) {
            needed.push({ n: g42Seq[gi].name, rx: g42Seq[gi].rx, ry: g42Seq[gi].ry });
        }
    }

    // Duplikate entfernen (gleicher Name + rx + ry)
    var seen = {};
    var unique = [];
    for (var ui = 0; ui < needed.length; ui++) {
        var uKey = needed[ui].n + '|' + needed[ui].rx + '|' + needed[ui].ry;
        if (!seen[uKey]) { seen[uKey] = true; unique.push(needed[ui]); }
    }

    if (unique.length === 0) { cb(); return; }

    // Bereits gecachte Assets überspringen
    var toLoad = unique.filter(function(item) {
        return !self._cache[item.n + '|' + item.rx + '|' + item.ry];
    });

    if (toLoad.length === 0) {
        console.log('[SHK._preWarm] Alle ' + unique.length + ' Assets bereits im Cache.');
        cb(); return;
    }

    console.log('[SHK._preWarm] Starte paralleles Vorladen: ' + toLoad.length + ' GLBs...');
    var t0 = Date.now();
    var done = 0;
    var total = toLoad.length;
    var finished = false;

    // Sicherheits-Timeout: nach 6s trotzdem mit Rebuild beginnen
    var safetyTimer = setTimeout(function() {
        if (!finished) {
            finished = true;
            console.warn('[SHK._preWarm] Timeout nach 6s — ' + done + '/' + total + ' gecacht. Rebuild trotzdem gestartet.');
            cb();
        }
    }, 6000);

    // ALLE parallel laden
    toLoad.forEach(function(item) {
        self._meas(item.n, item.rx, item.ry, function() {
            done++;
            if (!finished && done >= total) {
                finished = true;
                clearTimeout(safetyTimer);
                console.log('[SHK._preWarm] Fertig: ' + total + ' GLBs in ' + (Date.now() - t0) + 'ms gecacht.');
                cb();
            }
        });
    });
};
```

---

### FIX 3 — `_rebuild` läuft erst nach `_preWarm` (Datei: `snaphouse_konfigurator.js`)

**Suche** die Funktion `_rebuild` und ihre ersten Zeilen:
```js
WHKonf.prototype._rebuild = function() {
    var self=this;
    if(self._building){return;}
    self._building=true;
    // Phase-1: Event feuern
    if(window.SH_emit) window.SH_emit('rebuild:start');
```

**Ersetze durch:**
```js
WHKonf.prototype._rebuild = function() {
    var self=this;
    if(self._building){return;}
    self._building=true;
    // Phase-1: Event feuern
    if(window.SH_emit) window.SH_emit('rebuild:start');

    // GLBs parallel vorladen, dann erst bauen
    self._preWarm(function() {
        self._rebuildInner();
    });
};

WHKonf.prototype._rebuildInner = function() {
    var self=this;
```

**WICHTIG:** Jetzt muss der Rest der ursprünglichen `_rebuild`-Funktion in `_rebuildInner` verschoben werden.
Das heißt: Alles was nach den ersetzten Zeilen in `_rebuild` kam (ab `self._entities.forEach(...)`) gehört jetzt in `_rebuildInner`.

Der Anfang von `_rebuildInner` sieht dann so aus:
```js
WHKonf.prototype._rebuildInner = function() {
    var self=this;
    self._entities.forEach(function(e){if(e&&e.destroy)e.destroy();});
    self._entities=[]; self._outlines=[];
    _wallColorIdx=0;
    // ... rest der alten _rebuild-Logik ...
```

**Das Ende der `_rebuildInner`-Funktion:** bleibt unverändert — nur der Funktionsname ändert sich von `_rebuild` zu `_rebuildInner` für alles nach dem neuen Dispatch-Wrapper.

---

## ZUSAMMENFASSUNG DER ÄNDERUNGEN

| Datei | Änderung |
|-------|----------|
| `snaphouse_preloader.js` | `800` → `150` ms Startdelay |
| `snaphouse_konfigurator.js` | Neue Methode `_preWarm` einfügen (vor `_rebuild`) |
| `snaphouse_konfigurator.js` | `_rebuild` dispatcht auf `_preWarm` → `_rebuildInner` |

---

## ERWARTETES ERGEBNIS

| Vorher | Nachher |
|--------|---------|
| 15–25 GLBs sequentiell laden: 5–15s | Alle parallel geladen: 0.5–2s |
| Preloader zu spät (800ms) | Preloader früher (150ms) |
| Erster Rebuild: kein Cache | Erster Rebuild: paralleles Warmup |
| Zweiter Rebuild: schnell (Cache) | Zweiter Rebuild: sofort (Cache) |

---

## NACH DEM SPEICHERN

1. Beide geänderten Dateien in PlayCanvas hochladen (Editor → Assets → Datei ersetzen)
2. Launch starten
3. In der Browser-Konsole prüfen:
   - `[SHK._preWarm] Starte paralleles Vorladen: XX GLBs...`
   - `[SHK._preWarm] Fertig: XX GLBs in XXXms gecacht.`
   - Das Haus sollte deutlich schneller erscheinen als vorher

---

## NICHT ÄNDERN

- `snaphouse_events.js` — korrekt
- `snaphouse_houseState.js` — korrekt
- `snaphouse_previewjs.js` — korrekt
- Alle anderen Dateien in `PlayCanvas_Skripte_zum_Kopieren/`
