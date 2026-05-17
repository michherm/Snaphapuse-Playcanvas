// ============================================================================
// SnapHouse — OPENINGS CORE v1.1
// PlayCanvas Script Name: "snapHouseOpeningsCore"
// ============================================================================
var SHOpeningsCore = pc.createScript('snapHouseOpeningsCore');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;

SHO3.coreVersion = '1.1';
SHO3.state = SHO3.state || {};
SHO3.core = SHO3.core || {};

SHO3.state.openings = SHO3.state.openings || [];
SHO3.state.nextId = SHO3.state.nextId || 1;
SHO3.state.mode = SHO3.state.mode || { expert: true }; // Alle Öffnungstypen immer verfügbar (kein Toggle)
SHO3.state.walls = SHO3.state.walls || {};

SHO3.core.makeWallKey = function (face, floor) { return String(face) + '_' + String(floor); };
SHO3.core.clone = function (obj) { return JSON.parse(JSON.stringify(obj)); };
SHO3.core.generateId = function () { return 'op_' + String(SHO3.state.nextId++); };
SHO3.core.getSystem = function () { return (window.SHK && window.SHK._sys) ? String(window.SHK._sys) : '250'; };
SHO3.core.getSpan = function () { return (window.SHK && window.SHK._span) ? window.SHK._span : 'M'; };
/** Gleiche Quelle wie Grid: SHK + SHO.konf (Panel), damit Dach-Grid-Floor nach Etagenwechsel stimmt. */
SHO3.core.getEffectiveEtagen = function () {
    var k = window.SHK;
    var et = (k && parseInt(k._etagen, 10)) || 1;
    try {
        if (window.SHO && SHO.konf && SHO.konf._etagen != null)
            et = parseInt(SHO.konf._etagen, 10) || et;
    } catch (eE) {}
    return Math.max(1, et);
};
SHO3.core.getFloorCount = function () { return SHO3.core.getEffectiveEtagen(); };

SHO3.core.getWallHeightKey = function (floor, face) {
    floor = parseInt(floor, 10) || 0;
    var k = window.SHK; if (!k) return 'XL';

    // Pultdach: Wandhöhe FACE-ABHÄNGIG nur im letzten Stockwerk
    if (k._roofType === 'flat10') {
        var etagen = SHO3.core.getEffectiveEtagen();
        if (floor === etagen - 1) {
            // Echte GLB-Höhenkeys — identisch zur Konfigurator-Spawn-Logik (v7_pultdach.js)
            // isSmP: S/XS/XXS = kleine Spannweite; M/L = große Spannweite
            var span  = k._span || 'M';
            var isSmP = (span === 'S' || span === 'XS' || span === 'XXS');
            var wHP   = k._wallHPult || 0;
            var highH, lowH;
            if (!isSmP) {
                // Große Spannweite (M, L): Traufe=S, First=XL — fest
                highH = 'XL'; lowH = 'S';
            } else if (wHP === 1) {
                // Kleine Spannweite, niedrig (S+L)
                highH = 'L';  lowH = 'S';
            } else {
                // Kleine Spannweite, hoch (M+XL)
                highH = 'XL'; lowH = 'M';
            }
            // Gefälle 'vorne' → Traufe vorne (south=niedrig), First hinten (north=hoch)
            // Gefälle 'hinten' → Traufe hinten (north=niedrig), First vorne (south=hoch)
            var gv = k._gefalle || 'hinten';
            var highFace = (gv === 'vorne') ? 'north' : 'south';
            if (face && face === highFace) return highH;
            if (face) return lowH;  // Traufe + Giebel (east/west) = niedrige Höhe
        }
    }

    // Standard: alle Seiten gleich hoch = wallHArr[floor]
    if (k._wallHArr && k._wallHArr.length > floor) return k._wallHArr[floor] || 'XL';
    return k._wallH || 'XL';
};

SHO3.core.getFaceSlotCount = function (face, floor) {
    floor = parseInt(floor, 10) || 0;
    // SH-RESCUE: Bei Resize kann SHP._wallSlots noch alt sein, während SHG.cells bereits neue Segmente enthält.
    // Deshalb beide Quellen lesen und den größeren maxSlot verwenden.
    // Wichtig: maxSlot+1 verwenden statt count (Slots sind 0-indiziert).
    var maxFromShp = -1;
    if (window.SHP && SHP._wallSlots) {
        Object.keys(SHP._wallSlots).forEach(function (k) {
            var sd = SHP._wallSlots[k];
            if (sd && sd.wall === face && parseInt(sd.etage, 10) === floor) {
                var s = parseInt(sd.slot, 10);
                if (!isNaN(s) && s > maxFromShp) maxFromShp = s;
            }
        });
    }
    var maxFromShg = -1;
    if (window.SHG && SHG.cells) {
        Object.keys(SHG.cells).forEach(function(k) {
            var c = SHG.cells[k];
            if (c && c.face === face && (c.floor || 0) === floor) {
                var cs = parseInt(c.slot, 10);
                if (!isNaN(cs) && cs > maxFromShg) maxFromShg = cs;
            }
        });
    }
    var maxSlot = Math.max(maxFromShp, maxFromShg);
    if (maxSlot >= 0) return maxSlot + 1;
    // Letzter Fallback: SHK-Referenzwerte
    if (window.SHK) {
        if (face === 'south' || face === 'north' || face === 'roof-front' || face === 'roof-back' || face === 'roof') {
            return parseInt(window.SHK._nWallsX_ref, 10) || 20;
        }
        var spanMap = { XXXS:4, XXS:5, XS:6, S:7, M:8, L:9, XL:10 };
        var span = window.SHK._span || 'M';
        return spanMap[span] || 8;
    }
    return 20;
};

SHO3.core.ensureLogicalWall = function (face, floor) {
    var key = this.makeWallKey(face, floor);
    var n = this.getFaceSlotCount(face, floor);
    var arr = SHO3.state.walls[key];
    // SH-RESCUE: Bei Geometrie-Änderungen (mehr Segmente/Module) kann arr noch alte Länge haben.
    // Dann blockieren Rules/UI neue Slots, obwohl SHG/SHP sie schon kennen.
    // Deshalb bei Länge-Mismatch gezielt reindizieren statt Full-Rebuild.
    if (!arr || arr.length === 0 || arr.length !== n) {
        var occ = this.getOccupied(face, floor);
        arr = [];
        for (var i = 0; i < n; i++) arr.push(occ[i] ? 'opening' : 'solid');
        SHO3.state.walls[key] = arr;
    }
    return SHO3.state.walls[key];
};

SHO3.core.getByFaceFloor = function (face, floor) {
    face = String(face);
    floor = parseInt(floor, 10) || 0;
    return SHO3.state.openings.filter(function (op) { return op.face === face && op.floor === floor; });
};

SHO3.core.getOccupied = function (face, floor) {
    var occ = {};
    this.getByFaceFloor(face, floor).forEach(function (op) {
        for (var i = 0; i < op.slots; i++) occ[op.slotStart + i] = op;
    });
    return occ;
};

SHO3.core.rebuildLogicalWall = function (face, floor) {
    var n = this.getFaceSlotCount(face, floor);
    var arr = [];
    var occ = this.getOccupied(face, floor);
    for (var i = 0; i < n; i++) arr.push(occ[i] ? 'opening' : 'solid');
    SHO3.state.walls[this.makeWallKey(face, floor)] = arr;
    return arr;
};

SHO3.core.rebuildAllLogicalWalls = function () {
    var faces = ['south', 'north', 'east', 'west', 'roof-front', 'roof-back', 'roof'];
    var floors = this.getFloorCount();
    for (var f = 0; f < floors; f++) {
        for (var i = 0; i < faces.length; i++) this.rebuildLogicalWall(faces[i], f);
    }
};

SHO3.core.makeOpening = function (face, floor, slotStart, catKey) {
    if (!SHO3.cat || !SHO3.cat.exists(catKey)) return null;
    face = String(face);
    floor = parseInt(floor, 10) || 0;
    slotStart = parseInt(slotStart, 10) || 0;
    var cat = SHO3.cat.get(catKey);
    var sys = this.getSystem();
    var span = this.getSpan();
    var wallH = this.getWallHeightKey(floor, face);
    return {
        id: this.generateId(),
        face: face,
        floor: floor,
        slotStart: slotStart,
        slots: cat.slots,
        slotEnd: slotStart + cat.slots - 1,
        catKey: catKey,
        type: cat.type,
        variant: cat.variant,
        mm: cat.mm,
        wallH: wallH,
        sys: sys,
        span: span,
        glbName: SHO3.cat.getGlbName(catKey, sys, wallH, span),
        world: { px: 0, py: 0, pz: 0, ry: 0 },
        disabledWallKeys: [],
        disabledSlotKeys: []
    };
};

SHO3.core.list = function () { return SHO3.state.openings.slice(); };
SHO3.core.getById = function (id) { for (var i = 0; i < SHO3.state.openings.length; i++) if (SHO3.state.openings[i].id === id) return SHO3.state.openings[i]; return null; };
SHO3.core.findOpeningAtSlot = function (face, floor, slotIdx) {
    var ops = this.getByFaceFloor(face, floor);
    for (var i = 0; i < ops.length; i++) if (slotIdx >= ops[i].slotStart && slotIdx <= ops[i].slotEnd) return ops[i];
    return null;
};

SHO3.core.addOpening = function (op) {
    if (!op || !op.id) return false;
    SHO3.state.openings.push(op);
    this.rebuildLogicalWall(op.face, op.floor);
    return true;
};

SHO3.core.removeOpening = function (id) {
    var idx = -1;
    for (var i = 0; i < SHO3.state.openings.length; i++) if (SHO3.state.openings[i].id === id) { idx = i; break; }
    if (idx < 0) return null;
    var op = SHO3.state.openings.splice(idx, 1)[0];
    this.rebuildLogicalWall(op.face, op.floor);
    return op;
};

SHO3.core.clearAll = function () {
    var removed = SHO3.state.openings.slice();
    SHO3.state.openings = [];
    SHO3.state.walls = {};
    return removed;
};

SHOpeningsCore.prototype.initialize = function () {
    console.log('[SHO3.core] init v' + SHO3.coreVersion);
    SHO3.core.rebuildAllLogicalWalls();
};
