// ============================================================================
// SnapHouse — STRUCTURAL EXPORT v1.0
// PlayCanvas Script Name: "snapHouseStructuralExport"
//
// Ziel:
// - erzeugt ein sauberes Exportpaket für Statiker / Bericht / UI
// - verdichtet Checks, Wände, Öffnungen und Richtungen
// - liefert JSON, Kurzberichte und Ranking kritischer Bauteile
// ============================================================================
var SHStructuralExport = pc.createScript('snapHouseStructuralExport');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.export = SHS.export || {};
SHS.state = SHS.state || {};
SHS.export.version = '1.0';

// ─────────────────────────────────────────────────────────────────────────────
// Hilfsfunktionen
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.clone = function (obj) {
    return JSON.parse(JSON.stringify(obj));
};

SHS.export.num = function (v, fb) {
    var n = Number(v);
    return isNaN(n) ? (fb || 0) : n;
};

SHS.export.round = function (v, digits) {
    var d = Math.pow(10, typeof digits === 'number' ? digits : 3);
    return Math.round(this.num(v, 0) * d) / d;
};

SHS.export.statusWeight = function (status) {
    if (status === 'fail') return 3;
    if (status === 'warn') return 2;
    return 1;
};

SHS.export.sortChecksCritical = function (a, b) {
    var sa = SHS.export.statusWeight(a.status);
    var sb = SHS.export.statusWeight(b.status);
    if (sa !== sb) return sb - sa;

    var ua = typeof a.utilization === 'number' ? a.utilization : -1;
    var ub = typeof b.utilization === 'number' ? b.utilization : -1;
    if (ua !== ub) return ub - ua;

    return String(a.id || '').localeCompare(String(b.id || ''));
};

// ─────────────────────────────────────────────────────────────────────────────
// Projektkopf
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildProjectHeader = function () {
    var input = SHS.state.input || {};
    return {
        name: (window.document && document.getElementById('pmName') && document.getElementById('pmName').value) || 'SnapHouse Projekt',
        generatedAt: input.generatedAt || new Date().toISOString(),
        system: input.system || '250',
        span: input.span || 'M',
        floors: input.floors || 1,
        roofType: input.roofType || 'saddle',
        slopeDirection: input.slopeDirection || 'vorne',
        materialMode: input.materialMode || 'osb',
        materialStructural: input.materialStructural || 'osb3',
        slotMm: input.slotMm || 600,
        lengthModules: input.lengthModules || 0,
        lengthM: input.lengthM || 0,
        widthM: input.widthM || 0,
        note: 'Strukturelle Vorprüfung — kein amtlicher Standsicherheitsnachweis.'
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Check-Auswertung
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.groupChecks = function () {
    var checks = (SHS.state.results && SHS.state.results.checks) ? SHS.state.results.checks.slice() : [];
    var grouped = { walls: [], openings: [], members: [], other: [] };

    for (var i = 0; i < checks.length; i++) {
        var c = checks[i];
        if (grouped[c.group]) grouped[c.group].push(c);
        else grouped.other.push(c);
    }

    Object.keys(grouped).forEach(function (k) {
        grouped[k].sort(SHS.export.sortChecksCritical);
    });

    return grouped;
};

SHS.export.buildStatusSummary = function () {
    var checks = (SHS.state.results && SHS.state.results.checks) ? SHS.state.results.checks : [];
    var out = {
        total: checks.length,
        ok: 0,
        warn: 0,
        fail: 0,
        overall: 'ok'
    };

    for (var i = 0; i < checks.length; i++) {
        var s = checks[i].status || 'ok';
        if (s === 'fail') out.fail++;
        else if (s === 'warn') out.warn++;
        else out.ok++;
    }

    if (out.fail > 0) out.overall = 'fail';
    else if (out.warn > 0) out.overall = 'warn';
    return out;
};

SHS.export.getTopCriticalChecks = function (limit) {
    var checks = (SHS.state.results && SHS.state.results.checks) ? SHS.state.results.checks.slice() : [];
    checks.sort(this.sortChecksCritical);
    return checks.slice(0, typeof limit === 'number' ? limit : 12);
};

// ─────────────────────────────────────────────────────────────────────────────
// Wandexport
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildWallsSummary = function () {
    var walls = SHS.state.walls || {};
    var out = [];

    Object.keys(walls).forEach(function (key) {
        var w = walls[key];
        var structural = w.structural || {};
        out.push({
            key: w.key,
            face: w.face,
            floor: w.floor,
            slotCount: w.slotCount,
            solidSlots: w.metrics ? w.metrics.solidSlots : 0,
            openingSlots: w.metrics ? w.metrics.openingSlots : 0,
            openingDensity: w.metrics ? SHS.export.round(w.metrics.openingDensity, 3) : 0,
            longestSolidSegment: w.metrics ? w.metrics.longestSolidSegment : 0,
            segmentCount: (w.segments || []).length,
            score: SHS.export.round(structural.score || 0, 3),
            grade: structural.grade || 'ok',
            qualified: !!structural.qualified,
            solidRatio: SHS.export.round(structural.solidRatio || 0, 3),
            stackedHits: structural.stackedHits || 0
        });
    });

    out.sort(function (a, b) {
        var sa = SHS.export.statusWeight(a.grade);
        var sb = SHS.export.statusWeight(b.grade);
        if (sa !== sb) return sb - sa;
        return (a.score || 0) - (b.score || 0);
    });

    return out;
};

SHS.export.buildDirectionSummary = function () {
    var dirs = SHS.state.wallDirections || {};
    return {
        x: dirs.x ? SHS.export.clone(dirs.x) : null,
        y: dirs.y ? SHS.export.clone(dirs.y) : null
    };
};

SHS.export.buildWallRanking = function (limit) {
    var walls = this.buildWallsSummary();
    return walls.slice(0, typeof limit === 'number' ? limit : 10);
};

// ─────────────────────────────────────────────────────────────────────────────
// Öffnungsexport
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildOpeningsSummary = function () {
    var list = SHS.state.openings || [];
    var effs = SHS.state.openingEffects || {};
    var out = [];

    for (var i = 0; i < list.length; i++) {
        var op = list[i];
        var eff = effs[op.id] || {};
        out.push({
            id: op.id,
            type: op.type,
            catKey: op.catKey,
            face: op.face,
            floor: op.floor,
            slotStart: op.slotStart,
            slots: op.slots,
            widthMm: (op.slots || 0) * 600,
            lintelRequired: !!eff.lintelRequired,
            lintelSpanMm: eff.lintelSpanMm || 0,
            bracingReduction: eff.bracingReduction || 'none',
            edgeCritical: !!eff.edgeCritical,
            glbName: op.glbName || null
        });
    }

    out.sort(function (a, b) {
        if (a.floor !== b.floor) return a.floor - b.floor;
        if (a.face !== b.face) return String(a.face).localeCompare(String(b.face));
        return (a.slotStart || 0) - (b.slotStart || 0);
    });

    return out;
};

SHS.export.buildCriticalOpenings = function () {
    var items = this.buildOpeningsSummary();
    return items.filter(function (it) {
        return it.edgeCritical || it.lintelSpanMm > 1200 || it.bracingReduction === 'high';
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Notizen für Statiker
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildStatikerNotes = function () {
    var notes = [];
    var header = this.buildProjectHeader();
    var status = this.buildStatusSummary();
    var directions = this.buildDirectionSummary();
    var critWalls = this.buildWallRanking(5);
    var critOpenings = this.buildCriticalOpenings();

    notes.push('Vorprüfung auf Basis des SnapHouse-Konfigurators. Kein prüffähiger Standsicherheitsnachweis.');
    notes.push('Tragmodell basiert auf face/floor/slot-Raster und öffnungsbedingter Reduktion von Vollwandsegmenten.');
    notes.push('Materialansatz aktuell als Modus "' + header.materialStructural + '" geführt und projektspezifisch zu verifizieren.');

    if (status.fail > 0) notes.push('Es liegen ' + status.fail + ' rote Prüfungen vor, die vor Übergabe an die Genehmigungsplanung fachlich aufzulösen sind.');
    else if (status.warn > 0) notes.push('Es liegen ' + status.warn + ' gelbe Prüfungen vor; statische Überprüfung und projektspezifische Nachbemessung empfohlen.');
    else notes.push('Die Vorprüfung zeigt aktuell keine kritischen roten Punkte.');

    if (directions.x) {
        notes.push('Aussteifungsrichtung X: ' + directions.x.grade + ' (qualifizierte Wände: ' + directions.x.qualifiedWalls + ' / erforderlich: ' + directions.x.minQualifiedWalls + ').');
    }
    if (directions.y) {
        notes.push('Aussteifungsrichtung Y: ' + directions.y.grade + ' (qualifizierte Wände: ' + directions.y.qualifiedWalls + ' / erforderlich: ' + directions.y.minQualifiedWalls + ').');
    }

    if (critWalls.length) {
        notes.push('Kritischste Wand: ' + critWalls[0].face + ' / EG' + critWalls[0].floor + ' mit Score ' + critWalls[0].score + '.');
    }
    if (critOpenings.length) {
        notes.push('Kritische Öffnungen erkannt: ' + critOpenings.length + ' (Randnähe / große Sturzspannweite / hohe Bracing-Reduktion).');
    }

    notes.push('Für Deutschland sind Materialdefinition, Lastannahmen, Anschlüsse, Aussteifung und Bemessungswerte durch Tragwerksplaner final zu führen.');
    return notes;
};

// ─────────────────────────────────────────────────────────────────────────────
// Berichtsdaten für HTML / PDF
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildReportData = function () {
    var header = this.buildProjectHeader();
    var summary = this.buildStatusSummary();
    var groupedChecks = this.groupChecks();
    var topChecks = this.getTopCriticalChecks(15);
    var directions = this.buildDirectionSummary();
    var walls = this.buildWallsSummary();
    var openings = this.buildOpeningsSummary();

    return {
        header: header,
        summary: summary,
        groupedChecks: groupedChecks,
        topChecks: topChecks,
        directions: directions,
        walls: walls,
        openings: openings,
        statikerNotes: this.buildStatikerNotes()
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Komplettes Exportpaket
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.buildPackage = function () {
    var pkg = {
        version: SHS.export.version,
        project: this.buildProjectHeader(),
        status: this.buildStatusSummary(),
        geometry: {
            input: this.clone(SHS.state.input || {}),
            gridCellCount: SHS.state.grid && SHS.state.grid.cells ? Object.keys(SHS.state.grid.cells).length : 0,
            walls: this.buildWallsSummary(),
            openings: this.buildOpeningsSummary()
        },
        wallDirections: this.buildDirectionSummary(),
        openingEffects: this.clone(SHS.state.openingEffects || {}),
        checks: {
            grouped: this.groupChecks(),
            topCritical: this.getTopCriticalChecks(20)
        },
        report: this.buildReportData(),
        statikerNotes: this.buildStatikerNotes(),
        meta: {
            exportedAt: new Date().toISOString(),
            source: 'SnapHouse Structural Core',
            disclaimer: 'Strukturelle Vorprüfung — kein amtlicher Standsicherheitsnachweis.'
        }
    };

    SHS.state.exportPackage = pkg;
    return pkg;
};

SHS.export.toJSON = function (pretty) {
    return JSON.stringify(SHS.state.exportPackage || this.buildPackage(), null, pretty ? 2 : 0);
};

SHS.export.downloadJSON = function (filename) {
    var name = filename || 'snaphouse_structural_export.json';
    var data = this.toJSON(true);
    var blob = new Blob([data], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 0);
};

// ─────────────────────────────────────────────────────────────────────────────
// UI Hook
// ─────────────────────────────────────────────────────────────────────────────
SHS.export.emitUpdate = function () {
    if (!window.dispatchEvent) return;
    try {
        window.dispatchEvent(new CustomEvent('shs:export-updated', {
            detail: {
                exportPackage: SHS.state.exportPackage || this.buildPackage(),
                report: (SHS.state.exportPackage && SHS.state.exportPackage.report) || this.buildReportData()
            }
        }));
    } catch (ex) {}
};

SHS.export.refresh = function () {
    this.buildPackage();
    this.emitUpdate();
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralExport.prototype.initialize = function () {
    console.log('[SHS.export] init v' + SHS.export.version);
};

SHStructuralExport.prototype.update = function (dt) {
    // kein permanenter Rebuild nötig; Export wird durch SHS.core.runAll gebaut
};
