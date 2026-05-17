// ============================================================================
// SnapHouse — OPENINGS UI v3.1  (kein HoverOverlay, kalibrierte Offsets)
// PlayCanvas Script Name: "snapHouseOpeningsUi"
// Preload: ON  |  Camera Entity
console.log('[SHO3.ui] VERSION 3.5 geladen — Ghost nutzt etagenspezifische Wandhöhe (wallHArr[floor])');

//
// Workflow:
//   1. Werkzeug-Palette (rechts) → Fenster/Tür-Symbol wählen → Stempel aktiv
//   2. Wand hover → Ampel grün/orange/rot (Regelprüfung live)
//   3. Klick → sofort einbauen, kein Popup
//   4. Auf vorhandene Öffnung klicken → sofort löschen
//   5. ESC / Rechtsklick / [✕] → Stempel weg
// ============================================================================
var SHOpeningsUi = pc.createScript('snapHouseOpeningsUi');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;
SHO3.uiVersion = '3.0';
SHO3.ui        = SHO3.ui        || {};
SHO3.uiState   = SHO3.uiState   || {};
SHO3.uiState.stampCat    = null;
SHO3.uiState.hovered     = null;
SHO3.uiState.hoveredCells= [];
SHO3.uiState._highlightedOp = null;
SHO3.uiState._hoverOverlays = []; // Overlay-Panels für sichtbare Hover-Anzeige
SHO3.uiState.canvas   = null;
SHO3.uiState._app     = null;
SHO3.uiState.lastFace = null;  // letzte angeklickte/gehovered Face für Panel
SHO3.uiState._canvasListenersBound = false;
SHO3.uiState._boundCanvasEl = null;
SHO3.uiState._keydownBound = false;
SHO3.uiState.lastStampCat = SHO3.uiState.lastStampCat || 'win-1';
SHO3.uiState._ctxMenuEl = null;
SHO3.uiState._ctxMenuHit = null;
SHO3.uiState._ctxMenuOpening = null;

function _modeCursorSvgData(colorHex, isDelete) {
    var mark = isDelete
        ? '<line x1="5" y1="5" x2="19" y2="19" stroke="#fff" stroke-width="2"/><line x1="19" y1="5" x2="5" y2="19" stroke="#fff" stroke-width="2"/>'
        : '<line x1="12" y1="5" x2="12" y2="19" stroke="#fff" stroke-width="2"/><line x1="5" y1="12" x2="19" y2="12" stroke="#fff" stroke-width="2"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">' +
        '<circle cx="12" cy="12" r="10" fill="' + colorHex + '" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>' +
        mark + '</svg>';
    return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '") 12 12, crosshair';
}

function _applyModeCursor(canvas) {
    var c = canvas || SHO3.uiState.canvas;
    if (!c) return;
    var cat = SHO3.uiState.stampCat;
    if (cat === 'eraser') c.style.cursor = _modeCursorSvgData('#B1322A', true);
    else if (cat) c.style.cursor = _modeCursorSvgData('#2C8A44', false);
    else c.style.cursor = 'pointer';
}

// ── GPU-Picking via pc.Picker ─────────────────────────────────────────────────
// Ersetzt AABB-Raycast: rendert Szene kurz mit Unique-Colors → liest Pixel unter Maus
// → immer korrekt, egal bei welchem Kamerawinkel
var _gpuPicker   = null;   // pc.Picker Instanz
var _gpuPickW    = 0;      // letzte bekannte Picker-Breite
var _gpuPickH    = 0;
var _gpuLastMx   = -9999;  // letzte Mausposition für Throttle
var _gpuLastMy   = -9999;
var _gpuLastHit  = null;   // letzter Treffer (Cache)
var GPU_PICK_MINDIST = 4;  // Pixel-Bewegung die ein neues Pick auslöst

/** CSS-Koordinaten relativ zur Canvas → PlayCanvas-Gerätepixel (wie graphicsDevice.width/height). */
function _canvasCssToPickPixels(mxCss, myCss, app) {
    if (!app || !app.graphicsDevice || !app.graphicsDevice.canvas) {
        var dpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
        return { x: mxCss * dpr, y: myCss * dpr };
    }
    var gd = app.graphicsDevice;
    var c = gd.canvas;
    var rect = c.getBoundingClientRect();
    var rw = Math.max(rect.width, 1e-6);
    var rh = Math.max(rect.height, 1e-6);
    var pw = gd.width || 1;
    var ph = gd.height || 1;
    // Backbuffer ≈ CSS: wie bisher (screenToWorld erwartet hier oft 1:1 zur Client-Fläche).
    if (Math.abs(pw / rw - 1) < 0.02 && Math.abs(ph / rh - 1) < 0.02) {
        return { x: mxCss, y: myCss };
    }
    return { x: (mxCss / rw) * pw, y: (myCss / rh) * ph };
}

function _initGpuPicker(app) {
    if (_gpuPicker || !app || typeof pc.Picker === 'undefined') return;
    try {
        _gpuPicker = new pc.Picker(app,
            app.graphicsDevice.width  || 800,
            app.graphicsDevice.height || 600);
        console.log('[SHO3] pc.Picker OK');
    } catch(e) {
        _gpuPicker = null;
        console.warn('[SHO3] pc.Picker nicht verfügbar:', e);
    }
}

// Alle SHG-Cell-Entities mit _shgKey taggen → schnelles Rücklesen im Picker
function _tagCellEntities() {
    var cells = window.SHG && window.SHG.cells;
    if (!cells) return;
    Object.keys(cells).forEach(function(key) {
        var c = cells[key];
        if (!c || !c.entity) return;
        c.entity._shgKey = key;
        // Auch direkte Kinder taggen (für Entities mit Kind-Render-Komponenten)
        if (c.entity.children) {
            c.entity.children.forEach(function(ch) { if (ch) ch._shgKey = key; });
        }
    });
}

// Cache invalidieren (nach Klick / Szenen-Änderung aufrufen)
function _pickSmartReset() {
    _gpuLastMx = -9999; _gpuLastMy = -9999; _gpuLastHit = null;
    _tagCellEntities(); // _shgKey nach Szenen-Änderung neu setzen
}
SHO3.ui._pickSmartReset = _pickSmartReset;
window._tagCellEntities = _tagCellEntities;

/** Grid-Etagen-Index für SHG.cells (Dach: etagen−1, vgl. SHO3.apply.gridFloorForOpening). */
function _openingGridFloor(op) {
    if (!op) return 0;
    var f = String(op.face || '');
    if ((f === 'roof-front' || f === 'roof-back' || f === 'roof') &&
        window.SHO3 && SHO3.apply && typeof SHO3.apply.gridFloorForOpening === 'function') {
        return SHO3.apply.gridFloorForOpening(op);
    }
    return parseInt(op.floor, 10) || 0;
}

/** Gecachten GPU-Treffer verwerfen, wenn Entity/Grid nach Rebuild nicht mehr gültig ist (Desktop-Bug: „Klick tut nichts“). */
function _pickHitStillValid(hit) {
    if (!hit || !hit.entity) return false;
    try {
        if (hit.entity.enabled === false) return false;
    } catch (e) { return false; }
    if (hit._opening) {
        try {
            var opE = hit._opening._entity;
            return !!(opE && hit.entity === opE && opE.enabled !== false);
        } catch (e2) { return false; }
    }
    if (hit.isCorner) {
        var reg = window.SHO && SHO.wallReg;
        if (!reg) return false;
        for (var i = 0; i < reg.length; i++) {
            if (reg[i] && reg[i].entity === hit.entity) return true;
        }
        return false;
    }
    var cells = window.SHG && window.SHG.cells;
    if (!cells) return false;
    var ek = hit.entity._shgKey;
    if (ek && cells[ek] && cells[ek].entity === hit.entity) return true;
    var sh = hit.entity._shg;
    if (sh && sh.face != null && sh.slot != null && sh.floor != null) {
        var ck = sh.face + '_' + sh.floor + '_' + sh.slot;
        return !!(cells[ck] && cells[ck].entity === hit.entity);
    }
    return false;
}

// Hauptfunktion: gibt SHG-Cell-Treffer unter Maus zurück (GPU → AABB-Fallback)
function _pickSmart(mx, my, includeDisabled) {
    // Throttle: bei gleicher Position letzten Treffer wiederverwenden — aber niemals „null“ cachen,
    // sonst wiederholte Taps (Touch) am gleichen Punkt führen nie zu einem neuen Pick.
    var dx = mx - _gpuLastMx, dy = my - _gpuLastMy;
    if (_gpuLastHit != null && dx * dx + dy * dy < GPU_PICK_MINDIST * GPU_PICK_MINDIST) {
        if (_pickHitStillValid(_gpuLastHit)) return _gpuLastHit;
    }
    _gpuLastMx = mx; _gpuLastMy = my;

    var hit = _pickGPU(mx, my) || _pick(mx, my, includeDisabled);
    _gpuLastHit = hit;
    return hit;
}

function _pickGPU(mx, my) {
    var app = SHO3.uiState._app;
    if (!app) return null;
    _initGpuPicker(app);
    if (!_gpuPicker) return null;

    var camComp = (window.SHO && SHO.cam && SHO.cam.camera) ? SHO.cam.camera : null;
    if (!camComp) {
        var cams = app.root.findComponents('camera');
        if (!cams || !cams.length) return null;
        camComp = cams[0];
    }

    try {
        // Cell-Entities taggen (nur wenn noch nicht getan / neu gebaut)
        _tagCellEntities();

        // Picker-Buffer an aktuelle Canvas-Größe anpassen
        var pw = app.graphicsDevice.width  || 1;
        var ph = app.graphicsDevice.height || 1;
        if (pw !== _gpuPickW || ph !== _gpuPickH) {
            _gpuPicker.resize(pw, ph);
            _gpuPickW = pw; _gpuPickH = ph;
        }

        // Szene in Picker-Buffer rendern (Off-Screen, kein visuelles Flickern)
        _gpuPicker.prepare(camComp, app.scene);

        var dev = _canvasCssToPickPixels(mx, my, app);
        var px = Math.max(0, Math.min(pw - 1, Math.round(dev.x)));
        var py = Math.max(0, Math.min(ph - 1, Math.round(dev.y)));

        // 1×1 Pixel lesen
        var sel = _gpuPicker.getSelection(px, py, 1, 1);
        if (!sel || !sel.length) return null;

        // MeshInstance → Entity → SHG-Cell (bis zu 6 Ebenen hochgehen)
        var node = sel[0].node;
        var depth = 0;
        while (node && depth++ < 6) {
            if (node._shgKey) {
                var cells = window.SHG && window.SHG.cells;
                var c = cells && cells[node._shgKey];
                if (c) {
                    return { entity:c.entity, posKey:c.posKey,
                             px:c.px, py:c.py, pz:c.pz, ry:c.ry, isCorner:false };
                }
            }
            node = node.parent;
        }
        return null;
    } catch(e) {
        return null; // Fallback auf AABB in _pickSmart
    }
}

// ── Materialien ───────────────────────────────────────────────────────────────
var _mats = {};
function _getMat(name, r, g, b) {
    if (_mats[name]) return _mats[name];
    var m = new pc.StandardMaterial();
    m.diffuse  = new pc.Color(r, g, b);
    m.emissive = new pc.Color(r*0.55, g*0.55, b*0.55); // Stärker leuchtend für Sichtbarkeit
    m.shininess = 18; m.update();
    _mats[name] = m; return m;
}

// ── Hilfsfunktionen ───────────────────────────────────────────────────────────

function _applyMat(w, mat) {
    if (!w || !w.entity || !mat) return;
    // Material auf alle Mesh-Instanzen der Entity anwenden
    try { w.entity.findComponents('render').forEach(function(r){
        r.meshInstances.forEach(function(mi){
            // Original-Material für Restore merken (einmalig)
            if (!mi._shgOrigMat) mi._shgOrigMat = mi.material;
            mi.material = mat;
        });
    }); } catch(ex) {}
}

// Material ohne Overlay (für Stamp-Modus — Element-Vorschau wird separat erstellt)
function _applyMatOnly(w, mat) {
    if (!w || !w.entity || !mat) return;
    try { w.entity.findComponents('render').forEach(function(r){
        r.meshInstances.forEach(function(mi){
            if (!mi._shgOrigMat) mi._shgOrigMat = mi.material;
            mi.material = mat;
        });
    }); } catch(ex) {}
}

// Erzeugt ein korrekt dimensioniertes Element-Vorschau-Objekt (Fenster / Tür / Dachfenster)
// cells = Array von SHG-Cell-Objekten, catKey = Stempel-Schlüssel, mat = PlayCanvas Material
function _createElementPreview(cells, catKey, mat) {
    var app = SHO3.uiState._app;
    if (!app || !cells || !cells.length) return null;
    var info = _getStampInfo(catKey);
    var first = cells[0];
    if (!first || !first.entity) return null;
    var shg = first.entity._shg;
    if (!shg) return null;
    var isRoof = (shg.face === 'roof-front' || shg.face === 'roof-back' || shg.face === 'roof');

    try {
        var ov = new pc.Entity('_shElemPreview');
        ov._isHoverOverlay = true;
        ov.addComponent('render', { type: 'box' });

        if (isRoof) {
            // Dachfenster: flaches Rechteck über der Dachfläche
            // info.w = Breite quer, info.h = Tiefe entlang Dachneigung
            ov.setLocalScale(info.w, 0.08, info.h);
            ov.setPosition(first.px, first.py + 0.06, first.pz);
        } else {
            // Wand: Fenster / Tür — Mittelpunkt aller belegten Slots berechnen
            var cx = 0, cz = 0;
            for (var i = 0; i < cells.length; i++) { cx += cells[i].px; cz += cells[i].pz; }
            cx /= cells.length; cz /= cells.length;

            // Wandnormale (außen) anhand Rotation der ersten Cell
            var ry  = first.ry || 0;
            var ryN = ((ry % 360) + 360) % 360;
            var nx = 0, nz = 0;
            if      (ryN < 45 || ryN > 315) { nz = -1; }  // Vorderwand
            else if (ryN < 135)              { nx = -1; }  // Seitenwand
            else if (ryN < 225)              { nz =  1; }  // Rückwand
            else                             { nx =  1; }  // Seitenwand
            var OFFSET = 0.04;

            var floor   = shg.floor || 0;
            var baseY   = _floorY(floor);
            // Türen starten am Boden, Fenster auf Brüstungshöhe (0.85 m)
            var SILL    = (info.type === 'door') ? 0 : 0.85;
            var centerY = baseY + SILL + info.h * 0.5;

            ov.setLocalScale(info.w, info.h, 0.06);
            ov.setPosition(cx + nx * OFFSET, centerY, cz + nz * OFFSET);
            ov.setEulerAngles(0, ry, 0);
        }

        try { ov.render.meshInstances.forEach(function(mi){ mi.material = mat; }); } catch(e) {}
        app.root.addChild(ov);
        SHO3.uiState._hoverOverlays = SHO3.uiState._hoverOverlays || [];
        SHO3.uiState._hoverOverlays.push(ov);
        return ov;
    } catch(ex) { return null; }
}

// ── Ghost-Preview System (echtes GLB, semitransparent) ────────────────────────
// Beim Hover im Stamp-Modus wird das echte Bauteil-GLB semitransparent angezeigt.
// Entities werden einmalig geladen und gecacht — schnelles Repositionieren ohne Reload.

var _ghostEntities          = {};  // catKey → pc.Entity (persistent, disabled wenn nicht aktiv)
var _ghostLoading           = {};  // catKey → bool (Ladevorgang läuft gerade)
var _ghostMats              = {};  // alarmState ('ok'|'warn'|'blocked') → pc.StandardMaterial
var _ghostLoadingCallbacks  = {};  // FIX: cfgKey → [callback, ...] — nie verwerfen während Laden

function _ghostGetAlarmState(hit) {
    var catKey = SHO3.uiState.stampCat;
    if (!catKey || !hit || !hit.entity || !hit.entity._shg) return 'ok';
    var shg = hit.entity._shg;
    var res = window.SHO3 && SHO3.rules && SHO3.rules.canPlaceOpening(shg.face, shg.floor, shg.slot, catKey);
    if (!res || res.ok !== false) {
        return (res && res.ok && res.severity === 'warn') ? 'warn' : 'ok';
    }
    return 'blocked';
}

function _ghostGetMat(alarmState) {
    if (_ghostMats[alarmState]) return _ghostMats[alarmState];
    var m = new pc.StandardMaterial();
    if (alarmState === 'ok') {
        // Kräftiges Grün (Ampel OK)
        m.diffuse  = new pc.Color(0.05, 0.96, 0.22);
        m.emissive = new pc.Color(0.02, 0.44, 0.10);
    } else if (alarmState === 'warn') {
        // Intensives Gelb/Orange (Ampel Warn)
        m.diffuse  = new pc.Color(1.00, 0.82, 0.04);
        m.emissive = new pc.Color(0.42, 0.26, 0.03);
    } else {
        // Intensives Rot (Ampel Blocked)
        m.diffuse  = new pc.Color(1.00, 0.10, 0.08);
        m.emissive = new pc.Color(0.44, 0.04, 0.03);
    }
    m.opacity    = 0.60;
    m.blendType  = pc.BLEND_NORMAL;
    m.depthWrite = false;
    m.update();
    _ghostMats[alarmState] = m;
    return m;
}

function _ghostApplyMat(entity, alarmState) {
    var mat = _ghostGetMat(alarmState);
    try {
        entity.findComponents('render').forEach(function(r) {
            r.meshInstances.forEach(function(mi) { mi.material = mat; });
        });
    } catch(e) {}
}

function _ghostGetGlbName(catKey, floor, face) {
    var k = window.SHK; if (!k) return null;
    var sys   = String(k._sys   || '250');
    // Etagen-spezifische Wandhöhe verwenden (SHO3.core.getWallHeightKey kennt auch Pultdach)
    var wallH = (SHO3.core && SHO3.core.getWallHeightKey)
        ? SHO3.core.getWallHeightKey(floor || 0, face || 'south')
        : (k._wallH || 'XL');
    var span  = k._span  || 'M';
    return SHO3.cat && SHO3.cat.getGlbName ? SHO3.cat.getGlbName(catKey, sys, wallH, span) : null;
}

// Eindeutiger Cache-Schlüssel: catKey + aktuelle Haus-Konfiguration
// → stellt sicher dass bei Systemwechsel (250↔200), Spannweiten-Wechsel
//   ODER Etagenwechsel (unterschiedliche Wandhöhen) das korrekte GLB-Modell geladen wird
function _ghostConfigKey(catKey, floor, face) {
    var k = window.SHK; if (!k) return catKey;
    var cat = SHO3.cat && SHO3.cat.get && SHO3.cat.get(catKey);
    if (!cat) return catKey;
    if (cat.type === 'skylight') {
        // Dachfenster: sys + span entscheiden das Modell
        return catKey + '|' + (k._sys||'250') + '|' + (k._span||'M');
    } else {
        // Fenster / Tür: sys + wallH (etagenspezifisch!) entscheiden das Modell
        var wallH = (SHO3.core && SHO3.core.getWallHeightKey)
            ? SHO3.core.getWallHeightKey(floor || 0, face || 'south')
            : (k._wallH || 'XL');
        return catKey + '|' + (k._sys||'250') + '|' + wallH + '|f' + (floor||0);
    }
}

function _ghostEnsureLoaded(catKey, floor, face, onReady) {
    var cfgKey = _ghostConfigKey(catKey, floor, face);
    if (_ghostEntities[cfgKey]) { onReady(_ghostEntities[cfgKey]); return; }

    // FIX v3.6: Callback IMMER in die Queue einreihen — nie verwerfen
    // Vorher: zweiter Hover während Ladevorgang → onReady wird still weggeworfen
    // Jetzt:  alle wartenden Callbacks werden gesammelt und nach Laden aufgerufen
    if (!_ghostLoadingCallbacks[cfgKey]) _ghostLoadingCallbacks[cfgKey] = [];
    _ghostLoadingCallbacks[cfgKey].push(onReady);

    if (_ghostLoading[cfgKey]) return; // Ladevorgang läuft bereits — Callback eingereiht

    var k = window.SHK; if (!k || !k._meas) return;
    var glbName = _ghostGetGlbName(catKey, floor, face);
    if (!glbName) { _ghostLoadingCallbacks[cfgKey] = []; return; }
    _ghostLoading[cfgKey] = true;
    // ry=0 (roof-back Rotation nach dry=-90: anchor.ry=90-90=0) → BB für dx-Zentrierung korrekt
    k._meas(glbName, -90, 0, function(asset, bb) {
        _ghostLoading[cfgKey] = false;
        var pendingCbs = _ghostLoadingCallbacks[cfgKey] || [];
        _ghostLoadingCallbacks[cfgKey] = [];
        if (!asset || !asset.resource) return;
        try {
            var ent = asset.resource.instantiateRenderEntity();
            ent.name = '_SHO3_GHOST_' + cfgKey;
            ent.enabled = false;
            // Bounding-Box für automatische Zentrierung speichern
            // (wird in _ghostPosition verwendet um dx/dy/dz pro Modell zu berechnen)
            if (bb && bb.minX < 9e8) {
                ent._ghostBB = bb;
                console.log('[SHO3.ghost] BB geladen:', glbName,
                    'cx='+(((bb.minX+bb.maxX)/2).toFixed(3)),
                    'cy='+(((bb.minY+bb.maxY)/2).toFixed(3)),
                    'cz='+(((bb.minZ+bb.maxZ)/2).toFixed(3)));
            }
            k.app.root.addChild(ent);
            _ghostEntities[cfgKey] = ent;
            // FIX: Alle wartenden Callbacks aufrufen (Ghost sofort anzeigen ohne 2. Hover)
            pendingCbs.forEach(function(cb) { try { cb(ent); } catch(ex) {} });
        } catch(ex) { console.warn('[SHO3.ghost] Fehler beim Erstellen:', ex); }
    });
}

function _ghostPosition(entity, cells, catKey) {
    var first = cells[0];
    if (!first || !first.entity || !first.entity._shg) return;
    var shg   = first.entity._shg;
    var isRoof = (shg.face === 'roof-front' || shg.face === 'roof-back' || shg.face === 'roof');
    var cat    = SHO3.cat && SHO3.cat.get && SHO3.cat.get(catKey);
    var slots  = cat ? cat.slots : 1;

    // Anchor: SHG_anchor wenn verfügbar (exakt wie spawnOpeningGLB), sonst Cell-Position
    var anchor = null;
    if (window.SHG_anchor) {
        try { anchor = SHG_anchor(shg.face, shg.floor, shg.slot, slots); } catch(ex) {}
    }
    if (!anchor) anchor = { px: first.px, py: first.py, pz: first.pz, ry: first.ry || 0 };

    if (isRoof) {
        // dry=-90 bestätigt per Debug-Tool (Rotationskorrektur Skylark 250 M)
        // dy=-0.146, dz=±0.200 kalibriert; dx aus Ghost-BB
        var dry = -90;
        var dx = 0, dy = 0, dz = 0;

        if (window.SHO3_dbgOffset && window.SHO3_dbgOffset[shg.face]) {
            var dbg = window.SHO3_dbgOffset[shg.face];
            if (dbg.dx !== 0 || dbg.dy !== 0 || dbg.dz !== 0 || dbg.dry !== 0) {
                dx = dbg.dx; dy = dbg.dy; dz = dbg.dz; dry = dbg.dry;
            }
        }
        if (dx === 0 && dy === 0 && dz === 0) {
            // Kalibrierte Festwerte — Debug-Tool 12.04.2026
            var sysNrG = String(window.SHK && SHK._sys ? SHK._sys : '250');
            if (sysNrG === '200') {
                dx = (shg.face === 'roof-front') ? 0.300 : -0.300;
                dy = 0;
                dz = 0;
            } else {
                // front: 0.300 bestätigt ✓  |  back: -0.300 (= -0.600 + 300mm nach rechts)
                dx = (shg.face === 'roof-front') ? 0.300 : -0.300;
                dy = -0.146;
                dz = (shg.face === 'roof-front') ? -0.200 : 0.200;
            }
        }

        entity.setPosition(anchor.px + dx, anchor.py + dy, anchor.pz + dz);
        entity.setEulerAngles(-90, anchor.ry + dry, 0);
    } else {
        // Wand-Elemente: 12 cm vor die Wand schieben damit die Vorschau gut sichtbar ist
        var ryW  = ((anchor.ry % 360) + 360) % 360;
        var nxW  = 0, nzW = 0;
        if      (ryW < 45  || ryW > 315) { nzW = -1; }  // Vorderwand
        else if (ryW < 135)              { nxW = -1; }  // Seitenwand rechts
        else if (ryW < 225)              { nzW =  1; }  // Rückwand
        else                             { nxW =  1; }  // Seitenwand links
        var wallPreviewOffset = -0.05; // 5 cm vor die Wand (negativ = nach außen)
        entity.setPosition(
            anchor.px + nxW * wallPreviewOffset,
            anchor.py,
            anchor.pz + nzW * wallPreviewOffset
        );
        entity.setEulerAngles(-90, anchor.ry, 0);
    }
}

// Hauptfunktion: Ghost anzeigen (lädt bei Bedarf, positioniert, einfärbt)
function _ghostShow(cells, catKey, hit) {
    // Typ-Kompatibilität prüfen: Fenster/Tür NUR auf Wand, Dachfenster NUR auf Dach
    var cat   = SHO3.cat && SHO3.cat.get && SHO3.cat.get(catKey);
    var first = cells[0];
    if (!first || !first.entity || !first.entity._shg) return;
    var isRoof = (first.entity._shg.face === 'roof-front' ||
                  first.entity._shg.face === 'roof-back'  ||
                  first.entity._shg.face === 'roof');
    if (cat) {
        if (isRoof  && cat.type !== 'skylight') return; // Fenster/Tür nicht auf Dach
        if (!isRoof && cat.type === 'skylight') return; // Skylight nicht auf Wand
    }
    // Regelprüfung: Ghost rot anzeigen wenn verboten (Ecke, Überlappung, etc.)
    // Ausnahme: falscher Flächen-Typ → Ghost ganz verstecken (Skylight auf Wand usw.)
    var shgFirst = first.entity._shg;
    var placeRes = window.SHO3 && SHO3.rules && SHO3.rules.canPlaceOpening &&
                   SHO3.rules.canPlaceOpening(shgFirst.face, shgFirst.floor, shgFirst.slot, catKey);
    // Nur bei Typ-Inkompatibilität komplett verstecken (nicht bei Positions-Regeln)
    if (placeRes && placeRes.ok === false &&
        (placeRes.code === 'SKYLIGHT_ON_WALL' || placeRes.code === 'WALL_OPENING_ON_ROOF')) return;
    var alarmState = (placeRes && placeRes.ok === false) ? 'blocked' : _ghostGetAlarmState(hit);
    // Snapshot: Stempel + Hover-Entity zum Aufruf-Zeitpunkt festhalten
    var stampSnap   = SHO3.uiState.stampCat;
    var hitSnap     = hit;
    var ghostFloor  = shgFirst.floor || 0;
    var ghostFace   = shgFirst.face  || 'south';
    _ghostEnsureLoaded(catKey, ghostFloor, ghostFace, function(entity) {
        // Race-Condition-Schutz: nur anzeigen wenn Hover noch gleich ist
        // (verhindert "hängengebliebene" Ghost-Entities nach schneller Mausbewegung)
        if (SHO3.uiState.stampCat !== stampSnap) return;
        if (SHO3.uiState.hovered  !== hitSnap)   return;
        _ghostPosition(entity, cells, catKey);
        _ghostApplyMat(entity, alarmState);
        entity.enabled = true;
    });
}

// Ghost verstecken (nicht zerstören — bleibt gecacht für nächste Hover)
function _ghostHide() {
    Object.keys(_ghostEntities).forEach(function(k) {
        var ent = _ghostEntities[k];
        if (ent) try { ent.enabled = false; } catch(e) {}
    });
}

// Alle Ghost-Entities zerstören (nach Szenen-Rebuild aufrufen)
function _ghostDestroyAll() {
    Object.keys(_ghostEntities).forEach(function(key) {
        var ent = _ghostEntities[key];
        try { if (ent) ent.destroy(); } catch(e) {}
    });
    _ghostEntities         = {};
    _ghostLoading          = {};
    _ghostMats             = {};
    _ghostLoadingCallbacks = {};  // FIX: Callback-Queue bei Destroy leeren
}
SHO3.ui.clearGhosts = _ghostDestroyAll; // Öffentlich: nach Szenen-Rebuild aufrufen

function _restoreMat(w) {
    if (!w || !w.entity) return;
    // Dachzellen: originales Dach-Material wiederherstellen (gespeichert in _origMat)
    // Wandzellen: SHM.mat (Holz)
    var isRoof = w.entity._shg && (
        w.entity._shg.face === 'roof-front' ||
        w.entity._shg.face === 'roof-back'  ||
        w.entity._shg.face === 'roof');
    if (isRoof) {
        // Dach: originales Material von _origMat (falls gespeichert), sonst SHM.mat
        try { w.entity.findComponents('render').forEach(function(r){
            r.meshInstances.forEach(function(mi){
                mi.material = mi._shgOrigMat || (window.SHM && SHM.mat) || mi.material;
            });
        }); } catch(ex) {}
    } else {
        var mat = window.SHM && SHM.mat;
        if (!mat) return;
        try { w.entity.findComponents('render').forEach(function(r){
            r.meshInstances.forEach(function(mi){ mi.material = mat; });
        }); } catch(ex) {}
    }
}

function _toast(msg, isErr) {
    if (typeof SHO_toast === 'function') { SHO_toast(msg); return; }
    var el = document.getElementById('sho3-toast');
    if (!el) {
        el = document.createElement('div'); el.id = 'sho3-toast';
        el.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(8px);' +
            'background:#1D1D1F;color:#fff;font-size:0.8rem;font-weight:500;padding:9px 22px;' +
            'border-radius:100px;opacity:0;pointer-events:none;z-index:9900;transition:all 0.18s ease;' +
            'font-family:DM Sans,system-ui,sans-serif;';
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.background = isErr ? '#c43c28' : '#1D1D1F';
    el.style.opacity = '1'; el.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(el._t);
    el._t = setTimeout(function(){
        el.style.opacity='0'; el.style.transform='translateX(-50%) translateY(8px)';
    }, 2000);
}

function _o3t(key, fb) {
    try {
        if (window.SnapHouseI18N && typeof window.SnapHouseI18N.t === 'function') return window.SnapHouseI18N.t(key, fb);
    } catch (e) {}
    return fb;
}
function _o3tp(key, vars, fb) {
    var s = _o3t(key, fb);
    if (!vars) return s;
    Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(vars[k] == null ? '' : String(vars[k]));
    });
    return s;
}

// ── Stempel-Info Lookup (Slots, Typ, Abmessungen) ────────────────────────────
// w = Breite in m, h = Höhe in m (für 3D-Vorschau-Körper)
var _STAMP_INFO = {
    'win-1':  {slots:1, type:'win',  lbl:'Fenster 600',    sub:'528 × 1800 mm',  w:0.528, h:1.80},
    'win-2':  {slots:2, type:'win',  lbl:'Fenster 1200',   sub:'1128 × 1800 mm', w:1.128, h:1.80},
    'win-3':  {slots:1, type:'win',  lbl:'Fenster 600 H',  sub:'528 × 2100 mm',  w:0.528, h:2.10},
    'win-4':  {slots:2, type:'win',  lbl:'Fenster 1200 H', sub:'1128 × 2100 mm', w:1.128, h:2.10},
    'door-1': {slots:2, type:'door', lbl:'Tür 1200',       sub:'1128 × 2100 mm', w:1.128, h:2.10},
    'door-2': {slots:4, type:'door', lbl:'Tür 2400',       sub:'2256 × 2100 mm', w:2.256, h:2.10},
    'sky-s':  {slots:2, type:'sky',  lbl:'Dachfenster',    sub:'1200 mm · 42°',  w:1.128, h:0.55}
};
var _STAMP_LABELS = {
    de: {'win-1':'Fenster 600','win-2':'Fenster 1200','win-3':'Fenster 600 H','win-4':'Fenster 1200 H','door-1':'Tür 1200','door-2':'Tür 2400','sky-s':'Dachfenster'},
    en: {'win-1':'Window 600','win-2':'Window 1200','win-3':'Window 600 H','win-4':'Window 1200 H','door-1':'Door 1200','door-2':'Door 2400','sky-s':'Rooflight'},
    fr: {'win-1':'Fenêtre 600','win-2':'Fenêtre 1200','win-3':'Fenêtre 600 H','win-4':'Fenêtre 1200 H','door-1':'Porte 1200','door-2':'Porte 2400','sky-s':'Fenêtre de toit'},
    es: {'win-1':'Ventana 600','win-2':'Ventana 1200','win-3':'Ventana 600 H','win-4':'Ventana 1200 H','door-1':'Puerta 1200','door-2':'Puerta 2400','sky-s':'Claraboya'},
    pl: {'win-1':'Okno 600','win-2':'Okno 1200','win-3':'Okno 600 H','win-4':'Okno 1200 H','door-1':'Drzwi 1200','door-2':'Drzwi 2400','sky-s':'Okno dachowe'}
};
function _getStampInfo(key) {
    var base = _STAMP_INFO[key] || {slots:1, type:'win', lbl:key, sub:'', w:0.528, h:1.80};
    var lang = _ctxLang();
    var lblMap = _STAMP_LABELS[lang] || _STAMP_LABELS.de;
    var lbl = (lblMap && lblMap[key]) ? lblMap[key] : base.lbl;
    return {slots:base.slots, type:base.type, lbl:lbl, sub:base.sub, w:base.w, h:base.h};
}

// ── SVG-Icon für Cursor-Vorschau ──────────────────────────────────────────────
function _stampPreviewSVG(info, colorHex) {
    var slots = info.slots || 1;
    var type  = info.type  || 'win';
    var W = slots <= 1 ? 20 : (slots <= 2 ? 36 : 64);
    var H = type === 'sky' ? 16 : (type === 'door' ? 48 : 34);
    var fillClr = type === 'door' ? 'rgba(200,147,74,0.55)' :
                  type === 'sky'  ? 'rgba(180,140,220,0.55)' :
                                    'rgba(140,200,230,0.55)';
    var inner = '';
    for (var s = 1; s < slots; s++) {
        var lx = Math.round(W * s / slots);
        inner += '<line x1="'+lx+'" y1="2" x2="'+lx+'" y2="'+(H-2)+'" stroke="rgba(255,255,255,0.75)" stroke-width="1.5"/>';
    }
    inner += '<line x1="2" y1="'+(H>>1)+'" x2="'+(W-2)+'" y2="'+(H>>1)+'" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>';
    if (type === 'door') {
        inner += '<circle cx="'+Math.round(W*0.72)+'" cy="'+Math.round(H*0.54)+'" r="2.5" fill="'+colorHex+'"/>';
    }
    if (type === 'sky') {
        inner += '<line x1="3" y1="3" x2="'+(W-3)+'" y2="'+(H-3)+'" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>';
        inner += '<line x1="'+(W-3)+'" y1="3" x2="3" y2="'+(H-3)+'" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>';
    }
    return '<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" fill="none">'+
        '<rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" rx="2" fill="'+fillClr+'" stroke="'+colorHex+'" stroke-width="2"/>'+
        inner+'</svg>';
}

// ── Cursor-Vorschau: schwebendes Fensterchen an der Maus ──────────────────────
function _cprevColor(hit) {
    var catKey = SHO3.uiState.stampCat;
    if (!catKey || catKey === 'eraser') return null;
    if (!hit || !hit.entity || !hit.entity._shg)
        return {hex:'#8E8E93', shadow:'rgba(0,0,0,0.10)', status:''};
    var shg = hit.entity._shg;
    var res = window.SHO3 && SHO3.rules && SHO3.rules.canPlaceOpening(shg.face, shg.floor, shg.slot, catKey);
    if (!res || res.ok !== false) {
        if (res && res.ok && res.severity === 'warn')
            return {hex:'#F79009', shadow:'rgba(247,144,9,0.22)', status:_o3t('openings3.cprev_warn', '\u26A0\u202fWarnung')};
        return {hex:'#12B76A', shadow:'rgba(18,183,106,0.22)', status:_o3t('openings3.cprev_ok', '\u2713\u202fOK')};
    }
    return {hex:'#F04438', shadow:'rgba(240,68,56,0.22)', status:'\u2715\u202f'+(res.message||_o3t('openings3.cprev_blocked', 'Gesperrt'))};
}

function _updateCursorPreview(clientX, clientY, hit) {
    var catKey = SHO3.uiState && SHO3.uiState.stampCat;
    var el = document.getElementById('_sh-cprev');
    if (!catKey || catKey === 'eraser') { if (el) el.style.display='none'; return; }
    if (!el) {
        el = document.createElement('div');
        el.id = '_sh-cprev';
        el.style.cssText =
            'position:fixed;pointer-events:none;z-index:9990;display:flex;align-items:center;gap:9px;'+
            'background:rgba(255,255,255,0.96);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);'+
            'border-radius:10px;border:2px solid #12B76A;padding:7px 12px 7px 9px;'+
            'font-family:DM Sans,system-ui,sans-serif;'+
            'box-shadow:0 4px 18px rgba(18,183,106,0.2),0 1px 4px rgba(0,0,0,0.06);'+
            'transition:border-color 0.1s,box-shadow 0.1s;white-space:nowrap;';
        document.body.appendChild(el);
    }
    var clr = _cprevColor(hit);
    if (!clr) { el.style.display='none'; return; }
    el.style.display   = 'flex';
    el.style.left      = (clientX + 20) + 'px';
    el.style.top       = (clientY - 16) + 'px';
    el.style.borderColor = clr.hex;
    el.style.boxShadow   = '0 4px 18px '+clr.shadow+',0 1px 4px rgba(0,0,0,0.05)';
    var info = _getStampInfo(catKey);
    el.innerHTML =
        '<div style="flex-shrink:0;line-height:0;">'+_stampPreviewSVG(info, clr.hex)+'</div>'+
        '<div>'+
            '<div style="font-size:0.72rem;font-weight:700;color:#1D1D1F;line-height:1.3;">'+info.lbl+'</div>'+
            '<div style="font-size:0.61rem;color:#6E6E73;line-height:1.25;">'+info.sub+'</div>'+
            (clr.status?'<div style="font-size:0.62rem;font-weight:600;color:'+clr.hex+';line-height:1.35;margin-top:1px;">'+clr.status+'</div>':'')+
        '</div>';
}

function _hideCursorPreview() {
    var el = document.getElementById('_sh-cprev');
    if (el) el.style.display = 'none';
}

function _suppressHeatmapFlash(ms) {
    if (typeof window.SHO_suppressHeatmapFlash === 'function') {
        window.SHO_suppressHeatmapFlash(ms || 1400);
        return;
    }
    try {
        var prev = !!window._shsHeatmapUserEnabled;
        window._shsHeatmapRestoreActive = prev;
        window._shsHeatmapSuppressUntil = Date.now() + (ms || 1400);
        window._shsHeatmapActive = false;
    } catch(e) {}
}

function _useLegacyCompass() {
    // Alte Kompass-UI (shg-compass) ist dauerhaft deaktiviert.
    // Gewünschte Windrose kommt über snaphouse_viewcontrol.js (#shvc).
    return false;
}

function _removeLegacyCompassUI() {
    var ids = ['shg-compass', 'shg-compass-tip'];
    ids.forEach(function(id) {
        var el = document.getElementById(id);
        if (el && el.parentNode) el.parentNode.removeChild(el);
    });
}

// ── Undo-System ───────────────────────────────────────────────────────────────
var _undoStack = [];
var _UNDO_MAX  = 30;

function _undoPush(action) {
    _undoStack.push(action);
    if (_undoStack.length > _UNDO_MAX) _undoStack.shift();
    _undoUpdateBtn();
}

function _undoUpdateBtn() {
    var btn = document.getElementById('_sh-undo-btn');
    if (!btn) return;
    var has = _undoStack.length > 0;
    btn.disabled     = !has;
    btn.style.opacity = has ? '1' : '0.35';
    btn.title = has ? _o3tp('openings3.undo_title', { desc: _undoStack[_undoStack.length - 1].desc || '' }, 'R\u00fcckg\u00e4ngig: {desc} (Strg+Z)') : _o3t('openings3.undo_empty', 'Nichts r\u00fcckg\u00e4ngig zu machen');
}

function _undoLast() {
    if (!_undoStack.length) return;
    var action = _undoStack.pop();
    try {
        if (action.type === 'place') {
            // Platzierung rückgängig: Öffnung wieder entfernen
            if (SHO3.apply && SHO3.core && action.op) {
                SHO3.apply.restoreOpening(action.op);
                SHO3.core.removeOpening(action.op.id);
                _restoreAllHover();
                if (window.SHO_refreshOp) SHO_refreshOp();
                _pickSmartReset();
            }
        } else if (action.type === 'remove') {
            // Löschung rückgängig: Öffnung wieder einbauen
            if (SHO3.core && SHO3.apply && action.op) {
                SHO3.core.addOpening(action.op);
                SHO3.apply.applyOpening(action.op);
                if (window.SHO_refreshOp) SHO_refreshOp();
                _pickSmartReset();
            }
        }
        _toast(_o3tp('openings3.toast_undo', { desc: action.desc || '' }, '\u21A9 R\u00fcckg\u00e4ngig: {desc}'));
    } catch(ex) {
        _toast(_o3t('openings3.toast_undo_fail', 'R\u00fcckg\u00e4ngig fehlgeschlagen'), true);
    }
    _undoUpdateBtn();
}

function _buildUndoBtn() {
    if (document.getElementById('_sh-undo-btn')) return;
    var btn = document.createElement('button');
    btn.id = '_sh-undo-btn';
    btn.title = _o3t('openings3.undo_empty', 'Nichts r\u00fcckg\u00e4ngig zu machen');
    btn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 18 18" fill="none">'+
        '<path d="M3 9a6 6 0 1 0 1.1-3.4" stroke="#1D1D1F" stroke-width="1.8" stroke-linecap="round"/>'+
        '<polyline points="3,4 3,9 8,9" stroke="#1D1D1F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'+
        '</svg>';
    btn.style.cssText =
        'position:relative;'+
        'width:34px;height:34px;flex:0 0 auto;border-radius:10px;border:1px solid rgba(0,0,0,0.1);'+
        'background:rgba(255,255,255,0.96);'+
        'display:flex;align-items:center;justify-content:center;cursor:pointer;'+
        'box-shadow:0 1px 4px rgba(0,0,0,0.08);transition:opacity 0.15s,background 0.15s,border-color 0.15s;opacity:0.35;';
    btn.disabled = true;
    btn.addEventListener('click', function(e) { e.stopPropagation(); _undoLast(); });
    function mountUndoToTopbar() {
        var host = document.getElementById('sho-tr') || document.getElementById('sho-topbar');
        if (!host) return false;
        if (btn.parentNode !== host) host.appendChild(btn);
        return true;
    }
    if (!mountUndoToTopbar()) {
        document.body.appendChild(btn);
        var tries = 0;
        var iv = setInterval(function() {
            tries++;
            if (mountUndoToTopbar() || tries > 30) clearInterval(iv);
        }, 250);
    }
}

// Ampelfarbe berechnen (für 3D-Overlay-Panels auf der Wand)
function _hoverColor(hit) {
    var catKey = SHO3.uiState.stampCat;
    if (!catKey || !hit.entity || !hit.entity._shg)
        return _getMat('green', 0.18, 0.72, 0.28);
    var shg = hit.entity._shg;
    var res = window.SHO3 && SHO3.rules && SHO3.rules.canPlaceOpening(shg.face, shg.floor, shg.slot, catKey);
    if (!res || res.ok !== false) {
        if (res && res.ok && res.severity === 'warn')
            return _getMat('orange', 0.92, 0.58, 0.08);
        return _getMat('green', 0.18, 0.72, 0.28);
    }
    return _getMat('red', 0.85, 0.18, 0.12);
}

// Alle Cells holen die das aktive Modul belegen würde (Multi-Slot Hover)
function _getHoverCells(hit) {
    var catKey = SHO3.uiState.stampCat;
    if (!catKey || catKey === 'eraser' || !hit.entity || !hit.entity._shg) return [hit];
    var cat = SHO3.cat && SHO3.cat.get && SHO3.cat.get(catKey);
    var slots = cat ? cat.slots : (_getStampInfo(catKey).slots || 1); // Fallback auf _STAMP_INFO
    var shg = hit.entity._shg;
    var result = [hit];
    for (var i = 1; i < slots; i++) {
        var key = shg.face + '_' + shg.floor + '_' + (shg.slot + i);
        var c = window.SHG && window.SHG.cells && window.SHG.cells[key];
        if (c && c.entity) {
            result.push({ entity:c.entity, posKey:c.posKey,
                px:c.px, py:c.py, pz:c.pz, ry:c.ry, isCorner:false });
        }
    }
    return result;
}

// Alle Hover-Cells restoren + Overlay-Panels entfernen + GLB-Entity Highlight entfernen
function _restoreAllHover() {
    SHO3.uiState.hoveredCells.forEach(function(cell) { _restoreMat(cell); });
    // Overlay-Panels zerstören
    var ovs = SHO3.uiState._hoverOverlays || [];
    for (var oi = 0; oi < ovs.length; oi++) { try { if (ovs[oi]) ovs[oi].destroy(); } catch(e) {} }
    SHO3.uiState._hoverOverlays = [];
    // Ghost-Preview verstecken
    _ghostHide();
    // GLB-Entity Highlight entfernen
    if (SHO3.uiState._highlightedOp) {
        var op = SHO3.uiState._highlightedOp;
        if (op._entity && window.SHM && SHM.mat) {
            try { op._entity.findComponents('render').forEach(function(r){
                r.meshInstances.forEach(function(mi){ mi.material = SHM.mat; });
            }); } catch(ex) {}
        }
        SHO3.uiState._highlightedOp = null;
    }
    SHO3.uiState.hoveredCells = [];
    SHO3.uiState.hovered = null;
}
SHO3.ui._restoreAllHover = _restoreAllHover;

// Wandhöhe für eine Etage aus SHK lesen
function _wallH(floor) {
    var k = window.SHK; if (!k) return 3.0;
    var wHA = {S:2.1, M:2.4, L:2.7, XL:3.0};
    return wHA[(k._wallHArr && k._wallHArr[floor]) || 'XL'] || 3.0;
}

// Boden-Y einer Etage
function _floorY(floor) {
    var k = window.SHK; if (!k) return 0.38;
    var FLOOR_Y = k._sys === '200' ? 0.282 : 0.380;
    var wHA = {S:2.1, M:2.4, L:2.7, XL:3.0};
    var y = FLOOR_Y;
    for (var fi = 0; fi < floor; fi++)
        y += (wHA[(k._wallHArr && k._wallHArr[fi]) || 'XL'] || 3.0) + FLOOR_Y;
    return y;
}

/** Oberkante der obersten Vollgeschoss-Wand (nicht Dachfirst) — für Dach-Hit-Schwelle, unabhängig von veraltetem _wallTop_ref. */
function _topWallPlateY() {
    var k = window.SHK; if (!k) return 3.0;
    var et = parseInt(k._etagen, 10) || 1;
    try {
        if (window.SHO && SHO.konf && SHO.konf._etagen != null)
            et = parseInt(SHO.konf._etagen, 10) || et;
    } catch (ePl) {}
    if (et < 1) et = 1;
    var topFi = et - 1;
    return _floorY(topFi) + _wallH(topFi);
}

// Raycast — includeDisabled=true für Eraser-Modus (deaktivierte Wände hinter Fenstern)
function _pick(mx, my, includeDisabled) {
    var cells = window.SHG && window.SHG.cells;
    if (!cells || !Object.keys(cells).length) return null;
    var app = SHO3.uiState._app; if (!app) return null;
    var camComp = (window.SHO && SHO.cam && SHO.cam.camera) ? SHO.cam.camera : null;
    if (!camComp) {
        var cams = app.root.findComponents('camera');
        if (!cams || !cams.length) return null;
        camComp = cams[0];
    }
    var devP = _canvasCssToPickPixels(mx, my, app);
    var near = new pc.Vec3(), far = new pc.Vec3();
    camComp.screenToWorld(devP.x, devP.y, 0.01, near);
    camComp.screenToWorld(devP.x, devP.y, 500, far);
    var dir = new pc.Vec3().sub2(far, near).normalize();
    var ray = new pc.Ray(near, dir), res = new pc.Vec3();

    // Dach-Treffer erst nahe/oberhalb der Wandplatte akzeptieren.
    // Sonst überstrahlt die großzügige Dach-Trefferfläche Wandklicks.
    var _roofHitMinY = _topWallPlateY() - 0.12;

    // Wand- und Dach-Treffer GETRENNT verfolgen
    var bestWall = null, bestWallD = Infinity, bestWallY = 0;
    var bestRoof = null, bestRoofD = Infinity, bestRoofY = 0;

    Object.keys(cells).forEach(function(key) {
        var c = cells[key];
        if (!c.entity) return;
        if (!includeDisabled && !c.entity.enabled) return;

        var _isRoofC = (c.face === 'roof-front' || c.face === 'roof-back' || c.face === 'roof');
        var hitObj   = { entity:c.entity, posKey:c.posKey,
                         px:c.px, py:c.py, pz:c.pz, ry:c.ry, isCorner:false };
        var hitByMesh = false;

        // Primär: echte Mesh-AABB
        try {
            var renders = c.entity.findComponents('render');
            for (var ri = 0; ri < renders.length; ri++) {
                var mis = renders[ri].meshInstances;
                for (var mi = 0; mi < mis.length; mi++) {
                    if (mis[mi].aabb && mis[mi].aabb.intersectsRay(ray, res)) {
                        if (res.y < 0.3) continue;
                        var _dx=res.x-near.x,_dy=res.y-near.y,_dz=res.z-near.z;
                        var d = Math.sqrt(_dx*_dx+_dy*_dy+_dz*_dz);
                        if (_isRoofC) {
                            if (d < bestRoofD) { bestRoofD=d; bestRoofY=res.y; bestRoof=hitObj; hitByMesh=true; }
                        } else {
                            if (d < bestWallD) { bestWallD=d; bestWallY=res.y; bestWall=hitObj; hitByMesh=true; }
                        }
                    }
                }
            }
        } catch(ex) {}

        // Fallback: berechnete AABB wenn Mesh-AABB nicht trifft
        if (!hitByMesh) {
            try {
                var floor  = c.floor || 0;
                var wallH  = _wallH(floor);
                var baseY  = _floorY(floor);
                var ry2 = ((c.ry % 360) + 360) % 360;
                var centerY, halfH, hx, hz;
                if (_isRoofC) {
                    centerY = c.py;
                    halfH   = Math.max(0.35, wallH * 0.20);
                    hx      = (window.SHK && window.SHK._wDx_ref ? window.SHK._wDx_ref * 0.55 : 0.34);
                    hz      = (window.SHK && window.SHK._spanZ_ref ? window.SHK._spanZ_ref * 0.36 : 1.15);
                } else {
                    centerY = baseY + wallH * 0.5;
                    halfH   = wallH * 0.5;
                    // Größere, nutzerfreundliche Trefferfläche: Klick irgendwo auf dem Modul reicht.
                    hx      = (ry2===90||ry2===270) ? 0.28 : 0.46;
                    hz      = (ry2===90||ry2===270) ? 0.46 : 0.28;
                }
                var aabb = new pc.BoundingBox(
                    new pc.Vec3(c.px, centerY, c.pz),
                    new pc.Vec3(hx, halfH, hz)
                );
                if (aabb.intersectsRay(ray, res) && res.y >= 0.3) {
                    var _dx2=res.x-near.x,_dy2=res.y-near.y,_dz2=res.z-near.z;
                    var d2 = Math.sqrt(_dx2*_dx2+_dy2*_dy2+_dz2*_dz2);
                    if (_isRoofC) {
                        if (d2 < bestRoofD) { bestRoofD=d2; bestRoofY=res.y; bestRoof=hitObj; }
                    } else {
                        if (d2 < bestWallD) { bestWallD=d2; bestWallY=res.y; bestWall=hitObj; }
                    }
                }
            } catch(exFb) {}
        }
    });

    // Corners aus wallReg
    var reg = window.SHO && SHO.wallReg || [];
    var bestCorner = null, bestCornerD = Infinity;
    for (var i = 0; i < reg.length; i++) {
        var w = reg[i];
        if (!w.isCorner || !w.entity || !w.entity.enabled) continue;
        try {
            var renders2 = w.entity.findComponents('render');
            for (var ri2 = 0; ri2 < renders2.length; ri2++) {
                var mis2 = renders2[ri2].meshInstances;
                for (var mi2 = 0; mi2 < mis2.length; mi2++) {
                    if (mis2[mi2].aabb && mis2[mi2].aabb.intersectsRay(ray, res)) {
                        var _dx3=res.x-near.x,_dy3=res.y-near.y,_dz3=res.z-near.z;
                        var d3 = Math.sqrt(_dx3*_dx3+_dy3*_dy3+_dz3*_dz3);
                        if (d3 < bestCornerD) { bestCornerD=d3; bestCorner=w; }
                    }
                }
            }
        } catch(ex2) {}
    }

    // ── Entscheidung: Dach oder Wand? ─────────────────────────────────────────
    // bestWall enthält NUR Wandzellen (_isRoofC=false), bestRoof NUR Dachzellen.
    // useRoof: Schwelle aus aktueller Geschoss-/Wandhöhe (nicht nur _wallTop_ref nach Rebuild).
    var useRoof = (bestRoof !== null && bestRoofY >= _roofHitMinY);
    var useWall = (bestWall  !== null); // keine Y-Schranke — Wände können in jeder Höhe sein
    var best;
    if (useRoof && useWall) {
        // Wand bekommt Vorrang: Dach-AABBs sind bewusst großzügig, dürfen Wandklicks
        // aber nicht "überstrahlen". Dach gewinnt nur, wenn es deutlich näher ist.
        best = (bestRoofD + 0.22 < bestWallD) ? bestRoof : bestWall;
    } else if (useRoof) {
        best = bestRoof;
    } else if (useWall) {
        best = bestWall;
    } else {
        // Fallback: nimm was näher ist
        best = (bestRoofD < bestWallD) ? (bestRoof || bestWall) : (bestWall || bestRoof);
    }

    // Corner schlägt alles wenn deutlich näher
    var bestMainD = best ? (best === bestRoof ? bestRoofD : bestWallD) : Infinity;
    if (bestCorner && bestCornerD < bestMainD * 1.2) best = bestCorner;

    return best || null;
}

// ── Kompassrose ───────────────────────────────────────────────────────────────

function _buildCompass() {
    if (document.getElementById('shg-compass')) return;
    var el = document.createElement('div');
    el.id = 'shg-compass';
    el.style.cssText =
        'position:fixed;bottom:20px;right:20px;width:80px;height:80px;' +
        'z-index:9080;pointer-events:none;' +
        'font-family:DM Sans,system-ui,sans-serif;';
    el.innerHTML =
        '<svg width="80" height="80" viewBox="0 0 80 80" id="shg-compass-svg">' +
        // Hintergrund-Kreis
        '<circle cx="40" cy="40" r="36" fill="rgba(255,255,255,0.88)" stroke="rgba(0,0,0,0.12)" stroke-width="1"/>' +
        // Tick-Marks
        '<line x1="40" y1="6" x2="40" y2="12" stroke="rgba(0,0,0,0.25)" stroke-width="1.5"/>' +
        '<line x1="74" y1="40" x2="68" y2="40" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
        '<line x1="40" y1="74" x2="40" y2="68" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
        '<line x1="6" y1="40" x2="12" y2="40" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
        // Beschriftungen (fest, drehen nicht)
        '<text x="40" y="20" text-anchor="middle" font-size="9" font-weight="700" fill="#2C5F2E" id="shg-lbl-v">V</text>' +
        '<text x="40" y="65" text-anchor="middle" font-size="9" font-weight="700" fill="#1A3A6C" id="shg-lbl-h">H</text>' +
        '<text x="16" y="44" text-anchor="middle" font-size="9" font-weight="700" fill="#7A3B00" id="shg-lbl-l">L</text>' +
        '<text x="64" y="44" text-anchor="middle" font-size="9" font-weight="700" fill="#5A1A1A" id="shg-lbl-r">R</text>' +
        // Pfeil-Gruppe (dreht sich)
        '<g id="shg-compass-needle">' +
        // Roter Pfeil (zeigt Blickrichtung)
        '<polygon points="40,14 43,40 40,46 37,40" fill="#c43c28" opacity="0.9"/>' +
        '<polygon points="40,66 43,40 40,34 37,40" fill="rgba(0,0,0,0.15)"/>' +
        '<circle cx="40" cy="40" r="3" fill="#1D1D1F"/>' +
        '</g>' +
        // Aktive-Seite Highlight
        '<circle cx="40" cy="40" r="36" fill="none" stroke="rgba(0,0,0,0.04)" stroke-width="1" id="shg-compass-ring"/>' +
        '</svg>';
    document.body.appendChild(el);

    // Tooltip
    var tip = document.createElement('div');
    tip.id = 'shg-compass-tip';
    tip.style.cssText = 'position:fixed;bottom:106px;right:20px;font-size:10px;font-weight:600;' +
        'color:rgba(29,29,31,0.6);text-align:center;width:80px;pointer-events:none;' +
        'font-family:DM Sans,system-ui,sans-serif;';
    document.body.appendChild(tip);
}

function _updateCompass() {
    var needle = document.getElementById('shg-compass-needle');
    var tip    = document.getElementById('shg-compass-tip');
    if (!needle) return;

    var camComp = window.SHO && SHO.cam && SHO.cam.camera;
    if (!camComp) return;
    var camEnt = camComp.entity; if (!camEnt) return;
    var camPos = camEnt.getPosition();
    var shk    = window.SHK; if (!shk) return;

    // Gebäudemitte
    var midX = (shk._xOff_ref||0) + (shk._totalW_ref||4.8) * 0.5;
    var midZ = ((shk._zFront_ref||0) + (shk._zBack_ref||4.8) + (shk._END_W_ref||0.318)) * 0.5;

    // Richtung von Kamera zum Gebäudezentrum (horizontal)
    var dx = midX - camPos.x;
    var dz = midZ - camPos.z;
    var len = Math.sqrt(dx*dx + dz*dz);
    if (len < 0.01) return;
    dx /= len; dz /= len;

    // Winkel: 0° = Vorne (South, -Z), dreht im Uhrzeigersinn
    // South normal = (0, 0, -1), dx/dz ist Kamera→Gebäude Richtung
    // Wenn dx=0, dz=-1 → Kamera schaut auf Vorne → Pfeil zeigt nach oben (0°)
    var angle = Math.atan2(dx, -dz) * 180 / Math.PI;
    needle.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ',40,40)');

    // Welche Seite schaut die Kamera gerade an?
    var absDx = Math.abs(dx), absDz = Math.abs(dz);
    var face, faceLabel;
    if (absDz > absDx) {
        face = dz < 0 ? 'v' : 'h';
        faceLabel = dz < 0 ? _o3t('openings3.face_front', 'Vorne') : _o3t('openings3.face_back', 'Hinten');
    } else {
        face = dx < 0 ? 'l' : 'r';
        faceLabel = dx < 0 ? _o3t('openings3.face_left', 'Links') : _o3t('openings3.face_right', 'Rechts');
    }
    if (tip) tip.textContent = faceLabel;

    // Aktive Beschriftung hervorheben
    ['v','h','l','r'].forEach(function(f) {
        var lbl = document.getElementById('shg-lbl-' + f);
        if (lbl) lbl.setAttribute('font-size', f === face ? '11' : '9');
    });
}

// Eraser-Pick: iteriert direkt über platzierte Öffnungen (entity.enabled egal)
function _pickEraser(mx, my) {
    var openings = window.SHO3 && SHO3.state && SHO3.state.openings;
    if (!openings || !openings.length) return null;
    var app = SHO3.uiState._app; if (!app) return null;
    var camComp = (window.SHO && SHO.cam && SHO.cam.camera) ? SHO.cam.camera : null;
    if (!camComp) {
        var cams = app.root.findComponents('camera');
        if (!cams || !cams.length) return null;
        camComp = cams[0];
    }
    var devE = _canvasCssToPickPixels(mx, my, app);
    var near = new pc.Vec3(), far = new pc.Vec3();
    camComp.screenToWorld(devE.x, devE.y, 0.01, near);
    camComp.screenToWorld(devE.x, devE.y, 500, far);
    var dir = new pc.Vec3().sub2(far, near).normalize();
    var ray = new pc.Ray(near, dir), res = new pc.Vec3();
    var best = null, bestD = Infinity;

    openings.forEach(function(op) {
        // Primär: direkt auf das eingesetzte Fenster/Tür/Dachfenster klicken.
        if (op._entity) {
            try {
                var rs = op._entity.findComponents('render');
                for (var ri = 0; ri < rs.length; ri++) {
                    var mis = rs[ri].meshInstances;
                    for (var mi = 0; mi < mis.length; mi++) {
                        if (mis[mi].aabb && mis[mi].aabb.intersectsRay(ray, res)) {
                            var de = res.distance(near);
                            if (de < bestD) {
                                bestD = de;
                                best = { entity:op._entity, posKey:'opening_' + op.id,
                                    px:op.world && op.world.px || 0, py:op.world && op.world.py || 0,
                                    pz:op.world && op.world.pz || 0, ry:op.world && op.world.ry || 0,
                                    isCorner:false, _opening:op };
                            }
                        }
                    }
                }
            } catch(eEnt) {}
        }
        var isRoofOp = (op.face === 'roof-front' || op.face === 'roof-back' || op.face === 'roof');
        var gridFloor = _openingGridFloor(op);
        var wallH   = _wallH(isRoofOp ? gridFloor : (op.floor || 0));
        var baseY   = _floorY(isRoofOp ? gridFloor : (op.floor || 0));
        for (var s = op.slotStart; s <= op.slotEnd; s++) {
            var key = op.face + '_' + gridFloor + '_' + s;
            var c = window.SHG && window.SHG.cells[key];
            if (!c) continue;
            var ry = ((c.ry % 360) + 360) % 360;
            var centerY, halfH, hx, hz;
            if (isRoofOp) {
                centerY = c.py;
                halfH = Math.max(0.35, wallH * 0.20);
                hx = (window.SHK && window.SHK._wDx_ref ? window.SHK._wDx_ref * 0.55 : 0.34);
                hz = (window.SHK && window.SHK._spanZ_ref ? window.SHK._spanZ_ref * 0.36 : 1.15);
            } else {
                centerY = baseY + wallH * 0.5;
                halfH = wallH * 0.5;
                hx = (ry===90||ry===270) ? 0.30 : 0.50;
                hz = (ry===90||ry===270) ? 0.50 : 0.30;
            }
            var aabb = new pc.BoundingBox(
                new pc.Vec3(c.px, centerY, c.pz),
                new pc.Vec3(hx, halfH, hz)
            );
            if (aabb.intersectsRay(ray, res)) {
                var d = res.distance(near);
                if (d < bestD) {
                    bestD = d;
                    best = { entity:c.entity, posKey:c.posKey,
                        px:c.px, py:c.py, pz:c.pz, ry:c.ry,
                        isCorner:false, _opening:op };
                }
            }
        }
    });
    return best;
}

SHO3.ui.setStamp = function(catKey) {
    SHO3.uiState.stampCat = catKey;
    if (catKey && catKey !== 'eraser') SHO3.uiState.lastStampCat = catKey;
    _restoreAllHover();
    _hideCursorPreview(); // Cursor-Vorschau verstecken wenn Stempel gewechselt/deaktiviert
    // Ghost-Material-Cache leeren (Farben werden neu erzeugt — wichtig nach Code-Update)
    _ghostMats = {};
    // Ghost vorladen sobald Stempel gewählt (async, kein sichtbares Laden)
    if (catKey && catKey !== 'eraser') { _ghostEnsureLoaded(catKey, 0, 'south', function(){}); }
    var canvas = SHO3.uiState.canvas;
    _applyModeCursor(canvas);
    if (window.SHO_refreshOp) SHO_refreshOp();
};

SHO3.ui.place = function(face, floor, slot, catKey) {
    if (!SHO3.rules || !SHO3.core || !SHO3.apply) return false;
    try {
        if (SHO3.core.rebuildLogicalWall) SHO3.core.rebuildLogicalWall(face, floor);
    } catch(eWall) {}
    var res = SHO3.rules.canPlaceOpening(face, floor, slot, catKey);
    if (!res.ok) { _toast(res.message, true); return false; }
    var op = SHO3.core.makeOpening(face, floor, slot, catKey);
    if (!op) return false;
    SHO3.core.addOpening(op);
    if (!SHO3.apply.applyOpening(op)) {
        SHO3.core.removeOpening(op.id); return false;
    }
    SHO3.ui._lastPlaced = op; // Für Undo-Stack
    _suppressHeatmapFlash(1400);
    return true;
};

SHO3.ui.removeAt = function(face, floor, slot) {
    if (!SHO3.core || !SHO3.apply) return false;
    var op = SHO3.core.findOpeningAtSlot(face, floor, slot);
    if (!op) return false;
    SHO3.apply.restoreOpening(op);
    SHO3.core.removeOpening(op.id);
    _suppressHeatmapFlash(900);
    return true;
};

// ── Werkzeug-Palette ──────────────────────────────────────────────────────────

var _CATS = [
    { key:'win-1',  icon:'F',  label:'600',   color:'#2288CC', w:1 },
    { key:'win-2',  icon:'F',  label:'1200',  color:'#2288CC', w:2 },
    { key:'win-3',  icon:'F+', label:'600H',  color:'#1166AA', w:1 },
    { key:'win-4',  icon:'F+', label:'1200H', color:'#1166AA', w:2 },
    { key:'door-1', icon:'T',  label:'1200',  color:'#C87830', w:2 },
    { key:'door-2', icon:'T',  label:'2400',  color:'#A05818', w:4 },
    { key:'sky-s',  icon:'D',  label:'Dach',  color:'#7B2D8B', w:2 },
];

function _buildPalette() {
    // Palette ist jetzt im Dock-Panel (Öffnungen-Tab)
    var old = document.getElementById('shg-palette');
    if (old) old.remove();
}

function _ctxCatListForHit(hit, op) {
    if (!window.SHO3 || !SHO3.cat || !SHO3.cat.listAll) return [];
    var isRoof = false;
    var curKey = op && op.catKey;
    if (op) isRoof = (op.face === 'roof-front' || op.face === 'roof-back' || op.face === 'roof' || op.type === 'skylight');
    else if (hit && hit.entity && hit.entity._shg) isRoof = (hit.entity._shg.face === 'roof-front' || hit.entity._shg.face === 'roof-back' || hit.entity._shg.face === 'roof');
    var all = SHO3.cat.listAll();
    var out = [];
    for (var i = 0; i < all.length; i++) {
        var ce = all[i];
        if (!ce || ce.id === curKey) continue;
        var typ = ce.family || ce.type;
        if (isRoof) {
            if (typ === 'skylight') out.push(ce);
        } else if (typ === 'window' || typ === 'door') {
            out.push(ce);
        }
    }
    return out;
}

function _ctxLang() {
    var lang = (window.SnapHouseI18N && window.SnapHouseI18N.currentLanguage) ||
        (window.SHO_LANG && window.SHO_LANG.code) || null;
    if (lang && /^(de|en|fr|es|pl)$/.test(String(lang))) return String(lang).slice(0, 2).toLowerCase();
    var loc = null;
    try {
        loc = window.SH_detectLocale ? window.SH_detectLocale() : null;
    } catch(e) {}
    lang = (loc && loc.lang) || document.documentElement.lang || 'de';
    return String(lang || 'de').slice(0,2).toLowerCase();
}

function _ctxWallHeightKeyForCatalog() {
    try {
        var k = window.SHK;
        if (window.SHO3 && SHO3.core && typeof SHO3.core.getWallHeightKey === 'function') {
            var lf = (SHO3.uiState && SHO3.uiState.lastFace) || 'south';
            var wh = SHO3.core.getWallHeightKey(0, lf);
            if (wh) return wh;
        }
        if (k && k._wallHArr && k._wallHArr.length) return k._wallHArr[0];
        if (k && k._wallH) return k._wallH;
    } catch (eW) {}
    return 'XL';
}

/** Passt Katalogeintrag SH_CAT (WikiHouse-Name + echte Maße) — wie im Konfigurator-Panel. */
function _ctxShCatEntry(ce) {
    if (!ce || !window.SH_CAT || !SH_CAT.all) return null;
    var k = window.SHK;
    var sys = (k && k._sys) ? String(k._sys) : '250';
    var wH = _ctxWallHeightKeyForCatalog();
    var fam = ce.family || ce.type;
    var v = ce.variant != null ? parseInt(ce.variant, 10) : 1;
    if (fam === 'skylight') {
        var sp = (k && k._span) ? k._span : 'M';
        var sk = SH_CAT.forSky(sys, sp);
        return (sk && sk.length) ? sk[0] : null;
    }
    var typeStr = (fam === 'door') ? 'door' : (fam === 'window' ? 'window' : null);
    if (!typeStr) return null;
    var wantId = typeStr + '-' + sys + '-' + wH + '-' + v;
    for (var i = 0; i < SH_CAT.all.length; i++) {
        if (SH_CAT.all[i].id === wantId) return SH_CAT.all[i];
    }
    return null;
}

function _ctxLabel(ce) {
    if (!ce) return '';
    var typ = ce.family || ce.type;
    var lang = _ctxLang();
    var catE = _ctxShCatEntry(ce);
    if (catE) {
        var line1 = '', line2 = '';
        if (typ === 'door') {
            line1 = (lang === 'de') ? 'Tür' : (lang === 'fr') ? 'Porte' : (lang === 'es') ? 'Puerta' : (lang === 'pl') ? 'Drzwi' : 'Door';
            line2 = (catE.openW != null && catE.openH != null) ? (catE.openW + ' × ' + catE.openH + ' mm') : ((ce.mm || 1200) + ' mm');
        } else if (typ === 'skylight') {
            line1 = (lang === 'de') ? 'Dachfenster' : (lang === 'fr') ? 'Fenêtre de toit' : (lang === 'es') ? 'Claraboya' : (lang === 'pl') ? 'Okno dachowe' : 'Skylight';
            line2 = '1200 mm · 42°';
        } else {
            line1 = catE.label || (ce.label || '');
            line2 = (catE.openW != null && catE.openH != null) ? (catE.openW + ' × ' + catE.openH + ' mm') : '';
        }
        if (!line2 && ce.mm) line2 = ce.mm + ' mm';
        return line1 + (line2 ? ('<span>' + line2 + '</span>') : '');
    }
    var short = ce.shortLabel || ce.label || ce.id;
    var map = {
        de: { 'win-1':'Fenster 600', 'win-2':'Fenster 1200', 'win-3':'Fenster 600 hoch', 'win-4':'Fenster 1200 hoch', 'door-1':'Tür 1200', 'door-2':'Tür 2400', 'sky-s':'Dachfenster 1200' },
        en: { 'win-1':'Window 600', 'win-2':'Window 1200', 'win-3':'Window 600 tall', 'win-4':'Window 1200 tall', 'door-1':'Door 1200', 'door-2':'Door 2400', 'sky-s':'Skylight 1200' },
        fr: { 'win-1':'Fenêtre 600', 'win-2':'Fenêtre 1200', 'win-3':'Fenêtre 600 haute', 'win-4':'Fenêtre 1200 haute', 'door-1':'Porte 1200', 'door-2':'Porte 2400', 'sky-s':'Fenêtre de toit' },
        es: { 'win-1':'Ventana 600', 'win-2':'Ventana 1200', 'win-3':'Ventana 600 alta', 'win-4':'Ventana 1200 alta', 'door-1':'Puerta 1200', 'door-2':'Puerta 2400', 'sky-s':'Claraboya' },
        pl: { 'win-1':'Okno 600', 'win-2':'Okno 1200', 'win-3':'Okno 600 wys.', 'win-4':'Okno 1200 wys.', 'door-1':'Drzwi 1200', 'door-2':'Drzwi 2400', 'sky-s':'Okno dach.' }
    };
    if (map[lang] && map[lang][ce.id]) short = map[lang][ce.id];
    if (typ === 'skylight') return short + '<span>1200 mm</span>';
    var mm = ce.nominalWidthMm || ce.mm || (ce.slots * 600);
    return short + '<span>' + mm + ' mm</span>';
}

function _ctxIconSvg(ce) {
    if (!ce) return '';
    var typ = ce.family || ce.type;
    var isDoor = typ === 'door';
    var isSky = typ === 'skylight';
    var acc = isDoor ? '#C87830' : (isSky ? '#7B2D8B' : '#2288CC');
    var slots = ce.slots || 1;
    var slotW = slots > 2 ? 30 : slots > 1 ? 22 : 14;
    var slotH = isDoor ? 34 : 24;
    return '<svg width="'+slotW+'" height="'+slotH+'" viewBox="0 0 '+slotW+' '+slotH+'" fill="none">'+
        '<rect x="1" y="1" width="'+(slotW-2)+'" height="'+(slotH-2)+'" rx="1.5" fill="rgba('+(isDoor?'200,147,74':(isSky?'190,150,210':'160,205,230'))+',0.7)" stroke="'+acc+'" stroke-width="1.5"/>'+
        (slots>1?'<line x1="'+(slotW/2)+'" y1="1" x2="'+(slotW/2)+'" y2="'+(slotH-1)+'" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>':'')+
        '<line x1="1" y1="'+(slotH/2)+'" x2="'+(slotW-1)+'" y2="'+(slotH/2)+'" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>'+
        (isDoor?'<circle cx="'+(slotW*0.75)+'" cy="'+(slotH/2)+'" r="1.5" fill="'+acc+'"/>':'')+
        '</svg>';
}

function _ensureCtxMenu() {
    var el = SHO3.uiState._ctxMenuEl;
    if (el && el.parentNode) return el;
    if (!document.getElementById('sho3-ctx-css')) {
        var s = document.createElement('style');
        s.id = 'sho3-ctx-css';
        s.textContent = [
            '#sho3-ctx-menu{position:fixed;z-index:21400;width:304px;display:none;background:rgba(255,255,255,0.985);',
            'border:1px solid rgba(15,23,42,0.10);border-radius:18px;box-shadow:0 22px 54px rgba(15,23,42,0.22);',
            'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;overflow:hidden;pointer-events:auto;}',
            '#sho3-ctx-menu.sho3-ctx-docked{left:auto!important;top:auto!important;right:16px;bottom:100px;}',
            'body.sho-mobile #sho3-ctx-menu.sho3-ctx-docked{left:50%!important;right:auto!important;bottom:14px;transform:translateX(-50%);width:min(304px,calc(100vw - 20px))!important;}',
            '#sho3-ctx-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;',
            'background:linear-gradient(180deg,rgba(248,250,252,0.98),rgba(241,245,249,0.94));cursor:grab;border-bottom:1px solid rgba(15,23,42,0.08);}',
            '#sho3-ctx-head:active{cursor:grabbing;}',
            '#sho3-ctx-title{font-size:12px;font-weight:850;color:#0f172a;letter-spacing:-0.01em;}',
            '#sho3-ctx-sub{font-size:10px;color:#64748b;margin-top:1px;}',
            '#sho3-ctx-close{width:26px;height:26px;border-radius:50%;border:1px solid rgba(15,23,42,0.10);background:#fff;color:#64748b;font-weight:800;cursor:pointer;}',
            '#sho3-ctx-body{padding:10px;display:flex;flex-direction:column;gap:9px;}',
            '.sho3-ctx-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;}',
            '.sho3-ctx-card{border:1px solid rgba(15,23,42,0.09);background:linear-gradient(180deg,#fff,#f8fafc);border-radius:13px;padding:8px 7px;',
            'cursor:pointer;text-align:center;transition:all .14s ease;color:#0f172a;}',
            '.sho3-ctx-card:hover{border-color:rgba(44,95,46,0.34);box-shadow:0 8px 18px rgba(15,23,42,0.10);transform:translateY(-1px);}',
            '.sho3-ctx-ico{height:34px;display:flex;align-items:center;justify-content:center;margin-bottom:4px;}',
            '.sho3-ctx-name{font-size:11px;font-weight:800;line-height:1.15;}',
            '.sho3-ctx-name span{display:block;font-size:9px;font-weight:650;color:#64748b;margin-top:2px;}',
            '.sho3-ctx-actions{display:flex;gap:7px;}',
            '.sho3-ctx-act{flex:1;height:34px;border-radius:12px;border:1px solid rgba(15,23,42,0.10);font-size:12px;font-weight:800;cursor:pointer;}',
            '.sho3-ctx-del{background:rgba(192,57,43,0.10);color:#A72B24;border-color:rgba(192,57,43,0.24);}',
            '.sho3-ctx-neutral{background:#f8fafc;color:#475569;}',
            'body.sho-tablet #sho3-ctx-menu{width:282px;}',
            'body.sho-mobile #sho3-ctx-menu{width:min(276px,calc(100vw - 18px));border-radius:16px;}',
            'body.sho-mobile .sho3-ctx-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}',
            'body.sho-mobile .sho3-ctx-card{padding:8px 5px;min-height:70px;}',
            'body.sho-mobile .sho3-ctx-act{height:40px;font-size:13px;}',
            '@media(max-width:700px){#sho3-ctx-menu{width:min(276px,calc(100vw - 18px));}.sho3-ctx-row{grid-template-columns:1fr 1fr;}}'
        ].join('');
        document.head.appendChild(s);
    }
    el = document.createElement('div');
    el.id = 'sho3-ctx-menu';
    el.addEventListener('pointerdown', function(e) {
        e.stopPropagation();
    });
    el.addEventListener('mousedown', function(e) {
        e.stopPropagation();
    });
    el.addEventListener('touchstart', function(e) {
        e.stopPropagation();
    }, { passive: true });
    document.body.appendChild(el);
    SHO3.uiState._ctxMenuEl = el;
    return el;
}

function _hideCtxMenu() {
    var el = SHO3.uiState._ctxMenuEl;
    if (el) el.style.display = 'none';
    SHO3.uiState._ctxMenuHit = null;
    SHO3.uiState._ctxMenuOpening = null;
}

function _deleteOpening(op) {
    if (!op || !SHO3.apply || !SHO3.core) return false;
    try {
        SHO3.apply.restoreOpening(op);
        SHO3.core.removeOpening(op.id);
        _suppressHeatmapFlash(900);
        _restoreAllHover();
        _pickSmartReset();
        if (window.SHO_refreshOp) SHO_refreshOp();
        _toast(_o3t('openings3.toast_removed', '\u00d6ffnung entfernt \u2713'));
        return true;
    } catch (e) { return false; }
}

function _replaceOpening(op, catKey) {
    if (!op || !catKey) return false;
    var face = op.face, floor = _openingGridFloor(op), slot = op.slotStart || 0;
    _deleteOpening(op);
    var ok = SHO3.ui.place(face, floor, slot, catKey);
    if (ok) {
        SHO3.ui.setStamp(null);
        if (window.SHO_refreshOp) SHO_refreshOp();
        _pickSmartReset();
        _toast(_o3t('openings3.toast_changed', '\u00d6ffnung ge\u00e4ndert \u2713'));
    }
    return ok;
}

function _showCtxMenu(clientX, clientY, hit, op) {
    var el = _ensureCtxMenu();
    SHO3.uiState._ctxMenuHit = hit || null;
    SHO3.uiState._ctxMenuOpening = op || null;
    var isRoof = false;
    if (op) isRoof = (op.face === 'roof-front' || op.face === 'roof-back' || op.face === 'roof' || op.type === 'skylight');
    else if (hit && hit.entity && hit.entity._shg) isRoof = (hit.entity._shg.face === 'roof-front' || hit.entity._shg.face === 'roof-back' || hit.entity._shg.face === 'roof');
    var lang = _ctxLang();
    var txt = {
        de: { edit:'Öffnung bearbeiten', roof:'Dachfenster einfügen', wall:'Fenster oder Tür einfügen', editSub:'Typ ändern oder löschen', roofSub:'Passende Dachöffnung wählen', wallSub:'Passende Öffnung wählen', none:'Keine passende Öffnung verfügbar.', del:'Löschen', neutral:'Neutral' },
        en: { edit:'Edit opening', roof:'Insert rooflight', wall:'Insert window or door', editSub:'Change type or delete', roofSub:'Choose matching roof opening', wallSub:'Choose matching opening', none:'No matching opening available.', del:'Delete', neutral:'Neutral' },
        fr: { edit:'Modifier l’ouverture', roof:'Insérer une fenêtre de toit', wall:'Insérer fenêtre ou porte', editSub:'Changer le type ou supprimer', roofSub:'Choisir une ouverture de toit adaptée', wallSub:'Choisir une ouverture adaptée', none:'Aucune ouverture adaptée disponible.', del:'Supprimer', neutral:'Neutre' },
        es: { edit:'Editar abertura', roof:'Insertar claraboya', wall:'Insertar ventana o puerta', editSub:'Cambiar tipo o eliminar', roofSub:'Elegir abertura de cubierta', wallSub:'Elegir abertura adecuada', none:'No hay abertura adecuada disponible.', del:'Eliminar', neutral:'Neutral' },
        pl: { edit:'Edytuj otwór', roof:'Wstaw okno dachowe', wall:'Wstaw okno lub drzwi', editSub:'Zmień typ lub usuń', roofSub:'Wybierz odpowiedni otwór dachowy', wallSub:'Wybierz odpowiedni otwór', none:'Brak odpowiedniego otworu.', del:'Usuń', neutral:'Neutralny' }
    };
    var L = txt[lang] || txt.de;
    var title = op ? L.edit : (isRoof ? L.roof : L.wall);
    var sub = op ? L.editSub : (isRoof ? L.roofSub : L.wallSub);
    var list = _ctxCatListForHit(hit, op);
    var cards = '';
    for (var i = 0; i < list.length; i++) {
        var ce = list[i];
        var ico = _ctxIconSvg(ce);
        cards += '<button class="sho3-ctx-card" data-cat="'+ce.id+'"><div class="sho3-ctx-ico">'+ico+'</div><div class="sho3-ctx-name">'+_ctxLabel(ce)+'</div></button>';
    }
    el.innerHTML =
        '<div id="sho3-ctx-head"><div><div id="sho3-ctx-title">'+title+'</div><div id="sho3-ctx-sub">'+sub+'</div></div><button id="sho3-ctx-close">×</button></div>' +
        '<div id="sho3-ctx-body">' +
        (cards ? '<div class="sho3-ctx-row">'+cards+'</div>' : '<div style="font-size:12px;color:#64748b;">'+L.none+'</div>') +
        '<div class="sho3-ctx-actions">' +
        '<button class="sho3-ctx-act sho3-ctx-del" data-act="delete">'+L.del+'</button>' +
        '<button class="sho3-ctx-act sho3-ctx-neutral" data-act="neutral">'+L.neutral+'</button>' +
        '</div></div>';
    el.classList.remove('sho3-ctx-docked');
    el.style.right = '';
    el.style.bottom = '';
    el.style.transform = '';
    // Rechts neben dem Klick, aber lieber etwas oberhalb öffnen, damit das Panel
    // nicht unten abgeschnitten wird.
    var isMobileViewport = (document.body && document.body.classList.contains('sho-mobile'));
    var isTouchViewport = (document.body && (isMobileViewport || document.body.classList.contains('sho-tablet')));
    var approxW = isTouchViewport ? Math.min(282, window.innerWidth - 18) : 292;
    var approxH = op ? 230 : 270;
    var x = isMobileViewport
        ? Math.round((window.innerWidth - approxW) * 0.5)
        : Math.max(8, Math.min(window.innerWidth - approxW - 8, Math.round(clientX + 14)));
    var y = isMobileViewport ? 78 : Math.round(clientY - 28);
    if (y + approxH > window.innerHeight - 12) y = window.innerHeight - approxH - 12;
    y = Math.max(isTouchViewport ? 64 : 72, y);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.display = 'block';
    _makeCtxMenuDraggable(el);
    setTimeout(function() {
        try {
            var r = el.getBoundingClientRect();
            var nx = Math.max(8, Math.min(window.innerWidth - r.width - 8, r.left));
            var ny = Math.max(72, Math.min(window.innerHeight - r.height - 8, r.top));
            el.style.left = Math.round(nx) + 'px';
            el.style.top = Math.round(ny) + 'px';
        } catch (ePos) {}
    }, 0);

    var close = document.getElementById('sho3-ctx-close');
    if (close) close.onclick = _hideCtxMenu;
    el.querySelectorAll('[data-cat]').forEach(function(btn) {
        btn.onclick = function(e) {
            e.stopPropagation();
            var cat = this.getAttribute('data-cat');
            if (op) _replaceOpening(op, cat);
            else if (hit && hit.entity && hit.entity._shg) {
                var shg = hit.entity._shg;
                if (SHO3.ui.place(shg.face, shg.floor, shg.slot, cat)) {
                    SHO3.ui.setStamp(null);
                    if (window.SHO_refreshOp) SHO_refreshOp();
                    _pickSmartReset();
                    _toast(_o3t('openings3.toast_placed', 'Eingebaut \u2713'));
                }
            }
            _hideCtxMenu();
        };
    });
    el.querySelectorAll('[data-act]').forEach(function(btn) {
        btn.onclick = function(e) {
            e.stopPropagation();
            var act = this.getAttribute('data-act');
            if (act === 'delete') {
                var targetOp = op;
                if (!targetOp && hit && hit.entity && hit.entity._shg && SHO3.core)
                    targetOp = SHO3.core.findOpeningAtSlot(hit.entity._shg.face, hit.entity._shg.floor, hit.entity._shg.slot);
                if (targetOp) _deleteOpening(targetOp);
                else SHO3.ui.setStamp('eraser');
            } else {
                SHO3.ui.setStamp(null);
            }
            _hideCtxMenu();
        };
    });
}

function _makeCtxMenuDraggable(el) {
    var head = el.querySelector('#sho3-ctx-head');
    if (!head) return;
    if (head._dragBound) return;
    head._dragBound = true;
    var drag = false, sx = 0, sy = 0, ox = 0, oy = 0;
    var moved = false;
    head.addEventListener('pointerdown', function(e) {
        if (e.target && e.target.closest && e.target.closest('button')) return;
        e.preventDefault();
        e.stopPropagation();
        drag = true; sx = e.clientX; sy = e.clientY;
        moved = false;
        ox = parseInt(el.style.left, 10) || 0; oy = parseInt(el.style.top, 10) || 0;
        try { head.setPointerCapture(e.pointerId); } catch(x) {}
    });
    head.addEventListener('pointermove', function(e) {
        if (!drag) return;
        e.preventDefault();
        e.stopPropagation();
        moved = true;
        var w = el.offsetWidth || 304;
        var h = el.offsetHeight || 260;
        el.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, ox + e.clientX - sx)) + 'px';
        el.style.top = Math.max(8, Math.min(window.innerHeight - h - 8, oy + e.clientY - sy)) + 'px';
    });
    head.addEventListener('pointerup', function(e) {
        if (drag) {
            e.preventDefault();
            e.stopPropagation();
        }
        drag = false;
        try { head.releasePointerCapture(e.pointerId); } catch(x) {}
    });
    head.addEventListener('pointercancel', function() { drag = false; });
    head.addEventListener('click', function(e) {
        if (moved) {
            e.preventDefault();
            e.stopPropagation();
            moved = false;
        }
    });
}

// _iconSvg wird nicht mehr für Palette genutzt aber von anderen Stellen referenziert

function _iconSvg(cat) {
    var c = cat.color;
    var w = cat.w * 14 + (cat.w - 1) * 2;
    var h = cat.key.startsWith('door') ? 36 : 32;
    if (cat.key.startsWith('win')) {
        return '<rect x="1" y="1" width="' + (w-2) + '" height="' + (h-2) + '" rx="1.5" fill="rgba(130,200,240,0.5)" stroke="' + c + '" stroke-width="1.8"/>'+
               '<line x1="' + (w/2) + '" y1="1" x2="' + (w/2) + '" y2="' + (h-1) + '" stroke="' + c + '" stroke-width="1.2"/>'+
               '<line x1="1" y1="' + (h/2) + '" x2="' + (w-1) + '" y2="' + (h/2) + '" stroke="' + c + '" stroke-width="1.2"/>';
    } else {
        return '<rect x="1" y="1" width="' + (w-2) + '" height="' + (h-2) + '" rx="1.5" fill="rgba(245,210,180,0.6)" stroke="' + c + '" stroke-width="1.8"/>'+
               (cat.w >= 4 ? '<line x1="' + (w/2) + '" y1="1" x2="' + (w/2) + '" y2="' + (h-1) + '" stroke="' + c + '" stroke-width="1"/>': '')+
               '<circle cx="' + (w * 0.72) + '" cy="' + (h*0.52) + '" r="2" fill="' + c + '"/>';
    }
}

function _updatePalette() {
    var pal = document.getElementById('shg-palette'); if (!pal) return;
    pal.querySelectorAll('.shg-btn,.shg-del').forEach(function(btn) {
        var k = btn.getAttribute('data-cat');
        btn.classList.toggle('on', k === SHO3.uiState.stampCat);
    });
}

// ── Canvas-Events ─────────────────────────────────────────────────────────────

function _bindCanvas() {
    var canvas = SHO3.uiState.canvas; if (!canvas) return;
    if (SHO3.uiState._canvasListenersBound && SHO3.uiState._boundCanvasEl === canvas) return;
    SHO3.uiState._canvasListenersBound = true;
    SHO3.uiState._boundCanvasEl = canvas;
    var touchCtxTimer = null;
    var touchCtxStart = null;
    var touchStampStart = null;
    /** Smartphone: Kurzantipp öffnet dasselbe Menü wie Desktop-Klick (ohne Long-Press). */
    var touchForCtxMenu = null;
    function _cancelTouchCtx() {
        if (touchCtxTimer) clearTimeout(touchCtxTimer);
        touchCtxTimer = null;
        touchCtxStart = null;
        touchStampStart = null;
        touchForCtxMenu = null;
    }

    canvas.addEventListener('mousemove', function(e) {
        if (window.SHK && window.SHK._building) return;
        var rect = canvas.getBoundingClientRect();
        var isEraser = SHO3.uiState.stampCat === 'eraser';
        var mx = e.clientX - rect.left, my = e.clientY - rect.top;
        var hit = isEraser
            ? _pickEraser(mx, my)
            : (_pickSmart(mx, my) || _pick(mx, my, true));

        // ★ Cursor-Vorschau: immer aktualisieren (folgt Maus, unabhängig von sameCell)
        if (!isEraser) _updateCursorPreview(e.clientX, e.clientY, hit);

        // Compare by entity identity (not object reference) to avoid flicker
        var prevHit = SHO3.uiState.hovered;
        var sameCell = prevHit && hit &&
            !hit.isCorner && !prevHit.isCorner &&
            hit.entity === prevHit.entity;
        if (sameCell) return;
        _restoreAllHover();
        SHO3.uiState.hovered = hit;
        // Face für Panel-Kontext merken
        if (hit && hit.entity && hit.entity._shg) {
            SHO3.uiState.lastFace = hit.entity._shg.face;
        }

        if (hit) {
            var mat;
            if (hit.isCorner) {
                mat = _getMat('corner', 0.55, 0.45, 0.20);
                _applyMat(hit, mat);
                SHO3.uiState.hoveredCells = [hit];
            } else if (isEraser) {
                var op = hit._opening || (hit.entity && hit.entity._shg &&
                    SHO3.core && SHO3.core.findOpeningAtSlot(
                        hit.entity._shg.face, hit.entity._shg.floor, hit.entity._shg.slot));
                mat = op ? _getMat('red', 0.85, 0.18, 0.12) : _getMat('gray', 0.6, 0.6, 0.6);
                SHO3.uiState.hoveredCells = [];
                if (op) {
                    // GLB rot
                    if (op._entity) {
                        var matDel = _getMat('delwarn', 0.85, 0.18, 0.12);
                        try { op._entity.findComponents('render').forEach(function(r){
                            r.meshInstances.forEach(function(mi){ mi.material = matDel; });
                        }); } catch(e2) {}
                        SHO3.uiState._highlightedOp = op;
                    }
                    // Alle Slots rot markieren
                    for (var si = op.slotStart; si <= op.slotEnd; si++) {
                        var ck = op.face+'_'+_openingGridFloor(op)+'_'+si;
                        var cc = window.SHG && window.SHG.cells[ck];
                        if (cc) {
                            _applyMat({entity:cc.entity}, mat);
                            SHO3.uiState.hoveredCells.push({entity:cc.entity,posKey:cc.posKey,px:cc.px,py:cc.py,pz:cc.pz,ry:cc.ry,isCorner:false});
                        }
                    }
                } else {
                    _applyMat(hit, mat);
                    SHO3.uiState.hoveredCells = [hit];
                }
            } else {
                // Immer Hover zeigen — grün wenn Stempel passt, dezent wenn kein Stempel
                var cells = _getHoverCells(hit);
                if (SHO3.uiState.stampCat) {
                    if (window.SH_OPENINGS_GHOST_PREVIEW === undefined) {
                        window.SH_OPENINGS_GHOST_PREVIEW = true;
                    }
                    // Gewünschter Modus: echtes GLB in rot/gelb/grün als Vorschau.
                    _ghostShow(cells, SHO3.uiState.stampCat, hit);
                } else {
                    // Kein Stempel: kein visuelles Feedback auf der Wand
                    // (Cursor-Pointer reicht als Hinweis auf Klickbarkeit)
                }
                SHO3.uiState.hoveredCells = cells;
            }
            // Cursor immer pointer wenn Wand getroffen
            _applyModeCursor(canvas);
        } else {
            _applyModeCursor(canvas);
        }
    });

    canvas.addEventListener('click', function(e) {
        if (window.SHK && window.SHK._building) return;
        var rect = canvas.getBoundingClientRect();
        var isEraser = SHO3.uiState.stampCat === 'eraser';
        var mx = e.clientX - rect.left, my = e.clientY - rect.top;
        var directOpHit = _pickEraser(mx, my);
        // Immer zuerst GPU-Pick (frisch getaggtes SHG) — reiner AABB-Raycast kann nach Rebuild
        // noch falsche/entfernte Zellen treffen; Desktop-Kontextmenü + Stempel teilen dieselbe Priorität.
        var solidHit = _pickSmart(mx, my, true) || _pick(mx, my, true);
        var hit = isEraser
            ? directOpHit
            : (SHO3.uiState.stampCat ? solidHit : (directOpHit || solidHit));

        // Leere Stelle → nichts tun, Panel + Stempel bleiben aktiv
        // (Panel schließt nur via ESC oder anderem Icon-Klick)
        if (!hit) { return; }

        if (hit.isCorner) { _toast(_o3t('openings3.toast_corner', 'Ecke \u2014 strukturell gesperrt'), true); return; }

        // Kein Stempel aktiv → Op-Panel öffnen
        if (!SHO3.uiState.stampCat) {
            var opNeutral = directOpHit && directOpHit._opening;
            _showCtxMenu(e.clientX, e.clientY, hit, opNeutral || null);
            return;
        }

        if (isEraser) {
            var op = hit._opening || (hit.entity && hit.entity._shg &&
                SHO3.core && SHO3.core.findOpeningAtSlot(
                    hit.entity._shg.face, hit.entity._shg.floor, hit.entity._shg.slot));
            if (op) {
                var opDesc = _getStampInfo(op.catKey || 'win-1').lbl + _o3t('openings3.op_at', ' an ') + (op.face || '');
                _undoPush({ type: 'remove', op: op, desc: opDesc }); // VOR dem Löschen speichern
                SHO3.apply.restoreOpening(op);
                SHO3.core.removeOpening(op.id);
                _suppressHeatmapFlash(900);
                _restoreAllHover();
                _toast(_o3t('openings3.toast_removed', '\u00d6ffnung entfernt \u2713'));
                if (window.SHO_refreshOp) SHO_refreshOp();
                _pickSmartReset();
            } else {
                _toast(_o3t('openings3.toast_none_here', 'Keine \u00d6ffnung hier'), true);
            }
            return;
        }

        var shg = hit.entity && hit.entity._shg;
        if (!shg) { _toast(_o3t('openings3.toast_pos_unknown', 'Position nicht erkannt'), true); return; }
        var placed = SHO3.ui.place(shg.face, shg.floor, shg.slot, SHO3.uiState.stampCat);
        if (placed) {
            var placedOp = SHO3.ui._lastPlaced;
            if (placedOp) {
                var ck = placedOp.catKey || SHO3.uiState.stampCat || 'win-1';
                var desc = _getStampInfo(ck).lbl + _o3t('openings3.op_at', ' an ') + (shg.face || '');
                _undoPush({ type: 'place', op: placedOp, desc: desc });
            }
            _toast(_o3t('openings3.toast_placed', 'Eingebaut \u2713'));
            _restoreAllHover(); // Ghost sofort ausblenden nach Platzierung
            if (window.SHO_refreshOp) SHO_refreshOp();
            _pickSmartReset();
        }
    });

    canvas.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        var rect = canvas.getBoundingClientRect();
        var hit = _pick(e.clientX - rect.left, e.clientY - rect.top);
        if (hit && !hit.isCorner) {
            // Face für Panel merken
            if (hit.entity && hit.entity._shg) {
                SHO3.uiState.lastFace = hit.entity._shg.face;
            }
            if (window.SHO_openOp) SHO_openOp();
        }
    });

    canvas.addEventListener('mouseleave', function() {
        _restoreAllHover();
        _hideCursorPreview(); // Vorschau ausblenden wenn Maus Canvas verlässt
        _applyModeCursor(canvas);
    });

    // ── Touch-Support (Tablet/Smartphone) ────────────────────────────────────
    // touchstart → Stempel setzt direkt; ohne Stempel: Kurzantipp = Kontextmenü (sho-mobile),
    // sonst Long-Press (~330 ms). touchmove → Long-Press abbrechen bei Bewegung.
    canvas.addEventListener('touchstart', function(e) {
        if (window.SHK && window.SHK._building) return;
        _cancelTouchCtx();
        if (e.touches.length !== 1) return; // 2-Finger: Kamera (zoom/pan), nicht Pick
        if (SHO3.uiState.stampCat) _pickSmartReset();
        var touch  = e.touches[0];
        var rect   = canvas.getBoundingClientRect();
        var mx     = touch.clientX - rect.left;
        var my     = touch.clientY - rect.top;
        var isEraser = SHO3.uiState.stampCat === 'eraser';
        if (SHO3.uiState.stampCat && !isEraser) {
            touchStampStart = { x: touch.clientX, y: touch.clientY, mx: mx, my: my, cat: SHO3.uiState.stampCat };
        }

        var directOpHit = _pickEraser(mx, my);
        var solidHit = SHO3.uiState.stampCat
            ? (_pickSmart(mx, my, false) || _pick(mx, my, true))
            : (_pick(mx, my, true) || _pickSmart(mx, my, false));
        var hit = isEraser
            ? directOpHit
            : (SHO3.uiState.stampCat ? solidHit : (directOpHit || solidHit));

        if (!hit) {
            if (!SHO3.uiState.stampCat || isEraser) return;
            e.preventDefault();
            return;
        }

        // Face merken (für Panel-Kontext)
        if (hit.entity && hit.entity._shg) {
            SHO3.uiState.lastFace = hit.entity._shg.face;
        }

        if (isEraser) {
            // Öffnung löschen
            var shg = hit.entity && hit.entity._shg;
            if (!shg) return;
            var op = hit._opening || (SHO3.core && SHO3.core.findOpeningAtSlot(shg.face, shg.floor, shg.slot));
            if (op) {
                SHO3.ui.removeAt(op.face, op.floor, op.slotStart);
                if (window.SHO_refreshOp) SHO_refreshOp();
                _pickSmartReset();
            }
        } else if (SHO3.uiState.stampCat) {
            // Öffnung setzen
            if (hit.isCorner) return;
            var shg2 = hit.entity && hit.entity._shg;
            if (!shg2) return;
            var res = SHO3.rules && SHO3.rules.canPlaceOpening(shg2.face, shg2.floor, shg2.slot, SHO3.uiState.stampCat);
            if (res && !res.ok) { _toast(res.message, true); return; }
            var ok = SHO3.ui.place(shg2.face, shg2.floor, shg2.slot, SHO3.uiState.stampCat);
            if (ok && window.SHO_refreshOp) SHO_refreshOp();
            if (ok) _pickSmartReset();
        } else {
            var _isMobTap = (document.body && document.body.classList && document.body.classList.contains('sho-mobile')) ||
                (typeof window.matchMedia === 'function' && window.matchMedia('(max-width:700px)').matches);
            if (_isMobTap) {
                touchForCtxMenu = {
                    x0: touch.clientX, y0: touch.clientY,
                    hit: hit,
                    op: (directOpHit && directOpHit._opening) || null,
                    t0: Date.now()
                };
            } else {
                touchCtxStart = { x: touch.clientX, y: touch.clientY };
                touchCtxTimer = setTimeout(function() {
                    touchCtxTimer = null;
                    _showCtxMenu(touch.clientX, touch.clientY, hit, (directOpHit && directOpHit._opening) || null);
                }, 330);
            }
        }
        e.preventDefault(); // Verhindert Scroll + Mouse-Fallback
    }, { passive: false });

    canvas.addEventListener('touchmove', function(e) {
        if (touchForCtxMenu && e.touches && e.touches.length === 1) {
            var tm = e.touches[0];
            var dxm = tm.clientX - touchForCtxMenu.x0, dym = tm.clientY - touchForCtxMenu.y0;
            if (dxm * dxm + dym * dym > 64) touchForCtxMenu = null;
        }
        if (!touchCtxStart || !e.touches || e.touches.length !== 1) return;
        var t = e.touches[0];
        var dx = t.clientX - touchCtxStart.x, dy = t.clientY - touchCtxStart.y;
        if (dx * dx + dy * dy > 64) _cancelTouchCtx();
    }, { passive: true });

    canvas.addEventListener('touchend', function(e) {
        if (touchForCtxMenu && !SHO3.uiState.stampCat && touchForCtxMenu.hit) {
            var ch0 = e.changedTouches && e.changedTouches[0];
            if (ch0) {
                var ddx = ch0.clientX - touchForCtxMenu.x0, ddy = ch0.clientY - touchForCtxMenu.y0;
                if (ddx * ddx + ddy * ddy <= 400 && Date.now() - touchForCtxMenu.t0 < 550) {
                    _showCtxMenu(ch0.clientX, ch0.clientY, touchForCtxMenu.hit, touchForCtxMenu.op || null);
                }
            }
            touchForCtxMenu = null;
        }
        if (touchStampStart && SHO3.uiState.stampCat && SHO3.uiState.stampCat === touchStampStart.cat) {
            var moved = false;
            try {
                var ch = e.changedTouches && e.changedTouches[0];
                if (ch) {
                    var dx = ch.clientX - touchStampStart.x, dy = ch.clientY - touchStampStart.y;
                    moved = (dx * dx + dy * dy > 100);
                }
            } catch(eMv) {}
            if (!moved) {
                var hit2 = _pickSmart(touchStampStart.mx, touchStampStart.my, false) ||
                           _pick(touchStampStart.mx, touchStampStart.my, true);
                var shg3 = hit2 && hit2.entity && hit2.entity._shg;
                if (shg3 && !hit2.isCorner) {
                    var ok2 = SHO3.ui.place(shg3.face, shg3.floor, shg3.slot, SHO3.uiState.stampCat);
                    if (ok2 && window.SHO_refreshOp) SHO_refreshOp();
                    if (ok2) _pickSmartReset();
                }
            }
        }
        _cancelTouchCtx();
    }, { passive: true });
    canvas.addEventListener('touchcancel', _cancelTouchCtx, { passive: true });

    // ESC → Stempel weg  |  Ctrl/Cmd+Z → Rückgängig
    if (!SHO3.uiState._keydownBound) {
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') { _hideCtxMenu(); SHO3.ui.setStamp(null); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); _undoLast(); }
        });
        SHO3.uiState._keydownBound = true;
    }

    document.addEventListener('pointerdown', function(e) {
        var el = SHO3.uiState._ctxMenuEl;
        if (!el || el.style.display === 'none') return;
        if (e.target && e.target.closest && e.target.closest('#sho3-ctx-menu')) return;
        _hideCtxMenu();
    }, true);
}

// ── Init ──────────────────────────────────────────────────────────────────────

// Alte Ghost-Entities aus vorherigen Sessions bereinigen (verhindern grünen "hängenden" Entity)
function _ghostPurgeOrphans() {
    var app = SHO3.ui._app || (window.SHK && window.SHK.app);
    if (!app || !app.root) return;
    var toDestroy = [];
    app.root.children.forEach(function(child) {
        if (child && child.name && child.name.indexOf('_SHO3_GHOST_') === 0) {
            toDestroy.push(child);
        }
    });
    toDestroy.forEach(function(e) { try { e.destroy(); } catch(ex) {} });
    if (toDestroy.length) console.log('[SHO3.ghost] ' + toDestroy.length + ' verwaiste Ghost-Entities bereinigt');
    // Auch interne Caches leeren (neue Session = frische Entities)
    _ghostEntities = {};
    _ghostLoading  = {};
    _ghostMats     = {};
}

SHO3.ui.init = function() {
    if (SHO3.uiState._initialized) return;
    SHO3.uiState._initialized = true;
    SHO3.uiState._app = SHO3.ui._app;
    // Nicht document.querySelector('canvas'): bei mehreren Canvas (Loader, UI, …) ist das oft
    // nicht dieselbe Fläche wie app.graphicsDevice → massiver Pick-Versatz (Maus „daneben“).
    var c = null;
    try {
        var app0 = SHO3.ui._app;
        if (app0 && app0.graphicsDevice && app0.graphicsDevice.canvas) {
            c = app0.graphicsDevice.canvas;
        }
    } catch (eC) {}
    if (!c) {
        try { c = document.getElementById('application-canvas'); } catch (eId) {}
    }
    if (!c) {
        try { c = document.querySelector('canvas'); } catch (eQ) {}
    }
    SHO3.uiState.canvas = c;
    _removeLegacyCompassUI();
    // Alte Ghost-Entities aus vorherigen Sessions aufräumen (verhindert persistente grüne Entities)
    _ghostPurgeOrphans();
    var tries = 0;
    (function tryBuild() {
        _buildPalette();
        if (!document.getElementById('shg-palette') && tries++ < 20)
            setTimeout(tryBuild, 300);
    })();
    if (_useLegacyCompass()) _buildCompass();
    _buildUndoBtn(); // ↩ Undo-Button (unten rechts neben Kompass)
    _bindCanvas();
    console.log('[SHO3.ui v3.0] Stempel-System bereit');
};

// ── PlayCanvas Script ─────────────────────────────────────────────────────────

SHOpeningsUi.prototype.initialize = function() {
    SHO3.ui._app = this.app;
    console.log('[SHO3.ui] init v' + SHO3.uiVersion);
    setTimeout(function() { SHO3.ui.init(); }, 150);
};

SHOpeningsUi.prototype.update = function() {
    var cells = SHO3.uiState.hoveredCells;
    if (cells && cells.length) {
        var hit = SHO3.uiState.hovered;
        if (hit) {
            var mat;
            var hasStamp = SHO3.uiState.stampCat && SHO3.uiState.stampCat !== 'eraser';
            if (hit.isCorner) {
                mat = _getMat('corner', 0.55, 0.45, 0.20);
                cells.forEach(function(c) { if (c.entity && c.entity.enabled) _applyMatOnly(c, mat); });
            } else if (SHO3.uiState.stampCat === 'eraser') {
                var shg = hit.entity && hit.entity._shg;
                var ex = shg && SHO3.core && SHO3.core.findOpeningAtSlot(shg.face, shg.floor, shg.slot);
                mat = ex ? _getMat('red', 0.85, 0.18, 0.12) : _getMat('gray', 0.6, 0.6, 0.6);
                cells.forEach(function(c) { if (c.entity && c.entity.enabled) _applyMat(c, mat); });
            } else if (hasStamp) {
                // Stempel aktiv: Ghost-Entity ist bereits positioniert — nichts zu tun pro Frame
            } else {
                // Kein Stempel — kein Material-Eingriff, Cursor-Pointer als Feedback
            }
        }
    }
    if (_useLegacyCompass()) _updateCompass();
};

try {
    function _sho3I18nRefresh() { _undoUpdateBtn(); }
    document.addEventListener('snaphouse:languageChanged', _sho3I18nRefresh);
    document.addEventListener('sho-lang-changed', _sho3I18nRefresh);
} catch (eI18n) {}
