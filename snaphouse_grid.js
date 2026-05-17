// ============================================================================
// SnapHouse — GRID SYSTEM  v2.1
// PlayCanvas Script Name: "snapHouseGrid"
// Preload: ON  |  Camera Entity
//
// 1. Jede Wand bekommt beim Spawnen sofort eine Adresse {face, floor, slot}
//    → entity._shg  +  SHG.cells['south_0_7']
//
// 2. Nach dem Hausbau: visuelle Slot-Overlays (blaue Boxen + Gitterlinien)
//    + SHP._wallSlots für Regelprüfung
// ============================================================================
var SHGridScript = pc.createScript('snapHouseGrid');

// ── Globales Grid-Objekt ─────────────────────────────────────────────────────
window.SHG = {
    cells:    {},
    byEntity: [],
    ready:    false,
    _overlayEnts: [],
    _lastBuiltTop: 0,
    // SH-RESCUE: Signatur der Zellen-Keys — verhindert „fertig“-Return bei nachziehenden SHG.cells
    _lastOverlaySkipSig: ''
};

// ── Hilfsfunktionen ───────────────────────────────────────────────────────────

function shg_faceFromRy(ry) {
    var r = ((ry % 360) + 360) % 360;
    if (r === 0)   return 'south';
    if (r === 180) return 'north';
    if (r === 90)  return 'west';
    if (r === 270) return 'east';
    return null;
}

/** Etagen aus SHK, abgestimmt mit Panel/Konf (verhindert frühe Grid-Stops bei Mehrgeschoss). */
function shg_effectiveEtagen(shk) {
    if (!shk) return 1;
    var et = parseInt(shk._etagen, 10) || 1;
    try {
        if (window.SHO && SHO.konf && SHO.konf._etagen != null)
            et = parseInt(SHO.konf._etagen, 10) || et;
    } catch (eEt) {}
    return Math.max(1, et);
}

function shg_floorFromPy(py) {
    var k = window.SHK; if (!k) return 0;
    var floorY = k._sys === '200' ? 0.282 : 0.380;
    var wHA = { S: 2.1, M: 2.4, L: 2.7, XL: 3.0 };
    var etagen = shg_effectiveEtagen(k);
    var cumY = floorY;
    for (var f = 0; f < etagen; f++) {
        var h = wHA[(k._wallHArr && k._wallHArr[f]) || 'XL'] || 3.0;
        if (py < cumY + h + 0.05) return f;
        cumY += h + floorY;
    }
    return etagen - 1;
}

// SH-RESCUE: erwartete Wand-Zellen (ohne Dach) — Abgleich für stabiles Overlay nach Rebuild
function shg_countWallCells() {
    var n = 0;
    Object.keys(window.SHG.cells).forEach(function(k) {
        var c = window.SHG.cells[k];
        if (!c || !c.face) return;
        if (c.face === 'roof' || c.face.indexOf('roof-') === 0) return;
        n++;
    });
    return n;
}

function shg_expectedMinWallCells(shk) {
    if (!shk || typeof shk._wallTop_ref !== 'number') return 0;
    var wDx = shk._wDx_ref || 0.6;
    var nWallsX = shk._nWallsX_ref || Math.round((shk._totalW_ref || 4.8) / wDx);
    var END_W = shk._END_W_ref || 0.3182;
    var zFront = (typeof shk._zFront_ref === 'number') ? shk._zFront_ref : END_W;
    var zBack = (typeof shk._zBack_ref === 'number') ? shk._zBack_ref : ((shk._totalW_ref || 4.8) - END_W);
    var spanSlots = { XXXS: 4, XXS: 5, XS: 6, S: 7, M: 8, L: 9 };
    var nSide = spanSlots[shk._span] || Math.max(1, Math.round((zBack - zFront - 2 * END_W) / wDx));
    var etagen = shg_effectiveEtagen(shk);
    return etagen * (2 * nWallsX + 2 * nSide);
}

/** Umfangsslotzahl pro Vollgeschoss (N+S+W+E), analog zu shg_expectedMinWallCells / Etage. */
function shg_perimeterSlotsPerFloor(shk) {
    if (!shk) return 0;
    var wDx = shk._wDx_ref || 0.6;
    var nWallsX = shk._nWallsX_ref || Math.round((shk._totalW_ref || 4.8) / wDx);
    var END_W = shk._END_W_ref || 0.3182;
    var zFront = (typeof shk._zFront_ref === 'number') ? shk._zFront_ref : END_W;
    var zBack = (typeof shk._zBack_ref === 'number') ? shk._zBack_ref : ((shk._totalW_ref || 4.8) - END_W);
    var spanSlots = { XXXS: 4, XXS: 5, XS: 6, S: 7, M: 8, L: 9 };
    var nSide = spanSlots[shk._span] || Math.max(1, Math.round((zBack - zFront - 2 * END_W) / wDx));
    return 2 * nWallsX + 2 * nSide;
}

function shg_wallCellsPerFloor(shk) {
    var et = shg_effectiveEtagen(shk);
    var byF = {};
    for (var f = 0; f < et; f++) byF[f] = 0;
    Object.keys(window.SHG.cells).forEach(function(k) {
        var c = window.SHG.cells[k];
        if (!c || !c.face) return;
        if (c.face === 'roof' || (c.face && c.face.indexOf('roof-') === 0)) return;
        var fl = parseInt(c.floor, 10) || 0;
        if (fl >= 0 && fl < et) byF[fl] = (byF[fl] || 0) + 1;
    });
    return byF;
}

/** Ab 3 Geschossen: jedes Untergeschoss braucht genug Wandzellen, sonst „fertig“ zu früh → EG/1.OG nicht klickbar. */
function shg_lowerFullFloorsHaveWalls(shk) {
    var et = shg_effectiveEtagen(shk);
    if (et < 3) return true;
    if (!shk || typeof shk._wallTop_ref !== 'number') return false;
    var per = shg_perimeterSlotsPerFloor(shk);
    if (per <= 0) return true;
    var need = Math.max(4, Math.floor(per * 0.80));
    var byF = shg_wallCellsPerFloor(shk);
    for (var f = 0; f < et - 1; f++) {
        if ((byF[f] || 0) < need) return false;
    }
    return true;
}

// SH-RESCUE: Overlay nur überspringen wenn Top + Zellenmenge unverändert (nicht nur _wallTop_ref)
function shg_overlaySkipSignature(shk) {
    var keys = Object.keys(window.SHG.cells).sort();
    var et = shg_effectiveEtagen(shk);
    return String(shk._wallTop_ref) + '|' + et + '|' + keys.length + '|' + keys.join(',');
}

// SH-RESCUE: Beim ersten Rebuild nach Geometrieänderung können Spawn-Callbacks noch mit alten
// SHK-Referenzen laufen (z.B. alte _nWallsX_ref/_totalW_ref). Dann landen neue Nord/Süd-Wände
// auf falschen Slots (typisch weiterhin 0..7). Hier werden Wand-Cells nach Build-Ende mit den
// AKTUELLEN SHK-Werten neu adressiert, ohne Full-Rebuild der Szene.
function shg_reindexWallCellsWithCurrentRefs() {
    if (!window.SHG || !window.SHG.cells) return 0;
    var next = {};
    var moved = 0;
    Object.keys(window.SHG.cells).forEach(function(key) {
        var c = window.SHG.cells[key];
        if (!c || !c.entity) return;
        var face = c.face;
        if (face === 'roof' || (face && face.indexOf('roof-') === 0)) {
            next[key] = c; // Dach-Cells unverändert übernehmen
            return;
        }
        var nFace = shg_faceFromRy(c.ry);
        if (!nFace) nFace = face || 'south';
        var nFloor = shg_floorFromPy(c.py);
        var nSlot  = shg_slotFromPos(nFace, c.px, c.pz);
        var nKey   = nFace + '_' + nFloor + '_' + nSlot;

        if (key !== nKey) moved++;
        c.face = nFace; c.floor = nFloor; c.slot = nSlot; c.key = nKey;
        c.entity._shg = { face:nFace, floor:nFloor, slot:nSlot, key:nKey };
        next[nKey] = c; // letzter gewinnt (wie bisher), aber mit aktuellen Refs
    });
    window.SHG.cells = next;

    // byEntity-Index auf neue Keys bringen
    var by = [];
    Object.keys(next).forEach(function(k) {
        var c = next[k];
        if (c && c.entity) by.push({ entity:c.entity, key:k, posKey:c.posKey });
    });
    window.SHG.byEntity = by;
    return moved;
}

function shg_slotFromPos(face, px, pz) {
    var k = window.SHK; if (!k) return 0;
    var wDx     = k._wDx_ref     || 0.6;
    var xOff    = k._xOff_ref    || 0;
    var totW    = k._totalW_ref  || 4.8;
    var wcmMinX = (k._wcm_ref && k._wcm_ref.minX != null) ? k._wcm_ref.minX : 0;
    var endW    = k._END_W_ref   || 0.3182;
    // SH-RESCUE: konsistentes Runden an Slot-Grenzen (Nord/Süd numerisch robuster)
    function roundHalfUp(v) {
        return Math.floor(v + 0.5 + 1e-9);
    }
    // Slot-Nummerierung 0-indiziert (Modulzentren bei i*wDx + wDx/2)
    var s;
    if (face === 'south') s = roundHalfUp((px - (xOff - wcmMinX) - wDx * 0.5) / wDx);
    else if (face === 'north') s = roundHalfUp((xOff + totW - wcmMinX - px - wDx * 0.5) / wDx);
    else if (face === 'east' || face === 'west') s = roundHalfUp((pz - endW - wDx * 0.5) / wDx);
    else return 0;
    return Math.max(0, s);
}

window.SHG_register = function(entity, px, py, pz, ry, isCorner) {
    // posKey — identisch zu konfigurator_ui.js Formel
    var posKey = Math.round(px*1000)+'_'+Math.round(py*1000)+'_'+Math.round(pz*1000);

    // wallReg IMMER befüllen (für openMap-Kompatibilität)
    if (window.SHO && Array.isArray(SHO.wallReg)) {
        SHO.wallReg.push({ posKey:posKey, entity:entity, px:px, py:py, pz:pz,
                           ry:ry, isCorner:!!isCorner });
    }

    if (isCorner) return; // Corner: wallReg ja, Grid nein

    // Adresse: direkt von entity._shg (gesetzt von konfigurator.js) — exakt, kein Rechnen
    // Fallback: aus Position berechnen (für ältere konfigurator-Versionen)
    var face, floor, slot;
    if (entity._shg) {
        face  = entity._shg.face;
        floor = entity._shg.floor;
        slot  = entity._shg.slot;
        // Nach Längenänderung können gecachte _shg-Slots noch zur alten Hauslänge gehören.
        // Aktuelle SHK-Referenzen sind zuverlässiger für frisch gespawnte Wände.
        var cf = shg_faceFromRy(ry);
        if (cf) {
            var cfl = shg_floorFromPy(py);
            var csl = shg_slotFromPos(cf, px, pz);
            if (cf !== face || cfl !== floor || csl !== slot) {
                face = cf; floor = cfl; slot = csl;
            }
        }
    } else {
        face  = shg_faceFromRy(ry);
        if (!face) return;
        floor = shg_floorFromPy(py);
        slot  = shg_slotFromPos(face, px, pz);
    }

    var key  = face + '_' + floor + '_' + slot;
    // SH-RESCUE: Nach Geometrie-Erweiterung (z.B. Nordwand 8→18) können alte _shg-Slots
    // kurzzeitig kollidieren (mehrere Entities auf gleichem key). Dann würden neue Segmente
    // im Picker/Openings fehlen bis zum nächsten Build. Bei Kollision berechnen wir die
    // Adresse aus aktueller Position neu und verwenden diese.
    var prev = window.SHG.cells[key];
    if (prev && prev.entity !== entity) {
        var calcFace = shg_faceFromRy(ry);
        if (calcFace) {
            var calcFloor = shg_floorFromPy(py);
            var calcSlot  = shg_slotFromPos(calcFace, px, pz);
            var calcKey   = calcFace + '_' + calcFloor + '_' + calcSlot;
            if (!window.SHG.cells[calcKey] || window.SHG.cells[calcKey].entity === entity) {
                face = calcFace; floor = calcFloor; slot = calcSlot; key = calcKey;
            }
        }
    }
    var cell = { key:key, entity:entity, face:face, floor:floor, slot:slot,
                 px:px, py:py, pz:pz, ry:ry, posKey:posKey, isCorner:false };

    window.SHG.cells[key] = cell;
    window.SHG.byEntity.push({ entity:entity, key:key, posKey:posKey });
    // SH-RESCUE: _shg immer auf finale Grid-Adresse synchronisieren (auch bei Kollisionen)
    entity._shg = { face:face, floor:floor, slot:slot, key:key };
};

// ── Grid + Overlays leeren ────────────────────────────────────────────────────

window.SHG_clear = function() {
    window.SHG._overlayEnts.forEach(function(e) {
        try { e.destroy(); } catch(ex) {}
    });
    window.SHG.cells       = {};
    window.SHG.byEntity    = [];
    window.SHG.ready       = false;
    window.SHG._overlayEnts= [];
    window.SHG._lastBuiltTop = 0;
    window.SHG._lastOverlaySkipSig = ''; // SH-RESCUE: Overlay nach Clear neu bewerten
    if (window.SHO) window.SHO.wallReg = [];
    if (window.SHP) window.SHP._wallSlots = {};
    // Logische Wände leeren → werden nach Rebuild neu aufgebaut
    if (window.SHO3 && SHO3.state) SHO3.state.walls = {};
    console.log('[SHG] Grid geleert');
};

// ── Visuelle Slot-Overlays aufbauen ──────────────────────────────────────────
// Blaue transparente Boxen + Gitterlinien auf jeder Wandseite
// Füllt auch SHP._wallSlots für Regelprüfung

window.SHG_buildOverlays = function() {
    var shk = window.SHK;
    if (!shk || !shk._wallTop_ref) { console.warn('[SHG] SHK nicht bereit'); return; }

    // SH-RESCUE: nicht nur _wallTop_ref — wenn SHG.cells nachwachsen, muss _wallSlots neu aus Zellen kommen
    var skipSig = shg_overlaySkipSignature(shk);
    if (window.SHG._lastBuiltTop === shk._wallTop_ref &&
        window.SHG._overlayEnts.length > 0 &&
        window.SHG._lastOverlaySkipSig === skipSig) {
        return;
    }
    window.SHG._lastBuiltTop = shk._wallTop_ref;
    window.SHG._lastOverlaySkipSig = skipSig;

    // Alte Overlays entfernen
    window.SHG._overlayEnts.forEach(function(e){ try{e.destroy();}catch(ex){} });
    window.SHG._overlayEnts = [];

    // SHP._wallSlots direkt aus SHG.cells ableiten — keine parallele Berechnung mehr
    if (!window.SHP) window.SHP = {};
    window.SHP._wallSlots = {};
    Object.keys(window.SHG.cells).forEach(function(key) {
        var cell = window.SHG.cells[key];
        window.SHP._wallSlots[key] = {
            wall: cell.face, etage: cell.floor, slot: cell.slot,
            px: cell.px, py: cell.py, pz: cell.pz,
            entity: cell.entity, occupied: false
        };
    });

    // Overlay-Entities (blaue Boxen + Gitterlinien)
    if (!window.SHP.entities) window.SHP.entities = [];

    // Konstanten
    var xOff    = shk._xOff_ref   || 0;
    var totalW  = shk._totalW_ref  || 4.8;
    var END_W   = shk._END_W_ref   || 0.3182;
    var wDx     = shk._wDx_ref     || 0.6;
    var nWallsX = shk._nWallsX_ref || Math.round(totalW / wDx);
    var wcmMinX = (shk._wcm_ref && shk._wcm_ref.minX != null) ? shk._wcm_ref.minX : 0;
    var zFront  = (typeof shk._zFront_ref === 'number') ? shk._zFront_ref : END_W;
    var zBack   = (typeof shk._zBack_ref  === 'number') ? shk._zBack_ref  : (totalW - END_W);
    var wallHArr= shk._wallHArr || ['XL'];
    var etagen  = shg_effectiveEtagen(shk);
    var FLOOR_Y = shk._sys === '200' ? 0.282 : 0.380;
    var wHA     = { S: 2.1, M: 2.4, L: 2.7, XL: 3.0 };

    // Materialien — Overlay-Boxen UNSICHTBAR
    // Das Ampel-System (grün/orange/rot) wird direkt auf die GLB-Wand-Entities angewendet
    var matSkel = new pc.StandardMaterial();
    matSkel.diffuse   = new pc.Color(0.4, 0.65, 1.0);
    matSkel.opacity   = 0.0;
    matSkel.blendType = pc.BLEND_NORMAL;
    matSkel.depthWrite = false;
    matSkel.depthTest  = false;
    matSkel.cull       = pc.CULLFACE_NONE;
    matSkel.update();

    var matGrid = new pc.StandardMaterial();
    matGrid.diffuse   = new pc.Color(0.2, 0.4, 0.6);
    matGrid.opacity   = 0.0;
    matGrid.blendType = pc.BLEND_NORMAL;
    matGrid.depthWrite = false;
    matGrid.depthTest  = false;
    matGrid.cull       = pc.CULLFACE_NONE;
    matGrid.update();

    var ents = window.SHG._overlayEnts;
    var app  = shk.app;

    function mkBox(name, px, py, pz, sx, sy, sz, mat) {
        var e = new pc.Entity('SHP_' + name); // SHP_ prefix → materials.js überspringt
        e.addComponent('render', { type: 'box' });
        e.render.meshInstances[0].material = mat;
        e.setLocalScale(sx, sy, sz);
        e.setPosition(px, py, pz);
        app.root.addChild(e);
        ents.push(e);
        return e;
    }

    var cumY = FLOOR_Y;
    for (var et = 0; et < etagen; et++) {
        var wallH    = wHA[wallHArr[et] || 'XL'] || 3.0;
        var wallMidY = cumY + wallH / 2;

        // ── South ──
        for (var i = 0; i < nWallsX; i++) {
            var px = xOff - wcmMinX + i * wDx + wDx / 2;
            mkBox('SHGov_S_'+et+'_'+i, px, wallMidY, zFront-0.010, wDx-0.005, wallH, 0.030, matSkel);
        }
        for (var i = 0; i <= nWallsX; i++) mkBox('SHGgl_S_'+et+'_'+i, xOff-wcmMinX+i*wDx, wallMidY, zFront-0.025, 0.016, wallH, 0.016, matGrid);
        if (et > 0) mkBox('SHGhl_S_'+et, xOff-wcmMinX+(nWallsX*wDx)/2, cumY, zFront-0.025, nWallsX*wDx+0.02, 0.016, 0.016, matGrid);

        // ── North ──
        for (var i = 0; i < nWallsX; i++) {
            var px2 = xOff + totalW - wcmMinX - i * wDx - wDx / 2;
            mkBox('SHGov_N_'+et+'_'+i, px2, wallMidY, zBack+END_W+0.010, wDx-0.005, wallH, 0.030, matSkel);
        }
        for (var i = 0; i <= nWallsX; i++) mkBox('SHGgl_N_'+et+'_'+i, xOff-wcmMinX+i*wDx, wallMidY, zBack+END_W+0.025, 0.016, wallH, 0.016, matGrid);
        if (et > 0) mkBox('SHGhl_N_'+et, xOff-wcmMinX+(nWallsX*wDx)/2, cumY, zBack+END_W+0.025, nWallsX*wDx+0.02, 0.016, 0.016, matGrid);

        // ── West + East ──
        if (zBack > zFront) {
            var spanSlots = { XXXS:4, XXS:5, XS:6, S:7, M:8, L:9 };
            var nSide  = spanSlots[shk._span] || Math.max(1, Math.round((zBack - zFront - 2 * END_W) / wDx));
            var pzStart = (zFront < END_W * 0.5) ? (zFront + END_W) : zFront;
            var xWest  = xOff - END_W;
            var xEast  = xOff + totalW + END_W;

            for (var i = 0; i < nSide; i++) {
                var pz3 = pzStart + i * wDx + wDx / 2;
                mkBox('SHGov_W_'+et+'_'+i, xWest-0.010, wallMidY, pz3, 0.030, wallH, wDx-0.005, matSkel);
                mkBox('SHGov_E_'+et+'_'+i, xEast+0.010, wallMidY, pz3, 0.030, wallH, wDx-0.005, matSkel);
            }
            for (var i = 0; i <= nSide; i++) {
                var lz2 = pzStart + i * wDx;
                mkBox('SHGgl_W_'+et+'_'+i, xWest-0.025, wallMidY, lz2, 0.016, wallH, 0.016, matGrid);
                mkBox('SHGgl_E_'+et+'_'+i, xEast+0.025, wallMidY, lz2, 0.016, wallH, 0.016, matGrid);
            }
        }

        cumY += wallH + FLOOR_Y;
    }

    // ── HTML Seiten-Labels ────────────────────────────────────────────────────
    // Zeigt SOUTH/NORTH/WEST/EAST als farbige Badges im 3D-Canvas via CSS-Overlay
    _buildSideLabels();

    // SH-RESCUE: NIEMALS SHO3_buildModuleSlots überschreiben — zerstört den Wrapper (_orig + Overlays) in initialize()
    window.SHP._entities = ents;

    // Logische Wände neu aufbauen (jetzt wo SHP._wallSlots korrekte Daten hat)
    if (window.SHO3 && SHO3.core && SHO3.core.rebuildAllLogicalWalls) {
        SHO3.core.rebuildAllLogicalWalls();
    }

    var cnt = Object.keys(window.SHP._wallSlots).length;
    console.log('[SHG v3.0] Overlays + Slots gebaut: ' + cnt +
        ' | Grid: ' + Object.keys(window.SHG.cells).length);

    // Dachzellen je nach Dachtyp aufbauen
    if (window.SHK && window.SHK._roofType === 'flat10') {
        setTimeout(window.SHG_buildRoofCells, 250);
    } else if (window.SHK && window.SHK._roofType === 'saddle') {
        setTimeout(window.SHG_buildSaddleRoofCells, 300);
    }
};

// ── Seiten-Labels deaktiviert — Kompass übernimmt die Orientierung ───────────
var _labelData = [];
function _buildSideLabels() {
    var old = document.getElementById('shg-labels'); if (old) old.remove();
    _labelData = [];
}
function _updateLabels() {} // Kompass ist in openings_ui.js
window.SHG_getRange = function(face, floor, slotStart, slotCount) {
    var out = [];
    for (var i = 0; i < slotCount; i++) {
        var cell = window.SHG.cells[face + '_' + floor + '_' + (slotStart + i)];
        if (cell) out.push(cell);
    }
    return out;
};

window.SHG_anchor = function(face, floor, slotStart, slotCount) {
    var cells = window.SHG_getRange(face, floor, slotStart, slotCount);
    if (!cells.length) return null;
    var k   = window.SHK;
    var wDx = (k && k._wDx_ref) ? k._wDx_ref : 0.6;
    var ryMap = { south: 180, north: 0, east: 90, west: 270 };

    // py: echter Boden-Y der Etage (nicht cell.py = Wand-Pivot-Y)
    var FLOOR_Y = (k && k._sys === '200') ? 0.282 : 0.380;
    var wHA_f   = { S: 2.1, M: 2.4, L: 2.7, XL: 3.0 };
    var cumY    = FLOOR_Y;
    for (var fi = 0; fi < floor; fi++) {
        var hk = (k && k._wallHArr && k._wallHArr[fi]) || 'XL';
        cumY += (wHA_f[hk] || 3.0) + FLOOR_Y;
    }

    var pxVals = cells.map(function(c){ return c.px; });
    var pzVals = cells.map(function(c){ return c.pz; });
    var maxPx  = Math.max.apply(null, pxVals);
    var minPx  = Math.min.apply(null, pxVals);
    var minPz  = Math.min.apply(null, pzVals);
    var maxPz  = Math.max.apply(null, pzVals);
    var px, pz;

    // East: xEast zurück (Rückabwicklung — cells[0].px hatte es verschlechtert)
    // West: cells[0].px testen (entity-pivot liegt direkt an der Wandfläche)
    var xOff  = (k && k._xOff_ref)   || 0;
    var totW  = (k && k._totalW_ref) || 4.8;
    var endW  = (k && k._END_W_ref)  || 0.3182;
    var xEast = xOff + totW + endW;

    if      (face === 'south') { px = maxPx + wDx;       pz = cells[0].pz;   }
    else if (face === 'north') { px = minPx - wDx;       pz = cells[0].pz;   }
    else if (face === 'east')  { px = xEast;              pz = maxPz + 0.6;   }
    else if (face === 'roof')  {
        // Skylight auf Pultdach: Mittelpunkt X, echter Dachziegel-Y (nicht Overlay-Y)
        px = (maxPx + minPx) / 2;
        var realTileY = cells[0]._roofTile ? cells[0]._roofTile.getPosition().y : cells[0].py;
        var roofRy = (k && k._gefalle === 'hinten') ? 180 : 0;
        return { px: px, py: realTileY, pz: cells[0].pz, ry: roofRy };
    }
    else if (face === 'roof-front' || face === 'roof-back') {
        // Skylight auf Satteldach: Mittelpunkt X, echter Dachziegel-Y und -Z
        px = (maxPx + minPx) / 2;
        var tile    = cells[0]._roofTile;
        var realTileY  = tile ? tile.getPosition().y : cells[0].py;
        var realTilePz = tile ? tile.getPosition().z : cells[0].pz;

        // WICHTIG: KEIN getEulerAngles() verwenden!
        // Bei rx=270° herrscht Gimbal-Lock → ea.y ist korrumpiert.
        // Die Cells speichern bereits den richtigen Wert:
        //   roof-front → ry:270 (pL: setEulerAngles(270,270,0))
        //   roof-back  → ry:90  (pR: setEulerAngles(270,90,0))
        var ry = (cells[0].ry !== undefined) ? cells[0].ry
               : (face === 'roof-front' ? 270 : 90);

        return { px: px, py: realTileY, pz: realTilePz, ry: ry };
    }
    else                       { px = cells[0].px;        pz = minPz - 0.6;   }

    return { px: px, py: cumY, pz: pz, ry: ryMap[face] || 0 };
};

// ── Dachzellen für Pultdach-Skylight ─────────────────────────────────────────
// Scannt k._entities nach Pultdach-Dachziegeln (flat10) und trägt sie in
// SHG.cells mit face='roof' ein — danach funktioniert Ampel + Platzierung
// automatisch wie bei Wänden.

window.SHG_buildRoofCells = function() {
    var k = window.SHK;
    if (!k || k._roofType !== 'flat10' || !k._entities) return;

    var wDx     = k._wDx_ref    || 0.6;
    var xOff    = k._xOff_ref   || 0;
    var wcmMinX = (k._wcm_ref && k._wcm_ref.minX != null) ? k._wcm_ref.minX : 0;
    var totalW  = k._totalW_ref  || 4.8;
    var endW    = k._END_W_ref   || 0.3182;
    var zFront  = (typeof k._zFront_ref === 'number') ? k._zFront_ref : endW;
    var zBack   = (typeof k._zBack_ref  === 'number') ? k._zBack_ref  : (totalW - endW);
    var etagen  = shg_effectiveEtagen(k);
    var rf      = etagen - 1;
    var app     = k.app;
    var added   = 0;

    // Span-Tiefe in Z (Gebäudetiefe von Außenkante zu Außenkante)
    var spanZ   = zBack - zFront + 2 * endW;
    var spanMidZ = (zFront + zBack) / 2;

    // Overlay-Material (unsichtbar wie Wand-Overlays — SHP_ Prefix schützt vor materials.js)
    var matRoof = new pc.StandardMaterial();
    matRoof.diffuse   = new pc.Color(0.55, 0.25, 0.75);
    matRoof.opacity   = 0.0;
    matRoof.blendType = pc.BLEND_NORMAL;
    matRoof.depthWrite = false;
    matRoof.depthTest  = false;
    matRoof.cull       = pc.CULLFACE_NONE;
    matRoof.update();

    // Alte Dach-Overlays entfernen
    Object.keys(window.SHG.cells).forEach(function(key) {
        if (key.indexOf('roof_') === 0) {
            var cell = window.SHG.cells[key];
            if (cell && cell.entity && cell.entity.name &&
                cell.entity.name.indexOf('SHP_') === 0) {
                try { cell.entity.destroy(); } catch(ex) {}
            }
            delete window.SHG.cells[key];
            if (window.SHP && window.SHP._wallSlots) delete window.SHP._wallSlots[key];
        }
    });

    // Dachziegel scannen → Overlay-Panel darüber erstellen
    k._entities.forEach(function(e) {
        if (!e || !e.name) return;
        var nm = e.name.toUpperCase();
        if (nm.indexOf('ROOF') === -1 || nm.indexOf('SKYLIGHT') !== -1) return;
        if (nm.indexOf('10') === -1) return;   // nur flat10

        var pos  = e.getPosition();
        var px   = pos.x, py = pos.y, pz = pos.z;
        var slot = Math.round((px - (xOff - wcmMinX)) / wDx);
        var key  = 'roof_' + rf + '_' + slot;
        if (window.SHG.cells[key]) return;

        // Overlay-Entity: dünne Box ÜBER dem Dachziegel (SHP_ → materials.js überspringt)
        // py + 0.3m damit es über der geneigten Fläche liegt und sichtbar ist
        var ovY  = py + 0.3;
        var ovPz = spanMidZ;

        var ov = new pc.Entity('SHP_RoofOv_' + rf + '_' + slot);
        ov.addComponent('render', { type: 'box' });
        ov.render.meshInstances[0].material = matRoof;
        ov.setLocalScale(wDx - 0.02, 0.5, spanZ - 0.04);
        ov.setPosition(px, ovY, ovPz);
        app.root.addChild(ov);
        window.SHG._overlayEnts.push(ov);

        var posKey = Math.round(px*1000)+'_'+Math.round(ovY*1000)+'_'+Math.round(ovPz*1000);
        ov._shg = { face:'roof', floor:rf, slot:slot, key:key };
        // Referenz auf echten Dachziegel speichern (für disable beim Skylight-Einbau)
        ov._roofTile = e;

        var cell = { key:key, entity:ov, face:'roof', floor:rf, slot:slot,
                     px:px, py:ovY, pz:ovPz, ry:0, posKey:posKey, isCorner:false,
                     _roofTile:e };
        window.SHG.cells[key] = cell;
        window.SHG.byEntity.push({ entity:ov, key:key, posKey:posKey });

        if (window.SHP && window.SHP._wallSlots) {
            window.SHP._wallSlots[key] = {
                wall:'roof', etage:rf, slot:slot,
                px:px, py:ovY, pz:ovPz, entity:ov, occupied:false
            };
        }
        added++;
    });

    if (added > 0 && window.SHO3 && SHO3.core && SHO3.core.rebuildLogicalWall) {
        SHO3.core.rebuildLogicalWall('roof', rf);
    }
    if (added > 0 && window.SHO3 && SHO3.core && typeof SHO3.core.rebuildAllLogicalWalls === 'function') {
        try { SHO3.core.rebuildAllLogicalWalls(); } catch (eRf) {}
    }
    console.log('[SHG] Dach-Overlays (flat10) erstellt: ' + added);
    if (added > 0 && window.SH_emit) window.SH_emit('shg:roofcells:ready');
};

// ── Dachzellen für Satteldach-Skylight ───────────────────────────────────────
// Scannt k._pL (Vorderhang) und k._pR (Rückhang) nach Dachziegeln und trägt
// sie als face='roof-front' / face='roof-back' in SHG.cells ein.
// Dadurch funktioniert Ampel-Hover und Skylight-Platzierung genauso wie bei Wänden.

window.SHG_buildSaddleRoofCells = function(attempt) {
    attempt = attempt || 0;
    var k = window.SHK;
    if (!k || k._roofType !== 'saddle') return;

    // pL/pR noch nicht da → retry
    if (!k._pL || !k._pR) {
        if (attempt < 20) setTimeout(function(){ window.SHG_buildSaddleRoofCells(attempt+1); }, 200);
        return;
    }
    // Tiles noch nicht instantiiert → retry (passiert bei großen GLBs Span L/M)
    var frontKids = k._pL.children || [];
    var backKids  = k._pR.children || [];
    if (frontKids.length === 0 || backKids.length === 0) {
        if (attempt < 20) setTimeout(function(){ window.SHG_buildSaddleRoofCells(attempt+1); }, 200);
        else console.warn('[SHG] Satteldach: pL/pR children nach 20 Versuchen noch leer!');
        return;
    }

    var wDx     = k._wDx_ref    || 0.6;
    var xOff    = k._xOff_ref   || 0;
    var wcmMinX = (k._wcm_ref && k._wcm_ref.minX != null) ? k._wcm_ref.minX : 0;
    var totalW  = k._totalW_ref  || 4.8;
    var etagen  = shg_effectiveEtagen(k);
    var rf      = etagen - 1;
    var nWallsX = k._nWallsX_ref || Math.round(totalW / wDx);
    var added   = 0;

    // Alte Einträge bereinigen (falls Funktion mehrfach aufgerufen wird)
    ['roof-front', 'roof-back'].forEach(function(face) {
        Object.keys(window.SHG.cells).forEach(function(key) {
            if (window.SHG.cells[key] && window.SHG.cells[key].face === face) {
                for (var i = window.SHG.byEntity.length - 1; i >= 0; i--) {
                    if (window.SHG.byEntity[i].key === key)
                        window.SHG.byEntity.splice(i, 1);
                }
                delete window.SHG.cells[key];
                if (window.SHP && window.SHP._wallSlots) delete window.SHP._wallSlots[key];
            }
        });
    });

    // ── Vorderhang (pL): face = 'roof-front' ─────────────────────────────────
    frontKids.forEach(function(e, ri) {
        if (!e) return;
        var pos  = e.getPosition();
        var px   = pos.x;
        var slot = Math.round((px - (xOff - wcmMinX)) / wDx);
        var key  = 'roof-front_' + rf + '_' + slot;
        if (window.SHG.cells[key]) return;

        e._shg = { face:'roof-front', floor:rf, slot:slot, key:key };

        var posKey = Math.round(pos.x*1000)+'_'+Math.round(pos.y*1000)+'_'+Math.round(pos.z*1000);
        var cell = { key:key, entity:e, face:'roof-front', floor:rf, slot:slot,
                     px:pos.x, py:pos.y, pz:pos.z, ry:270,
                     posKey:posKey, isCorner:false, _roofTile:e };
        window.SHG.cells[key]   = cell;
        window.SHG.byEntity.push({ entity:e, key:key, posKey:posKey });

        if (window.SHP && window.SHP._wallSlots) {
            window.SHP._wallSlots[key] = {
                wall:'roof-front', etage:rf, slot:slot,
                px:pos.x, py:pos.y, pz:pos.z, entity:e, occupied:false
            };
        }
        added++;
    });

    // ── Rückhang (pR): face = 'roof-back' ────────────────────────────────────
    backKids.forEach(function(e, ri) {
        if (!e) return;
        var pos  = e.getPosition();
        var px   = pos.x;
        var slot = nWallsX - 1 - ri;
        if (slot < 0) slot = 0;
        var key  = 'roof-back_' + rf + '_' + slot;
        if (window.SHG.cells[key]) return;

        e._shg = { face:'roof-back', floor:rf, slot:slot, key:key };

        var posKey = Math.round(pos.x*1000)+'_'+Math.round(pos.y*1000)+'_'+Math.round(pos.z*1000);
        var cell = { key:key, entity:e, face:'roof-back', floor:rf, slot:slot,
                     px:pos.x, py:pos.y, pz:pos.z, ry:90,
                     posKey:posKey, isCorner:false, _roofTile:e };
        window.SHG.cells[key]   = cell;
        window.SHG.byEntity.push({ entity:e, key:key, posKey:posKey });

        if (window.SHP && window.SHP._wallSlots) {
            window.SHP._wallSlots[key] = {
                wall:'roof-back', etage:rf, slot:slot,
                px:pos.x, py:pos.y, pz:pos.z, entity:e, occupied:false
            };
        }
        added++;
    });

    if (added > 0) {
        if (window.SHO3 && SHO3.core && SHO3.core.rebuildLogicalWall) {
            SHO3.core.rebuildLogicalWall('roof-front', rf);
            SHO3.core.rebuildLogicalWall('roof-back', rf);
        }
        if (window.SHO3 && SHO3.core && typeof SHO3.core.rebuildAllLogicalWalls === 'function') {
            try { SHO3.core.rebuildAllLogicalWalls(); } catch (eSdl) {}
        }
        console.log('[SHG] Satteldach: ' + added + ' Cells (Versuch '+attempt+')');
        if (window.SH_emit) window.SH_emit('shg:roofcells:ready');
    } else {
        // added=0 obwohl Kinder da → sofort retry (Positionsdaten fehlen noch)
        if (attempt < 20) setTimeout(function(){ window.SHG_buildSaddleRoofCells(attempt+1); }, 200);
    }
};

// ── SHM_onSpawn hooken ────────────────────────────────────────────────────────

var _origSHMOnSpawn = null;
function shg_hookOnSpawn() {
    if (_origSHMOnSpawn) return;
    // SHM_onSpawn könnte noch nicht gesetzt sein — leere Funktion als Fallback
    _origSHMOnSpawn = function(){};
    window.SHM_onSpawn = function(entity, colorKey, rx, ry, px, py, pz) {
        // Wand oder Corner ins Grid registrieren (Grid befüllt auch wallReg)
        if (colorKey === 'wall' || colorKey === 'corner') {
            window.SHG_register(entity, px, py, pz, ry, colorKey === 'corner');
        }
    };
    console.log('[SHG v1.3] SHM_onSpawn → einzige Quelle');
}

// ── PlayCanvas Script ─────────────────────────────────────────────────────────

SHGridScript.prototype.initialize = function() {
    console.log('[SHG v1.2] init');
    shg_hookOnSpawn();
    // Hook setzen — aber nur einmal, sonst entstehen rekursive Mehrfach-Wrapper.
    if(!window.__SHG_SLOTS_HOOKED__){
        var _orig = (typeof window.SHO3_buildModuleSlots === 'function') ? window.SHO3_buildModuleSlots : null;
        window.SHO3_buildModuleSlots = function() {
            if (_orig) { try { _orig(); } catch(ex) {} }
            window.SHG_buildOverlays();
        };
        window.__SHG_SLOTS_HOOKED__ = true;
        console.log('[SHG v1.2] SHO3_buildModuleSlots gehooked');
    } else {
        console.log('[SHG v1.2] SHO3_buildModuleSlots Hook bereits aktiv');
    }
    window.SHG.ready = true;
};

SHGridScript._wasBuilding = false;
SHGridScript._roofCheckTimer = 0;
SHGridScript._overlayBuildToken = 0;

// SH-RESCUE: kein festes 350ms — Wand-GLBs kommen tröpfchenweise; warten bis Zellzahl stabil (oder Timeout)
function shg_scheduleOverlayBuildAfterRebuild() {
    SHGridScript._overlayBuildToken++;
    var token = SHGridScript._overlayBuildToken;
    var attempts = 0;
    var maxAttempts = 50;
    var lastWall = -1;
    var stableTicks = 0;

    function tryBuild() {
        if (token !== SHGridScript._overlayBuildToken) return;
        var k = window.SHK;
        if (!k || k._building) return;

        attempts++;
        var wallCnt = shg_countWallCells();
        var minWall = shg_expectedMinWallCells(k);
        var etNow = shg_effectiveEtagen(k);
        var minRatio = (etNow >= 3) ? 0.97 : 0.94;
        var wallOk = (minWall <= 0) || (wallCnt >= minWall * minRatio);
        var floorsOk = shg_lowerFullFloorsHaveWalls(k);

        if (wallCnt > 0 && wallCnt === lastWall && wallOk && floorsOk) stableTicks++;
        else stableTicks = 0;
        lastWall = wallCnt;

        function shg_finishOverlays(label, builtWallCnt) {
            var moved = shg_reindexWallCellsWithCurrentRefs();
            if (moved > 0) console.log('[SHG] SH-RESCUE Reindex' + (label ? ' (' + label + ')' : '') + ': ' + moved + ' Wand-Cells neu adressiert');
            window.SHG_buildOverlays();
            window.SHG.ready = true;
            console.log('[SHG] Bereit' + (label ? ' ' + label : '') + ' — ' + builtWallCnt + ' Wand-Cells (min ~' + minWall + '), gesamt ' +
                Object.keys(window.SHG.cells).length);
            if (window.SH_emit) window.SH_emit('shg:overlays:ready');
            if (window.SHO3 && SHO3.core && typeof SHO3.core.rebuildAllLogicalWalls === 'function') {
                try { SHO3.core.rebuildAllLogicalWalls(); } catch (eLw) {}
            }
            if (window.SHO3 && SHO3.ui && typeof SHO3.ui._pickSmartReset === 'function') {
                try { SHO3.ui._pickSmartReset(); } catch (ePick) {}
            } else if (window._tagCellEntities) {
                try { window._tagCellEntities(); } catch (eTag) {}
            }
            var _lastNachzugWall = builtWallCnt;
            function shg_nachzugPass(delayMs, passLabel) {
                setTimeout(function () {
                    if (token !== SHGridScript._overlayBuildToken) return;
                    var k2 = window.SHK;
                    if (!k2 || k2._building) return;
                    var nowW = shg_countWallCells();
                    var min2 = shg_expectedMinWallCells(k2);
                    var under = (min2 > 0 && nowW < min2 * 0.92);
                    var floorsBad = !shg_lowerFullFloorsHaveWalls(k2);
                    if (nowW > _lastNachzugWall || under || floorsBad) {
                        var prev = _lastNachzugWall;
                        _lastNachzugWall = nowW;
                        shg_reindexWallCellsWithCurrentRefs();
                        window.SHG_buildOverlays();
                        console.log('[SHG] Nachzug' + (passLabel || '') + ': Wand-Cells ' + prev + ' → ' + nowW +
                            (under ? ' (unter Min)' : '') + (floorsBad ? ' (Untergeschosse)' : ''));
                        if (window.SHO3 && SHO3.core && typeof SHO3.core.rebuildAllLogicalWalls === 'function') {
                            try { SHO3.core.rebuildAllLogicalWalls(); } catch (eLw2) {}
                        }
                        if (window.SHO3 && SHO3.ui && typeof SHO3.ui._pickSmartReset === 'function') {
                            try { SHO3.ui._pickSmartReset(); } catch (ePick2) {}
                        } else if (window._tagCellEntities) {
                            try { window._tagCellEntities(); } catch (eTag2) {}
                        }
                        if (window.SH_emit) window.SH_emit('shg:overlays:ready');
                    }
                }, delayMs);
            }
            shg_nachzugPass(420, '');
            shg_nachzugPass(950, ' 2');
            shg_nachzugPass(1700, ' 3');
        }

        var needStable = (etNow >= 3) ? 4 : 3;
        if (wallCnt > 0 && stableTicks >= needStable) {
            shg_finishOverlays('(stabil)', wallCnt);
            return;
        }

        if (attempts >= maxAttempts) {
            shg_finishOverlays('(Timeout-Fallback)', wallCnt);
            return;
        }

        setTimeout(tryBuild, 100);
    }

    setTimeout(tryBuild, 100);
}

SHGridScript.prototype.update = function() {
    var k = window.SHK; if (!k) return;
    var isBuilding = !!k._building;

    if (isBuilding && !SHGridScript._wasBuilding) {
        window.SHG_clear();
        SHGridScript._roofCheckTimer = 0;
    }

    if (!isBuilding && SHGridScript._wasBuilding) {
        shg_scheduleOverlayBuildAfterRebuild();
        SHGridScript._roofCheckTimer = 0;
    }

    SHGridScript._wasBuilding = isBuilding;

    // Fallback-Check: Haus gebaut aber Dach-Cells fehlen noch
    // Prüft alle 60 Frames (~1s) ob Dach-Cells vorhanden — für bis zu 20 Sekunden
    if (!isBuilding && k._wallTop_ref && k._roofType === 'saddle') {
        SHGridScript._roofCheckTimer = (SHGridScript._roofCheckTimer || 0) + 1;
        var t = SHGridScript._roofCheckTimer;
        // Prüfe bei Frame 30, 60, 120, 180... (häufiger am Anfang)
        var shouldCheck = (t === 30 || t === 60 || (t > 60 && t % 60 === 0 && t < 1200));
        if (shouldCheck) {
            var hasRoof = Object.keys(window.SHG.cells).some(function(key) {
                return key.indexOf('roof-front') === 0 || key.indexOf('roof-back') === 0;
            });
            if (!hasRoof) {
                console.log('[SHG] Fallback t='+t+': Dach-Cells fehlen → retry');
                window.SHG_buildSaddleRoofCells(0);
            }
        }
    }

    // Labels jedes Frame aktualisieren (folgen der Kamera)
    _updateLabels();
};

