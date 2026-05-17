// ============================================================================
// SnapHouse — OPENINGS APPLY v1.3
// v1.1: rx=-90 für GLB-Rotation; getWallEntitySlotIndex direkte Formel statt Distance-Matching
// v1.5: Dach/Flachdach — Subtree enabled + SHG-Zellen-Range (Overlay vs. _roofTile, Nord/Rückhang)
// PlayCanvas Script Name: "snapHouseOpeningsApply"
// ============================================================================
var SHOpeningsApply = pc.createScript('snapHouseOpeningsApply');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;

SHO3.applyVersion = '1.6';
console.log('[SHO3.apply] VERSION 1.5 — Dachziegel: Subtree + Zellen-Range (Skylight sichtbar)');
SHO3.apply = SHO3.apply || {};
SHO3.apply.spawnGeneration = SHO3.apply.spawnGeneration || 0;

SHO3.apply.getKonf = function () { return window.SHK || null; };
// Einzige Quelle: SHG.cells — wallReg nur als Fallback
SHO3.apply.getWallReg = function () {
    // SHG.cells verfügbar → daraus wallReg-kompatibles Array erstellen
    if (window.SHG && Object.keys(window.SHG.cells).length > 0) {
        return Object.keys(window.SHG.cells).map(function(key) {
            var c = window.SHG.cells[key];
            return { entity:c.entity, posKey:c.posKey, px:c.px, py:c.py,
                     pz:c.pz, ry:c.ry, isCorner:false };
        });
    }
    // Fallback: SHO.wallReg
    return (window.SHO && SHO.wallReg) ? SHO.wallReg : [];
};
SHO3.apply.getWallSlots = function () { return (window.SHP && SHP._wallSlots) ? SHP._wallSlots : {}; };
SHO3.apply.slotKey = function (face, floor, slotIdx) { return String(face) + '_' + String(floor) + '_' + String(slotIdx); };

// SH-RESCUE: Dach-Zellen in snaphouse_grid nutzen floor = (Etagen−1). op.floor ist oft 0 → SHG_getRange/Anker griffen Wand-Slots oder leeren → Dachfenster „in der Wand“ / versetzt.
SHO3.apply.gridFloorForOpening = function (op) {
    if (!op || !op.face) return parseInt(op.floor, 10) || 0;
    var f = String(op.face);
    if (f === 'roof' || f === 'roof-front' || f === 'roof-back') {
        var et = (SHO3.core && SHO3.core.getEffectiveEtagen) ? SHO3.core.getEffectiveEtagen() : ((window.SHK && parseInt(window.SHK._etagen, 10)) || 1);
        return Math.max(0, et - 1);
    }
    return parseInt(op.floor, 10) || 0;
};

// SH-RESCUE: wallReg-Fallback darf keine Dach-Entities als Nord/Süd/…-Wand matchen (Traufen-Py kann im OG-Band liegen → Türen deaktivieren Dachziegel → Löcher).
SHO3.apply.isRoofishWallRegEntry = function (w) {
    if (!w || !w.entity) return false;
    var sg = w.entity._shg;
    if (sg && sg.face) {
        var ff = String(sg.face);
        if (ff === 'roof' || ff.indexOf('roof-') === 0) return true;
    }
    return false;
};

SHO3.apply.getFloorBaseY = function (floor) {
    var k = this.getKonf(); if (!k) return 0;
    var wHA = { S: 2.1, M: 2.4, L: 2.7, XL: 3.0 };
    var floorY = (k._sys === '200') ? 0.282 : 0.380;
    var y = floorY;
    for (var i = 0; i < floor; i++) {
        var hk = (k._wallHArr && k._wallHArr[i]) ? k._wallHArr[i] : 'XL';
        y += wHA[hk] || 3.0;
    }
    return y;
};

SHO3.apply.getFloorWallHeight = function (floor) {
    var k = this.getKonf(), wHA = { S: 2.1, M: 2.4, L: 2.7, XL: 3.0 };
    if (!k) return 2.4;
    if (k._wallHArr && k._wallHArr.length > floor) return wHA[k._wallHArr[floor]] || 3.0;
    if (k._wallH) return wHA[k._wallH] || 3.0;
    return 3.0;
};

SHO3.apply.getSlotData = function (face, floor, slotIdx) {
    var slots = this.getWallSlots();
    var key = this.slotKey(face, floor, slotIdx);
    return slots[key] || null;
};

SHO3.apply.getSlotRangeData = function (face, floor, slotStart, slotCount) {
    var out = [];
    for (var i = 0; i < slotCount; i++) {
        var sd = this.getSlotData(face, floor, slotStart + i);
        if (sd) out.push(sd);
    }
    return out;
};

SHO3.apply.getOpeningAnchorFromSlots = function (face, floor, slotStart, slotCount) {
    var k = this.getKonf();
    var wDx = (k && k._wDx_ref) ? k._wDx_ref : 0.6;
    var list = this.getSlotRangeData(face, floor, slotStart, slotCount);
    if (!list.length) return null;
    var first = list[0], last = list[list.length - 1];
    var px = 0, py = (typeof first.py === 'number') ? first.py : this.getFloorBaseY(floor), pz = 0, ry = 0;
    if (face === 'south') { px = last.px + wDx * 0.5; pz = first.pz; ry = 180; }
    else if (face === 'north') { px = last.px - wDx * 0.5; pz = first.pz; ry = 0; }
    else if (face === 'east') { px = first.px; pz = last.pz + wDx * 0.5; ry = 90; }
    else if (face === 'west') { px = first.px; pz = first.pz - wDx * 0.5; ry = 270; }
    // SH-RESCUE: vorher return null — Slots-Fallback für Dach unmöglich; mit richtigem floor jetzt SHG_anchor (Dachziegel-Y/Z)
    else if (face === 'roof' || face === 'roof-front' || face === 'roof-back') {
        if (window.SHG_anchor) {
            var rf = Math.max(0, (SHO3.core && SHO3.core.getEffectiveEtagen ? SHO3.core.getEffectiveEtagen() : (parseInt(k && k._etagen, 10) || 1)) - 1);
            return window.SHG_anchor(face, rf, slotStart, slotCount);
        }
        return null;
    }
    else return null;
    return { px: px, py: py, pz: pz, ry: ry, first: first, last: last, slots: list };
};

SHO3.apply.getWallRangeForFaceFloor = function (face, floor) {
    var slots = this.getWallSlots(), out = [];
    Object.keys(slots).forEach(function (k) {
        var sd = slots[k];
        if (sd && sd.wall === face && parseInt(sd.etage, 10) === parseInt(floor, 10)) out.push(sd);
    });
    out.sort(function (a, b) { return a.slot - b.slot; });
    return out;
};

// matchWallToSlotByAxis: nicht mehr verwendet — getWallEntitySlotIndex nutzt direkte Formel
SHO3.apply.matchWallToSlotByAxis = function (wallEntry, slotList, axis) {
    if (!wallEntry || !slotList || !slotList.length) return null;
    var bestSlot = null, bestDist = Infinity;
    for (var i = 0; i < slotList.length; i++) {
        var sd = slotList[i];
        var d = axis === 'x' ? Math.abs((sd.px || 0) - (wallEntry.px || 0)) : Math.abs((sd.pz || 0) - (wallEntry.pz || 0));
        if (d < bestDist) { bestDist = d; bestSlot = sd.slot; }
    }
    return bestSlot;
};

// Slot-Index aus Wand-Pivot (wie SHG.cells / Modulzentren) — muss zu snaphouse_grid shg_slotFromPos passen.
// SH-RESCUE: Alte Formel ohne „- wDx/2“ rechnete wie Slot-Rand → bei Nord/Süd oft ±1 Slot: falsche Module
// ausgeblendet (Lücke / Überhang / Stück in der Öffnung). Ost/West analog (pz, endW).
SHO3.apply.getWallEntitySlotIndex = function (wallEntry, face, floor) {
    var k = this.getKonf(); if (!k || !wallEntry) return null;
    var wDx     = k._wDx_ref    || 0.6;
    var xOff    = k._xOff_ref   || 0;
    var totW    = k._totalW_ref || 4.8;
    var wcmMinX = (k._wcm_ref && k._wcm_ref.minX != null) ? k._wcm_ref.minX : 0;
    var endW    = k._END_W_ref  || 0.3182;
    var px = wallEntry.px, pz = wallEntry.pz;
    function rh(v) { return Math.floor(v + 0.5 + 1e-9); } // SH-RESCUE: wie shg_slotFromPos roundHalfUp
    var s;
    if (face === 'south') s = rh((px - (xOff - wcmMinX) - wDx * 0.5) / wDx);
    else if (face === 'north') s = rh((xOff + totW - wcmMinX - px - wDx * 0.5) / wDx);
    else if (face === 'east' || face === 'west') s = rh((pz - endW - wDx * 0.5) / wDx);
    else return null;
    return Math.max(0, s);
};

SHO3.apply.isWallEntryOnFace = function (w, face) {
    var k = this.getKonf(); if (!k || !w) return false;
    var tol = 0.15, xOff = k._xOff_ref || 0, totalW = k._totalW_ref || 0, zFront = (typeof k._zFront_ref === 'number') ? k._zFront_ref : 0, zBack = (typeof k._zBack_ref === 'number') ? k._zBack_ref : 0, endW = k._END_W_ref || 0.3182;
    if (face === 'south') return Math.abs((w.pz || 0) - zFront) < tol;
    if (face === 'north') return Math.abs((w.pz || 0) - (zBack + endW)) < tol || Math.abs((w.pz || 0) - zBack) < tol;
    if (face === 'west') return Math.abs((w.px || 0) - (xOff - endW)) < tol || Math.abs((w.px || 0) - xOff) < tol;
    if (face === 'east') return Math.abs((w.px || 0) - (xOff + totalW + endW)) < tol || Math.abs((w.px || 0) - (xOff + totalW)) < tol;
    return false;
};

// v1.2: Grid-basierte Wand-Suche — entity._shg.slot direkt, kein Matching mehr
SHO3.apply.findWallEntriesForOpening = function (face, floor, slotStart, slotCount) {
    // Grid verfügbar? → direkt nachschlagen
    if (window.SHG && Object.keys(window.SHG.cells).length > 0) {
        var out = [];
        for (var i = 0; i < slotCount; i++) {
            var key  = face + '_' + floor + '_' + (slotStart + i);
            var cell = window.SHG.cells[key];
            if (cell && cell.entity) {
                // wallReg-Entry für posKey-Kompatibilität suchen
                var reg = this.getWallReg();
                var posKey = Math.round(cell.px*1000)+'_'+Math.round(cell.py*1000)+'_'+Math.round(cell.pz*1000);
                var wallEntry = null;
                for (var j = 0; j < reg.length; j++) {
                    if (reg[j].posKey === posKey) { wallEntry = reg[j]; break; }
                }
                // Fallback: synthetischen wallEntry aus Grid-Daten bauen
                if (!wallEntry) wallEntry = { entity: cell.entity, posKey: posKey, px: cell.px, py: cell.py, pz: cell.pz, ry: cell.ry, isCorner: false };
                out.push({ wall: wallEntry, slotIdx: slotStart + i });
            }
        }
        return out;
    }
    // Fallback: altes Matching (wenn Grid noch nicht bereit)
    var reg2 = this.getWallReg(), out2 = [];
    var floorBase = this.getFloorBaseY(floor), floorH = this.getFloorWallHeight(floor);
    for (var k = 0; k < reg2.length; k++) {
        var w = reg2[k];
        if (!w || !w.entity || w.isCorner) continue;
        if ((face === 'south' || face === 'north' || face === 'east' || face === 'west') && SHO3.apply.isRoofishWallRegEntry(w)) continue; // SH-RESCUE
        var py = (typeof w.py === 'number') ? w.py : 0;
        if (py < floorBase - 0.05 || py > floorBase + floorH + 0.05) continue;
        if (!this.isWallEntryOnFace(w, face)) continue;
        var si = this.getWallEntitySlotIndex(w, face, floor);
        if (si === null || si === undefined) continue;
        if (si >= slotStart && si <= slotStart + slotCount - 1) out2.push({ wall: w, slotIdx: si });
    }
    out2.sort(function (a, b) { return a.slotIdx - b.slotIdx; });
    return out2;
};

SHO3.apply.disableWallEntries = function (wallEntries) {
    var self = this;
    var disabledWallKeys = [];
    wallEntries.forEach(function (it) {
        if (!it || !it.wall || !it.wall.entity) return;
        var ent = it.wall.entity;
        if (self._entityIsRoofish(ent)) {
            self._setEntitySubtreeEnabled(ent, false);
            var rt = ent._roofTile;
            if (rt && rt !== ent) self._setEntitySubtreeEnabled(rt, false);
        } else {
            ent.enabled = false;
            if (ent._roofTile) {
                try { ent._roofTile.enabled = false; } catch (ex) {}
            }
        }
        disabledWallKeys.push(it.wall.posKey);
    });
    return disabledWallKeys;
};

SHO3.apply.enableWallEntriesByKeys = function (wallKeys) {
    var self = this;
    if (!wallKeys || !wallKeys.length) return;
    // Primär: SHG.cells direkt (zuverlässigste Quelle)
    if (window.SHG && Object.keys(window.SHG.cells).length > 0) {
        Object.keys(window.SHG.cells).forEach(function(key) {
            var c = window.SHG.cells[key];
            if (c && c.entity && c.posKey && wallKeys.indexOf(c.posKey) !== -1) {
                if (self._entityIsRoofish(c.entity) || (c.face && self.isRoofFace(String(c.face)))) {
                    self._setEntitySubtreeEnabled(c.entity, true);
                    var rt = c._roofTile;
                    if (rt && rt !== c.entity) self._setEntitySubtreeEnabled(rt, true);
                } else {
                    c.entity.enabled = true;
                    if (c.entity._roofTile) {
                        try { c.entity._roofTile.enabled = true; } catch (ex) {}
                    }
                }
            }
        });
        return;
    }
    // Fallback: wallReg
    var reg = this.getWallReg();
    reg.forEach(function (w) {
        if (w && w.entity && w.posKey && wallKeys.indexOf(w.posKey) !== -1) w.entity.enabled = true;
    });
};

SHO3.apply.disableSlotRange = function (face, floor, slotStart, slotCount) {
    var disabledSlotKeys = [];
    for (var i = 0; i < slotCount; i++) {
        var key = this.slotKey(face, floor, slotStart + i), sd = this.getSlotData(face, floor, slotStart + i);
        if (sd) { sd.occupied = true; disabledSlotKeys.push(key); }
    }
    return disabledSlotKeys;
};

SHO3.apply.enableSlotKeys = function (slotKeys) {
    var slots = this.getWallSlots();
    slotKeys.forEach(function (key) { if (slots[key]) slots[key].occupied = false; });
};

SHO3.apply.isRoofFace = function (face) {
    return face === 'roof-front' || face === 'roof-back' || face === 'roof';
};

// PlayCanvas: Meshes können auf Kind-Entities hängen; nur root.enabled reicht nicht immer.
SHO3.apply._entityIsRoofish = function (entity) {
    if (!entity) return false;
    var sg = entity._shg;
    if (sg && sg.face && this.isRoofFace(String(sg.face))) return true;
    return false;
};

SHO3.apply._setEntitySubtreeEnabled = function (entity, enabled) {
    if (!entity || typeof entity.enabled !== 'boolean') return;
    entity.enabled = enabled;
    var ch = entity.children;
    if (!ch || !ch.length) return;
    for (var i = 0; i < ch.length; i++) {
        this._setEntitySubtreeEnabled(ch[i], enabled);
    }
};

// Absicherung: exakt die SHG-Zellen des Slot-Bereichs (gleiche Keys wie SHG_getRange / Anchor).
SHO3.apply._setRoofSlotRangeVisuals = function (face, gridFloor, slotStart, slotCount, enabled) {
    if (!this.isRoofFace(face) || !window.SHG || !window.SHG.cells) return;
    var fl = parseInt(gridFloor, 10) || 0;
    for (var i = 0; i < slotCount; i++) {
        var key = String(face) + '_' + fl + '_' + (slotStart + i);
        var cell = window.SHG.cells[key];
        if (!cell) continue;
        if (cell.entity) {
            this._setEntitySubtreeEnabled(cell.entity, enabled);
            var rt = cell._roofTile;
            if (rt && rt !== cell.entity) this._setEntitySubtreeEnabled(rt, enabled);
        }
    }
};

SHO3.apply.canApplyRoofOpening = function (op, gridFloor) {
    if (!op || !this.isRoofFace(op.face)) return true;
    var k = this.getKonf();
    var nRoof = k ? (parseInt(k._nWallsX_ref, 10) || 0) : 0;
    if (nRoof > 0) {
        if (op.slotStart < 0 || op.slotStart + op.slots > nRoof) return false;
        // Dachfenster nicht bis an das Ende: ein Roof-Modul bleibt frei.
        if (op.slotStart < 1 || (nRoof - (op.slotStart + op.slots)) < 1) return false;
    }
    if (window.SHG && window.SHG.cells) {
        var range = window.SHG_getRange ? window.SHG_getRange(op.face, gridFloor, op.slotStart, op.slots) : [];
        if (range.length > 0 && range.length < op.slots) return false;
    }
    return true;
};

// v1.3: k._meas() statt assets.find() — bewährte Ladefunktion aus dem Konfigurator
SHO3.apply.spawnOpeningGLB = function (op) {
    var k = this.getKonf();
    if (!k || !op || !k._meas) return false;
    var spawnGeneration = SHO3.apply.spawnGeneration || 0;
    var gridFloor = SHO3.apply.gridFloorForOpening(op); // SH-RESCUE: Dach = oberste Etage im Grid

    // Anchor: Grid-Cells prüfen — bei Dachflächen auf Dach-spezifische Cells achten
    // Problem: SHG.cells enthält Wand-Cells sofort, Dach-Cells aber erst nach SHG_buildSaddleRoofCells()
    // → wenn face=roof* aber keine passenden Roof-Cells vorhanden, Slots-Fallback nutzen
    var anchor = null;
    if (window.SHG && Object.keys(window.SHG.cells).length > 0) {
        var isRoofFace = (op.face === 'roof-front' || op.face === 'roof-back' || op.face === 'roof');
        if (isRoofFace) {
            // Prüfen ob Dach-Cells vorhanden (sonst Slots-Fallback)
            var hasRoofCells = Object.keys(window.SHG.cells).some(function(key) {
                return key.indexOf(op.face + '_') === 0;
            });
            if (hasRoofCells) {
                anchor = window.SHG_anchor(op.face, gridFloor, op.slotStart, op.slots);
            }
            // Kein Anchor aus Dach-Cells → Slots-Fallback unten
        } else {
            anchor = window.SHG_anchor(op.face, gridFloor, op.slotStart, op.slots);
        }
    }
    if (!anchor) anchor = this.getOpeningAnchorFromSlots(op.face, gridFloor, op.slotStart, op.slots);

    if (!anchor) { console.warn('[SHO3.apply] Kein Anchor für Öffnung', op); return false; }
    var glbName = op.glbName;
    if (!glbName) { console.warn('[SHO3.apply] Kein GLB-Name', op); return false; }

    // Dachfenster: dry=-90 legt GLB flach aufs Dach (per Debug-Tool bestätigt)
    // dy/dz je System kalibriert; dx aus Bounding-Box (GLB-Mittelpunkt → Anker)
    var isRoof = (op.face === 'roof-front' || op.face === 'roof-back' || op.face === 'roof');
    var dry = isRoof ? -90 : 0;
    var spawnRyFinal = anchor.ry + dry;

    // WICHTIG: _meas mit spawnRyFinal messen (nicht ry=0) damit der Cache-Key pro Wand-Richtung
    // eindeutig ist → kein Konflikt bei parallelen Ladevorgängen mehrerer Fenster/Türen
    k._meas(glbName, -90, spawnRyFinal, function(asset, bb) {
        if (spawnGeneration !== SHO3.apply.spawnGeneration) return;
        if (!op || !op.id || (SHO3.core && !SHO3.core.getById(op.id))) return;
        if (!asset) { console.warn('[SHO3.apply] GLB nicht gefunden:', glbName); return; }

        var dx = 0, dy = 0, dz = 0;

        if (isRoof) {
            // Debug-Offsets haben immer Vorrang (für 200er-Kalibrierung oder manuelle Korrektur)
            if (window.SHO3_dbgOffset && window.SHO3_dbgOffset[op.face]) {
                var dbg = window.SHO3_dbgOffset[op.face];
                if (dbg.dx !== 0 || dbg.dy !== 0 || dbg.dz !== 0 || dbg.dry !== 0) {
                    dx = dbg.dx; dy = dbg.dy; dz = dbg.dz; spawnRyFinal = anchor.ry + dbg.dry;
                }
            }
            if (dx === 0 && dy === 0 && dz === 0) {
                // Kalibrierte Festwerte — Debug-Tool 12.04.2026
                var sysNr = String(window.SHK && SHK._sys ? SHK._sys : '250');
                if (sysNr === '200') {
                    // Skylark 200 S (bestätigt): bündig auf Dachfläche
                    dx = (op.face === 'roof-front') ? 0.300 : -0.300;
                    dy = 0;
                    dz = 0;
                } else {
                    // Skylark 250 (alle Spannweiten)
                    // front: 0.300 bestätigt ✓  |  back: -0.300 (= -0.600 + 300mm nach rechts)
                    dx = (op.face === 'roof-front') ? 0.300 : -0.300;
                    dy = -0.146;
                    dz = (op.face === 'roof-front') ? -0.200 : 0.200;
                }
            }
        }

        var spawnPx = anchor.px + dx;
        var spawnPy = anchor.py + dy;
        var spawnPz = anchor.pz + dz;

        var ent = asset.resource.instantiateRenderEntity();
        ent.name = 'SHO3_OPENING_' + op.id;
        ent._shkKind = (String(op.face || '').indexOf('roof') === 0) ? 'roofOpening' : 'opening';
        ent._shkExplodeFace = String(op.face || '');
        ent.setPosition(spawnPx, spawnPy, spawnPz);
        ent.setEulerAngles(-90, spawnRyFinal, 0);
        try { ent._shkExplodeBase = ent.getLocalPosition().clone(); } catch (eBase) {}
        k.app.root.addChild(ent);
        if (window.SHM && SHM.mat) {
            try { ent.findComponents('render').forEach(function(r){
                r.meshInstances.forEach(function(mi){ mi.material = SHM.mat; });
            }); } catch(ex) {}
        }
        op.world.px = spawnPx; op.world.py = spawnPy;
        op.world.pz = spawnPz; op.world.ry = spawnRyFinal;
        op._entity = ent;
        if (k._entities) k._entities.push(ent);
        if (k._explodedView) k._explodedView.itemsDirty = true;
        console.log('[SHO3.apply] Öffnung:', glbName,
            'face='+op.face,
            'anchor=('+anchor.px.toFixed(3)+','+anchor.py.toFixed(3)+','+anchor.pz.toFixed(3)+')',
            (dx!==0||dy!==0||dz!==0) ? ('dbg-off=('+dx.toFixed(3)+','+dy.toFixed(3)+','+dz.toFixed(3)+')') : 'kein Offset',
            'final=('+spawnPx.toFixed(3)+','+spawnPy.toFixed(3)+','+spawnPz.toFixed(3)+') ry='+spawnRyFinal);
    });
    return true; // _meas ist async — true bedeutet "Auftrag erteilt"
};

SHO3.apply.removeOpeningGLB = function (op) {
    var k = this.getKonf();
    if (!op || !op._entity) return;
    try {
        if (k && k._entities) {
            var idx = k._entities.indexOf(op._entity);
            if (idx >= 0) k._entities.splice(idx, 1);
        }
        op._entity.destroy();
    } catch (ex) {}
    op._entity = null;
};

SHO3.apply.applyOpening = function (op) {
    if (!op) return false;
    var gridFloor = this.gridFloorForOpening(op); // SH-RESCUE
    if (!this.canApplyRoofOpening(op, gridFloor)) {
        console.warn('[SHO3.apply] Dachöffnung übersprungen (ungültiger Rand/Slotbereich)', op);
        return false;
    }
    var wallEntries = this.findWallEntriesForOpening(op.face, gridFloor, op.slotStart, op.slots);
    var disabledWallKeys = this.disableWallEntries(wallEntries);
    var disabledSlotKeys = this.disableSlotRange(op.face, gridFloor, op.slotStart, op.slots);
    op.disabledWallKeys = disabledWallKeys.slice();
    op.disabledSlotKeys = disabledSlotKeys.slice();
    var glbOk = this.spawnOpeningGLB(op);
    if (!glbOk) {
        if (this.isRoofFace(op.face)) {
            this._setRoofSlotRangeVisuals(op.face, gridFloor, op.slotStart, op.slots, true);
        }
        this.enableWallEntriesByKeys(disabledWallKeys);
        this.enableSlotKeys(disabledSlotKeys);
        op.disabledWallKeys = [];
        op.disabledSlotKeys = [];
        return false;
    }
    return true;
};

SHO3.apply.restoreOpening = function (op) {
    if (!op) return false;
    var gridFloor = this.gridFloorForOpening(op);
    this.removeOpeningGLB(op);
    if (op.face && this.isRoofFace(op.face)) {
        this._setRoofSlotRangeVisuals(op.face, gridFloor, op.slotStart, op.slots, true);
    }
    this.enableWallEntriesByKeys(op.disabledWallKeys || []);
    this.enableSlotKeys(op.disabledSlotKeys || []);
    op.disabledWallKeys = [];
    op.disabledSlotKeys = [];
    return true;
};

SHO3.apply.reapplyAll = function () {
    if (!SHO3.core || !SHO3.core.list) return;
    SHO3.apply.spawnGeneration++;
    var list = SHO3.core.list().slice();
    // restoreOpening: GLB weg + Wand/Dach-Ziegel wieder sichtbar — sonst bleiben alte
    // disabledWallKeys / halb deaktivierte Zellen aus einem frühen Reapply (vor Dach-Grid) hängen.
    list.forEach(function (op) { SHO3.apply.restoreOpening(op); });
    list.forEach(function (op) { SHO3.apply.applyOpening(op); });
};

SHO3.apply.restoreAll = function () {
    if (!SHO3.core || !SHO3.core.list) return;
    SHO3.apply.spawnGeneration++;
    SHO3.core.list().forEach(function (op) { SHO3.apply.restoreOpening(op); });
};

SHOpeningsApply.prototype.initialize = function () {
    console.log('[SHO3.apply] init v' + SHO3.applyVersion);
};
