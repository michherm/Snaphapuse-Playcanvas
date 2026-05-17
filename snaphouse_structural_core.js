// ============================================================================
// SnapHouse — STRUCTURAL CORE v1.0
// PlayCanvas Script Name: "snapHouseStructuralCore"
//
// Ziel:
// - sammelt Eingangsdaten aus SHK / SHG / SHO3 / SHM
// - baut ein strukturelles Modell der Wände und Öffnungen
// - erzeugt erste Vorprüfungs-Ergebnisse
// - stellt Ergebnisse für UI / Export bereit
//
// Abhängigkeiten:
// - SHK   (Konfigurator)
// - SHG   (Grid / face-floor-slot)
// - SHO3  (Openings)
// - SHM   (Materialmodus)
// ============================================================================
var SHStructuralCore = pc.createScript('snapHouseStructuralCore');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.version = '1.0';
SHS.state   = SHS.state   || {};
SHS.core    = SHS.core    || {};
SHS.loads   = SHS.loads   || {};
SHS.walls   = SHS.walls   || {};
SHS.members = SHS.members || {};
SHS.export  = SHS.export  || {};
SHS.ui      = SHS.ui      || {};

SHS.state.input          = SHS.state.input          || {};
SHS.state.grid           = SHS.state.grid           || { cells: {} };
SHS.state.walls          = SHS.state.walls          || {};
SHS.state.openings       = SHS.state.openings       || [];
SHS.state.openingEffects = SHS.state.openingEffects || {};
SHS.state.loads          = SHS.state.loads          || {};
SHS.state.results        = SHS.state.results        || { summary:{}, checks:[], warnings:[] };
SHS.state.meta           = SHS.state.meta           || { ready:false, lastRun:0, autoRun:true };

// ─────────────────────────────────────────────────────────────────────────────
// Hilfsfunktionen
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.clone = function (obj) {
    // Robust gegen zyklische Referenzen (z. B. PlayCanvas Entity/Tags)
    var seen = new WeakSet();
    return JSON.parse(JSON.stringify(obj, function (key, value) {
        if (typeof value === 'function' || value === undefined) return null;
        if (!value || typeof value !== 'object') return value;
        if (seen.has(value)) return null;
        seen.add(value);
        if (value instanceof Date) return value.toISOString();
        return value;
    }));
};

SHS.core.nowIso = function () {
    return new Date().toISOString();
};

SHS.core.safeInt = function (v, fb) {
    var n = parseInt(v, 10);
    return isNaN(n) ? (fb || 0) : n;
};

SHS.core.safeNum = function (v, fb) {
    var n = Number(v);
    return isNaN(n) ? (fb || 0) : n;
};

SHS.core.wallKey = function (face, floor) {
    return String(face) + '_' + String(floor);
};

SHS.core.checkOk = function (id, group, component, message, extra) {
    return {
        id: id,
        group: group,
        component: component,
        status: 'ok',
        utilization: 0,
        message: message || 'OK',
        extra: extra || {}
    };
};

SHS.core.checkWarn = function (id, group, component, message, utilization, extra) {
    return {
        id: id,
        group: group,
        component: component,
        status: 'warn',
        utilization: typeof utilization === 'number' ? utilization : null,
        message: message || 'Warnung',
        extra: extra || {}
    };
};

SHS.core.checkFail = function (id, group, component, message, utilization, extra) {
    return {
        id: id,
        group: group,
        component: component,
        status: 'fail',
        utilization: typeof utilization === 'number' ? utilization : null,
        message: message || 'Nicht zulässig',
        extra: extra || {}
    };
};

SHS.core.pushCheck = function (check) {
    SHS.state.results.checks.push(check);
    if (check.status === 'warn' || check.status === 'fail') {
        SHS.state.results.warnings.push({
            id: check.id,
            group: check.group,
            component: check.component,
            status: check.status,
            message: check.message,
            extra: check.extra || {}
        });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Eingangsdaten sammeln
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.collectInput = function () {
    var k = window.SHK || null;
    var matMode = (window.SHM && SHM.mode) ? String(SHM.mode) : 'osb';

    var floors = k ? (this.safeInt(k._etagen, 1) || 1) : 1;
    var roofType = k ? String(k._roofType || 'saddle') : 'saddle';
    var span = k ? String(k._span || 'M') : 'M';
    var system = k ? String(k._sys || '250') : '250';

    SHS.state.input = {
        system: system,
        span: span,
        floors: floors,
        roofType: roofType,
        slopeDirection: k ? String(k._gefalle || 'vorne') : 'vorne',
        wallHeightKeys: k && k._wallHArr ? this.clone(k._wallHArr) : ['XL'],
        lengthModules: k ? (this.safeInt(k._nFloor, 8) || 8) : 8,
        materialMode: matMode,
        materialStructural: (matMode === 'plywood') ? 'plywood' : 'osb3',
        floorY: k ? this.safeNum(k._sys === '200' ? 0.282 : 0.380, 0.380) : 0.380,
        slotMm: 600,
        spanMapM: { XXXS:2.4, XXS:3.0, XS:3.6, S:4.2, M:4.8, L:5.4 },
        widthM: k ? ({ XXXS:2.4, XXS:3.0, XS:3.6, S:4.2, M:4.8, L:5.4 }[span] || 4.8) : 4.8,
        lengthM: k ? ((this.safeInt(k._nFloor, 8) || 8) * 0.6) : 4.8,
        generatedAt: this.nowIso()
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Grid-Modell aus SHG.cells übernehmen
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.buildGridModel = function () {
    var src = (window.SHG && SHG.cells) ? SHG.cells : {};
    var out = {};

    Object.keys(src).forEach(function (key) {
        var c = src[key];
        if (!c) return;
        out[key] = {
            key: key,
            face: c.face,
            floor: typeof c.floor === 'number' ? c.floor : 0,
            slot: typeof c.slot === 'number' ? c.slot : 0,
            px: c.px,
            py: c.py,
            pz: c.pz,
            ry: c.ry,
            posKey: c.posKey || null,
            entity: c.entity || null,
            wallType: 'external'
        };
    });

    SHS.state.grid = { cells: out };
};

// ─────────────────────────────────────────────────────────────────────────────
// Öffnungen übernehmen
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.collectOpenings = function () {
    var list = (window.SHO3 && SHO3.core && SHO3.core.list) ? SHO3.core.list() : [];
    var src = Array.isArray(list) ? list : [];
    SHS.state.openings = src.map(function (op, idx) {
        op = op || {};
        return {
            id: (op.id != null) ? String(op.id) : ('op_' + idx),
            type: op.type ? String(op.type) : 'opening',
            catKey: op.catKey ? String(op.catKey) : null,
            face: op.face ? String(op.face) : 'south',
            floor: SHS.core.safeInt(op.floor, 0),
            slotStart: SHS.core.safeInt(op.slotStart, 0),
            slots: Math.max(1, SHS.core.safeInt(op.slots, 1)),
            glbName: op.glbName ? String(op.glbName) : null
        };
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Wandmodell erzeugen
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.getAllFaces = function () {
    return ['south', 'north', 'east', 'west'];
};

SHS.core.getSlotCountForFaceFloor = function (face, floor) {
    if (window.SHO3 && SHO3.core && SHO3.core.getFaceSlotCount) {
        return SHO3.core.getFaceSlotCount(face, floor) || 0;
    }
    var n = 0;
    Object.keys(SHS.state.grid.cells).forEach(function (k) {
        var c = SHS.state.grid.cells[k];
        if (c.face === face && c.floor === floor) n++;
    });
    return n;
};

SHS.core.buildWallModel = function () {
    SHS.state.walls = {};
    var floors = SHS.state.input.floors || 1;
    var faces = this.getAllFaces();
    var i, f;

    for (f = 0; f < floors; f++) {
        for (i = 0; i < faces.length; i++) {
            var face = faces[i];
            var slotCount = this.getSlotCountForFaceFloor(face, f);
            var key = this.wallKey(face, f);
            var slots = [];
            var s;

            for (s = 0; s < slotCount; s++) {
                slots.push({
                    slot: s,
                    state: 'solid',
                    structural: true,
                    bracingCandidate: true,
                    openingId: null,
                    material: SHS.state.input.materialStructural,
                    wallType: 'external'
                });
            }

            SHS.state.walls[key] = {
                key: key,
                face: face,
                floor: f,
                slotCount: slotCount,
                slots: slots,
                segments: [],
                metrics: {
                    solidSlots: slotCount,
                    openingSlots: 0,
                    longestSolidSegment: 0,
                    openingDensity: 0
                }
            };
        }
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Öffnungen auf Wände anwenden
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.applyOpeningsToWalls = function () {
    var self = this;
    SHS.state.openingEffects = {};

    SHS.state.openings.forEach(function (op) {
        var key = self.wallKey(op.face, op.floor);
        var wall = SHS.state.walls[key];
        if (!wall) return;

        var widthSlots = self.safeInt(op.slots, 1) || 1;
        var slotStart = self.safeInt(op.slotStart, 0) || 0;
        var slotEnd = slotStart + widthSlots - 1;
        var removed = 0;
        var i;

        for (i = slotStart; i <= slotEnd; i++) {
            if (!wall.slots[i]) continue;
            wall.slots[i].state = 'opening';
            wall.slots[i].structural = false;
            wall.slots[i].bracingCandidate = false;
            wall.slots[i].openingId = op.id;
            removed++;
        }

        SHS.state.openingEffects[op.id] = {
            id: op.id,
            type: op.type,
            face: op.face,
            floor: op.floor,
            slotStart: slotStart,
            slotEnd: slotEnd,
            slots: widthSlots,
            removedWallSlots: removed,
            lintelRequired: (op.type === 'window' || op.type === 'door'),
            lintelSpanMm: widthSlots * 600,
            bracingReduction: removed >= 3 ? 'high' : (removed === 2 ? 'medium' : 'low'),
            edgeCritical: (slotStart === 0 || slotEnd === wall.slotCount - 1)
        };
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Segmente / Kennwerte
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.computeWallSegments = function () {
    Object.keys(SHS.state.walls).forEach(function (key) {
        var wall = SHS.state.walls[key];
        var segs = [];
        var runStart = null;
        var runLen = 0;
        var i;

        for (i = 0; i < wall.slots.length; i++) {
            if (wall.slots[i].state === 'solid') {
                if (runStart === null) runStart = i;
                runLen++;
            } else {
                if (runStart !== null) {
                    segs.push({ start: runStart, end: i - 1, length: runLen });
                    runStart = null;
                    runLen = 0;
                }
            }
        }
        if (runStart !== null) segs.push({ start: runStart, end: wall.slots.length - 1, length: runLen });

        var solidSlots = 0;
        for (i = 0; i < wall.slots.length; i++) {
            if (wall.slots[i].state === 'solid') solidSlots++;
        }

        var longest = 0;
        for (i = 0; i < segs.length; i++) {
            if (segs[i].length > longest) longest = segs[i].length;
        }

        wall.segments = segs;
        wall.metrics = {
            solidSlots: solidSlots,
            openingSlots: wall.slotCount - solidSlots,
            longestSolidSegment: longest,
            openingDensity: wall.slotCount > 0 ? ((wall.slotCount - solidSlots) / wall.slotCount) : 0
        };
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Erste Vorprüfungen
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.runWallChecks = function () {
    var floors = SHS.state.input.floors || 1;

    Object.keys(SHS.state.walls).forEach(function (key) {
        var wall = SHS.state.walls[key];
        var comp = wall.face + ' / EG' + wall.floor;
        var longest = wall.metrics.longestSolidSegment;
        var density = wall.metrics.openingDensity;

        // 1) Vollwandreserve
        if (floors === 1) {
            if (longest >= 4) SHS.core.pushCheck(SHS.core.checkOk('wall_segment_' + key, 'walls', comp, 'Vollwandreserve gut', { longest: longest }));
            else if (longest >= 3) SHS.core.pushCheck(SHS.core.checkWarn('wall_segment_' + key, 'walls', comp, 'Vollwandreserve knapp', 0.75, { longest: longest }));
            else SHS.core.pushCheck(SHS.core.checkFail('wall_segment_' + key, 'walls', comp, 'Zu wenig zusammenhängende Vollwand', 1.10, { longest: longest }));
        } else {
            if (wall.floor === 0) {
                if (longest >= 4) SHS.core.pushCheck(SHS.core.checkOk('wall_segment_' + key, 'walls', comp, 'EG-Aussteifung plausibel', { longest: longest }));
                else if (longest >= 3) SHS.core.pushCheck(SHS.core.checkWarn('wall_segment_' + key, 'walls', comp, 'EG-Aussteifung knapp', 0.82, { longest: longest }));
                else SHS.core.pushCheck(SHS.core.checkFail('wall_segment_' + key, 'walls', comp, 'EG-Aussteifung unzureichend', 1.15, { longest: longest }));
            } else {
                if (longest >= 3) SHS.core.pushCheck(SHS.core.checkOk('wall_segment_' + key, 'walls', comp, 'OG-Wandsegment plausibel', { longest: longest }));
                else SHS.core.pushCheck(SHS.core.checkWarn('wall_segment_' + key, 'walls', comp, 'OG-Vollwand kurz, Statiker prüfen', 0.86, { longest: longest }));
            }
        }

        // 2) Öffnungsdichte
        if (density <= 0.30) SHS.core.pushCheck(SHS.core.checkOk('wall_density_' + key, 'walls', comp, 'Öffnungsanteil unkritisch', { density: density }));
        else if (density <= 0.50) SHS.core.pushCheck(SHS.core.checkWarn('wall_density_' + key, 'walls', comp, 'Öffnungsanteil erhöht', density, { density: density }));
        else SHS.core.pushCheck(SHS.core.checkFail('wall_density_' + key, 'walls', comp, 'Öffnungsanteil zu hoch', density, { density: density }));
    });
};

SHS.core.runOpeningChecks = function () {
    SHS.state.openings.forEach(function (op) {
        var eff = SHS.state.openingEffects[op.id];
        if (!eff) return;
        var comp = op.type + ' / ' + op.face + ' / EG' + op.floor;

        if (eff.lintelRequired && eff.lintelSpanMm <= 1200) {
            SHS.core.pushCheck(SHS.core.checkOk('opening_lintel_' + op.id, 'openings', comp, 'Sturzbedarf plausibel', { lintelSpanMm: eff.lintelSpanMm }));
        } else if (eff.lintelRequired && eff.lintelSpanMm <= 2400) {
            SHS.core.pushCheck(SHS.core.checkWarn('opening_lintel_' + op.id, 'openings', comp, 'Breiter Sturz, Vorbemessung nötig', 0.78, { lintelSpanMm: eff.lintelSpanMm }));
        } else if (eff.lintelRequired) {
            SHS.core.pushCheck(SHS.core.checkFail('opening_lintel_' + op.id, 'openings', comp, 'Sturzspannweite zu groß für Standardannahme', 1.12, { lintelSpanMm: eff.lintelSpanMm }));
        }

        if (eff.edgeCritical) {
            SHS.core.pushCheck(SHS.core.checkWarn('opening_edge_' + op.id, 'openings', comp, 'Öffnung liegt randkritisch', 0.90, { edgeCritical: true }));
        }
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Zusammenfassung
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.summarize = function () {
    var checks = SHS.state.results.checks || [];
    var groups = { walls: 'ok', openings: 'ok', members: 'ok' };
    var worst = { ok: 0, warn: 1, fail: 2 };

    checks.forEach(function (c) {
        if (!groups.hasOwnProperty(c.group)) return;
        if (worst[c.status] > worst[groups[c.group]]) groups[c.group] = c.status;
    });

    SHS.state.results.summary = {
        walls: { status: groups.walls },
        openings: { status: groups.openings },
        members: { status: groups.members },
        roof: { status: groups.members },
        floor: { status: groups.members }
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Members-Platzhalter (v1)
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.runMemberChecks = function () {
    var span = SHS.state.input.span || 'M';
    var material = SHS.state.input.materialStructural || 'osb3';
    var compFloor = 'floor / span ' + span;
    var compRoof  = 'roof / span ' + span;

    if (material === 'plywood') {
        SHS.core.pushCheck(SHS.core.checkOk('member_floor_' + span, 'members', compFloor, 'Bodenmodul mit Sperrholz-Ansatz plausibel'));
        SHS.core.pushCheck(SHS.core.checkOk('member_roof_' + span, 'members', compRoof, 'Dachmodul mit Sperrholz-Ansatz plausibel'));
    } else {
        SHS.core.pushCheck(SHS.core.checkWarn('member_floor_' + span, 'members', compFloor, 'OSB/3 konservativ ansetzen, Statiker prüfen', 0.72, { material: material }));
        SHS.core.pushCheck(SHS.core.checkWarn('member_roof_' + span, 'members', compRoof, 'OSB/3 konservativ ansetzen, Statiker prüfen', 0.74, { material: material }));
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Exportdaten aufbauen
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildPackage = function () {
    SHS.state.exportPackage = {
        project: {
            generatedAt: SHS.state.input.generatedAt,
            system: SHS.state.input.system,
            span: SHS.state.input.span,
            floors: SHS.state.input.floors,
            roofType: SHS.state.input.roofType,
            materialStructural: SHS.state.input.materialStructural
        },
        geometry: {
            input: SHS.core.clone(SHS.state.input),
            walls: SHS.core.clone(SHS.state.walls),
            openings: SHS.core.clone(SHS.state.openings)
        },
        openingEffects: SHS.core.clone(SHS.state.openingEffects),
        results: SHS.core.clone(SHS.state.results),
        note: 'Strukturelle Vorprüfung. Kein amtlicher Standsicherheitsnachweis.'
    };
    return SHS.state.exportPackage;
};

SHS.export.toJSON = function (pretty) {
    return JSON.stringify(SHS.state.exportPackage || this.buildPackage(), null, pretty ? 2 : 0);
};

// ─────────────────────────────────────────────────────────────────────────────
// UI-Hooks
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.refresh = function () {
    // Optional: von HTML / eigenem UI überschreiben
    if (window.dispatchEvent) {
        try {
            window.dispatchEvent(new CustomEvent('shs:updated', {
                detail: {
                    summary: SHS.state.results.summary,
                    checks: SHS.state.results.checks,
                    warnings: SHS.state.results.warnings,
                    exportPackage: SHS.state.exportPackage
                }
            }));
        } catch (ex) {}
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Hauptlauf
// ─────────────────────────────────────────────────────────────────────────────
SHS.core.resetRun = function () {
    SHS.state.results = { summary:{}, checks:[], warnings:[] };
};

SHS.core.runAll = function () {
    this.resetRun();
    this.collectInput();
    this.buildGridModel();
    this.collectOpenings();
    this.buildWallModel();
    this.applyOpeningsToWalls();
    this.computeWallSegments();
    this.runWallChecks();
    this.runOpeningChecks();
    this.runMemberChecks();
    this.summarize();
    SHS.export.buildPackage();
    SHS.state.meta.lastRun = Date.now();
    SHS.state.meta.ready = true;
    if (SHS.ui && SHS.ui.refresh) SHS.ui.refresh();
    return SHS.state.exportPackage;
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralCore.prototype.initialize = function () {
    console.log('[SHS.core] init v' + SHS.version);
    this._lastHash = '';
    this._debounceMs = 120;
    this._nextRunAt = 0;
};

SHStructuralCore.prototype.makeHash = function () {
    var k = window.SHK;
    var opens = (window.SHO3 && SHO3.core && SHO3.core.list) ? SHO3.core.list() : [];
    var parts = [
        k ? k._sys : '250',
        k ? k._span : 'M',
        k ? k._roofType : 'saddle',
        k ? k._etagen : 1,
        k && k._wallHArr ? k._wallHArr.join(',') : 'XL',
        window.SHM ? SHM.mode : 'osb',
        opens.map(function (op) {
            return [op.id, op.face, op.floor, op.slotStart, op.slots, op.catKey].join('|');
        }).join('||'),
        window.SHG ? Object.keys(SHG.cells || {}).length : 0
    ];
    return parts.join('###');
};

SHStructuralCore.prototype.update = function (dt) {
    if (!SHS.state.meta.autoRun) return;
    if (window.SHK && window.SHK._building) return;

    var hash = this.makeHash();
    if (hash === this._lastHash) return;

    var now = Date.now();
    if (now < this._nextRunAt) return;
    this._nextRunAt = now + this._debounceMs;
    this._lastHash = hash;

    try {
        SHS.core.runAll();
        console.log('[SHS.core] runAll OK');
    } catch (ex) {
        console.warn('[SHS.core] Fehler bei runAll:', ex);
    }
};
