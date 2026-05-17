# SnapHouse `alt/` — Performance, Ladeverhalten, Wartung (2026-04)

Dieses Dokument ergänzt die technische Umsetzung der Optimierungen im stabilen **alt**-Stack (Basis **alt V0**). Der Ordner **neu** ist kein Bezug für diese Änderungen.

---

## Geänderte Dateien

| Datei | Inhalt |
|--------|--------|
| `config.js` | `BOOT` (Lade-Overlay, Feld-Logo, Erstwahl, IP-Geo aus), `CAMERA.zoomDollySign`, Anbindung `zoomSensitivity` → Konfigurator-Zoomgeschwindigkeit |
| `snaphouse_welcome.js` | Boot-Overlay mit Fortschritt, optional Feld-Logo nach Boot, Vorlagen mit `openings[]`, Anwendung nach `rebuild:done`, schnellere Locale ohne IP-API standardmäßig |
| `snaphouse_konfigurator.js` | Konfigurierbares Mausrad-/Pinch-Zoom (`zoomDollySign`, `zoomSensitivity`) |
| `snaphouse_konfigurator_ui.js` | Sperre „Haus bauen“ bis Musterhaus/Eigenes Haus (`_SH_requireWelcomeChoice`), i18n Hinweise Alt+Klick / Welcome |
| `snaphouse_openings_ui.js` | **Alt+Klick** löscht eine Öffnung ohne Radierer |
| `snaphouse_preloader.js` | Systemwechsel-Check nur noch ~alle 0,5 s statt jedes Frame |
| `snaphouse_materials.js` | Weniger `setTimeout`-Kaskaden beim Init; seltener Material-Guard im `update` |
| `PLAYCANVAS_SCRIPT_REIHENFOLGE.txt` | Hinweis zu `SHO3_DEBUG_SKYLIGHT.js` (nicht produktiv einbinden) |
| `SHO3_DEBUG_SKYLIGHT.js` | Kommentar: nicht für Produktions-Root |

---

## Entfernte / deaktivierte Logik

- **Keine Dateien gelöscht** (Stabilität).
- **Aggressives GLB-Eager-Preload** bleibt standardmäßig **aus** (`window.SHP_ENABLE_EAGER_PRELOAD` nur bei Bedarf).
- **SHO3_DEBUG_SKYLIGHT**: Weiterhin **kein Autostart** (`SHO3_DEBUG_AUTOSTART`); empfohlen: Script in PlayCanvas **nicht** an die Root-Entity hängen.

---

## Assets / Preload (Start)

- **Im Projekt-Editor**: „Preload“ nur für wirklich sofort nötige Assets (Szene, Kamera, Basis-UI). Große **GLB**-Sammlungen nicht global preloaden — der Konfigurator lädt Module **beim Hausbau** über `_meas` (weiterhin on-demand).
- **Im Repo** liegen hier **keine** `.glb`-Dateien; Optimierung (Draco, Texturgrößen, doppelte Materialien zusammenführen) erfolgt in PlayCanvas/Blender/gltf-transform **ohne** Transform von Ursprung/Maßstab — siehe Checkliste unten.

---

## Performance-Maßnahmen (Runtime)

- Preloader: **kein** Frame-Polling für Systemwechsel.
- Material-System: **eine** initiale Nachlauf-Verzögerung statt 150/700/1800 ms; seltener Mismatch-Scan in `update`.
- Event-getriebene Vorlagen-Öffnungen an `rebuild:done` statt Dauerloops.

---

## Bedienung / UX

- **Maus-Zoom**: Standard „erwartbar“ über `CAMERA.zoomDollySign: 1` — bei Bedarf auf `-1` stellen.
- **Einzelnes Fenster/Tür löschen**: Radierer wie bisher oder **Alt+Klick** auf die Öffnung.
- **„Alle löschen“**: unverändert im Öffnungen-Panel.
- **Vorlagen**: zusätzliche **`openings`**-Arrays (Fenster/Türen); Platzierung respektiert Regeln — einzelne Positionen können bei Randfällen ausbleiben (Konsole: `Vorlagen-Öffnungen: x/y`).

---

## GLB / Textur-Checkliste (manuell im Editor)

1. Pro GLB: Polygonbudget, versteckte Duplikate, unnötige UV-Kanäle.
2. Texturen: max. sinnvolle Auflösung (z. B. 2K für Nahaufnahmen, 1K für Kleinteile); gleiche PBR-Parameter **ein** Material teilen lassen.
3. Export: gleiche Einheiten wie bisher (m), keine zusätzliche Skalierung am Root.

---

## Noch offen / optional

- PlayCanvas **Preload-Liste** im Projekt manuell straffen (abhängig von eurer Asset-Struktur).
- Feintuning der **Vorlagen-Öffnungen** (Slots) pro Grundriss, wenn Regeln am Rand greifen.
- Optional: `BOOT.showLoadingOverlay: false`, wenn ihr einen reinen PlayCanvas-Loading-Screen nutzt.
- Optional: `BOOT.enableIpGeoLookup: true`, wenn automatische Währung per IP wieder gewünscht ist (langsamerer Start).

---

## Konfigurationsschlüssel (`config.js`)

- `BOOT.showLoadingOverlay`
- `BOOT.showFieldLogoAfterLoad`
- `BOOT.requireWelcomeBeforeFirstBuild`
- `BOOT.enableIpGeoLookup`
- `CAMERA.zoomDollySign`
- `CAMERA.zoomSensitivity` (wird in den Konfigurator übernommen)
