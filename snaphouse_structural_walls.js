// ============================================================================
// SnapHouse — STRUCTURAL WALLS v1.0
// PlayCanvas Script Name: "snapHouseStructuralWalls"
//
// Ziel:
// - detaillierte Wand- und Aussteifungsprüfungen
// - Bewertung je Wand, Geschoss und Richtung
// - Bracing-Score / Vollwandreserve / vertikale Schwächung
// - Hook für SHS.core.runAll()
// ============================================================================
var SHStructuralWalls = pc.createScript('snapHouseStructuralWalls');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.walls = SHS.walls || {};
SHS.state = SHS.state || {};
SHS.state.wallDirections = SHS.state.wallDirections || {};

SHS.walls.version = '1.1';

// ─────────────────────────────────────────────────────────────────────────────
// Policy / Parameter
// ─────────────────────────────────────────────────────────────────────────────
// WICHTIG: Aussteifungs-Schwellwerte (minLongestSegment*) werden NICHT mehr
// hier definiert. Sie werden von SHO3.rules.policy gelesen (einzige Quelle).
// Nur Score-Gewichtungen und strukturelle Helferwerte bleiben hier.
SHS.walls.policy = {
    // Öffnungsanteile (eigene Werte für Score-Berechnung, gröber als Regeln)
    maxOpeningDensityOk:           0.30,
    maxOpeningDensityWarn:         0.50,
    // Tragfähigkeits-Score-Gewichtungen
    minSolidRatioForBracingEg:     0.45,
    minSolidRatioForBracingOg:     0.35,
    stackedOpeningPenaltyPerHit:   0.18,
    // Richtungsbewertung
    directionMinQualifiedWalls1F:  2,
    directionMinQualifiedWalls2F:  2,
    directionMinQualifiedWalls3F:  3,
    // Segment-Qualitätsgrenzen
    criticalSegmentLength:         2,
    edgeWeakSegmentLength:         1,
    // OG-Bracing (leichtere Anforderungen als EG, keine eigene SHO3-Policy nötig)
    minLongestSegment2F_OG:        2,
    okLongestSegment2F_OG:         3
};

// ─────────────────────────────────────────────────────────────────────────────
// Bracing-Schwellwerte aus SHO3.rules.policy lesen (single source of truth)
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.getBracingThresholds = function (floors, floor, wallSlotCount) {
    var rp = (window.SHO3 && SHO3.rules && SHO3.rules.policy) ? SHO3.rules.policy : null;
    var n = wallSlotCount || 8;

    if (floors === 1) {
        var minOk = rp ? rp.bracing1F_minOkSeg  : 3;
        var warn  = rp ? rp.bracing1F_warnSeg    : 2;
        return { ok: minOk, warn: warn, fail: warn - 1 };
    }
    if (floors >= 2 && floor === 0) {
        var minFrac  = rp ? rp.bracing2F_EG_minOkFrac : 0.50;
        var altFrac  = rp ? rp.bracing2F_EG_altFrac   : 0.33;
        var floorMin = rp ? rp.bracing2F_EG_floorMin  : 3;
        var floorAlt = rp ? rp.bracing2F_EG_floorAlt  : 2;
        var okSeg    = Math.max(floorMin, Math.min(6, Math.round(n * minFrac)));
        var warnSeg  = Math.max(floorAlt, Math.min(4, Math.round(n * altFrac)));
        return { ok: okSeg, warn: warnSeg, fail: warnSeg - 1 };
    }
    // OG: eigene (lockerere) Grenzen bleiben in SHS.walls.policy
    return {
        ok:   this.policy.okLongestSegment2F_OG  || 3,
        warn: this.policy.minLongestSegment2F_OG || 2,
        fail: 1
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Hilfsfunktionen
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.getAllWalls = function () {
    return SHS.state.walls || {};
};

SHS.walls.getWall = function (face, floor) {
    var key = SHS.core.wallKey(face, floor);
    return SHS.state.walls[key] || null;
};

SHS.walls.getFacesByDirection = function (dir) {
    if (dir === 'x') return ['south', 'north'];
    if (dir === 'y') return ['east', 'west'];
    return [];
};

SHS.walls.getDirectionForFace = function (face) {
    if (face === 'south' || face === 'north') return 'x';
    if (face === 'east' || face === 'west') return 'y';
    return null;
};

SHS.walls.countSegmentsAtLeast = function (segments, minLength) {
    var n = 0;
    for (var i = 0; i < segments.length; i++) {
        if ((segments[i].length || 0) >= minLength) n++;
    }
    return n;
};

SHS.walls.getLongestSegment = function (segments) {
    var m = 0;
    for (var i = 0; i < segments.length; i++) {
        if ((segments[i].length || 0) > m) m = segments[i].length;
    }
    return m;
};

SHS.walls.getSolidRatio = function (wall) {
    if (!wall || !wall.slotCount) return 0;
    var solid = wall.metrics ? (wall.metrics.solidSlots || 0) : 0;
    return solid / wall.slotCount;
};

SHS.walls.getOpeningDensity = function (wall) {
    if (!wall || !wall.slotCount) return 0;
    return wall.metrics ? (wall.metrics.openingDensity || 0) : 0;
};

SHS.walls.getOpeningsOnWall = function (face, floor) {
    var out = [];
    var list = SHS.state.openings || [];
    for (var i = 0; i < list.length; i++) {
        if (list[i].face === face && list[i].floor === floor) out.push(list[i]);
    }
    return out;
};

SHS.walls.normalizeScore = function (score) {
    if (score < 0) return 0;
    if (score > 1) return 1;
    return score;
};

// ─────────────────────────────────────────────────────────────────────────────
// Vertikale Schwächung: Öffnungen übereinander
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.buildVerticalOpeningMap = function () {
    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    var map = {};
    var faces = ['south', 'north', 'east', 'west'];

    for (var fi = 0; fi < floors; fi++) {
        for (var f = 0; f < faces.length; f++) {
            var face = faces[f];
            var wall = this.getWall(face, fi);
            if (!wall) continue;
            var key = SHS.core.wallKey(face, fi);
            map[key] = {};
            for (var s = 0; s < wall.slotCount; s++) {
                map[key][s] = wall.slots[s] && wall.slots[s].state === 'opening';
            }
        }
    }
    return map;
};

SHS.walls.computeStackedOpeningPenalty = function (face, floor) {
    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    if (floors <= 1) return { hits: 0, penalty: 0 };

    var wall = this.getWall(face, floor);
    if (!wall) return { hits: 0, penalty: 0 };

    var hits = 0;
    var current = wall;
    var above = this.getWall(face, floor + 1);
    var below = this.getWall(face, floor - 1);

    for (var s = 0; s < current.slotCount; s++) {
        var isOpening = current.slots[s] && current.slots[s].state === 'opening';
        if (!isOpening) continue;

        var aboveOpening = !!(above && above.slots[s] && above.slots[s].state === 'opening');
        var belowOpening = !!(below && below.slots[s] && below.slots[s].state === 'opening');
        if (aboveOpening || belowOpening) hits++;
    }

    var penalty = hits * this.policy.stackedOpeningPenaltyPerHit;
    return { hits: hits, penalty: penalty };
};

// ─────────────────────────────────────────────────────────────────────────────
// Bracing-Score pro Wand
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.computeWallScore = function (wall) {
    if (!wall || !wall.slotCount) {
        return {
            score: 0,
            solidRatio: 0,
            openingDensity: 1,
            longestSegment: 0,
            stackedHits: 0,
            stackedPenalty: 0,
            qualified: false,
            grade: 'fail'
        };
    }

    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    var solidRatio = this.getSolidRatio(wall);
    var openingDensity = this.getOpeningDensity(wall);
    var longestSegment = this.getLongestSegment(wall.segments || []);
    var segCount2 = this.countSegmentsAtLeast(wall.segments || [], 2);
    var stacked = this.computeStackedOpeningPenalty(wall.face, wall.floor);

    var base = 0;
    base += solidRatio * 0.45;
    base += Math.min(longestSegment / Math.max(1, wall.slotCount), 1) * 0.35;
    base += Math.min(segCount2 / 3, 1) * 0.10;
    base += Math.max(0, 1 - openingDensity) * 0.10;
    base -= stacked.penalty;

    var score = this.normalizeScore(base);

    var minSolid = (floors >= 2 && wall.floor === 0)
        ? this.policy.minSolidRatioForBracingEg
        : this.policy.minSolidRatioForBracingOg;

    // Mindest-Segmentlänge aus SHO3.rules.policy (single source of truth)
    var t = this.getBracingThresholds(floors, wall.floor, wall.slotCount);
    var minLongest = t.warn; // Qualifikation ab WARN-Schwellwert (= 1,2 m bei 1F)

    var qualified = (solidRatio >= minSolid && longestSegment >= minLongest);
    var grade = 'ok';
    if (score < 0.45 || !qualified) grade = 'fail';
    else if (score < 0.65) grade = 'warn';

    return {
        score: score,
        solidRatio: solidRatio,
        openingDensity: openingDensity,
        longestSegment: longestSegment,
        segmentsAtLeast2: segCount2,
        stackedHits: stacked.hits,
        stackedPenalty: stacked.penalty,
        qualified: qualified,
        grade: grade
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen pro Wand
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.checkWallReserve = function (wall) {
    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    var comp = wall.face + ' / EG' + wall.floor;
    var longest = this.getLongestSegment(wall.segments || []);

    // Schwellwerte via Bridge aus SHO3.rules.policy (single source of truth)
    var t = this.getBracingThresholds(floors, wall.floor, wall.slotCount);

    if (longest >= t.ok) {
        SHS.core.pushCheck(SHS.core.checkOk('walls_reserve_' + wall.key, 'walls', comp,
            'Zusammenhängende Vollwand ausreichend', { longestSegment: longest, threshold: t.ok }));
    } else if (longest >= t.warn) {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_reserve_' + wall.key, 'walls', comp,
            'Zusammenhängende Vollwand knapp', 0.78,
            { longestSegment: longest, threshold: t.ok, warnThreshold: t.warn }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_reserve_' + wall.key, 'walls', comp,
            'Zusammenhängende Vollwand zu kurz', 1.10,
            { longestSegment: longest, threshold: t.ok }));
    }
};

SHS.walls.checkWallOpeningDensity = function (wall) {
    var comp = wall.face + ' / EG' + wall.floor;
    var d = this.getOpeningDensity(wall);

    if (d <= this.policy.maxOpeningDensityOk) {
        SHS.core.pushCheck(SHS.core.checkOk('walls_density_' + wall.key, 'walls', comp, 'Öffnungsanteil unkritisch', { openingDensity: d }));
    } else if (d <= this.policy.maxOpeningDensityWarn) {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_density_' + wall.key, 'walls', comp, 'Öffnungsanteil erhöht', d, { openingDensity: d }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_density_' + wall.key, 'walls', comp, 'Öffnungsanteil zu hoch', d, { openingDensity: d }));
    }
};

SHS.walls.checkWallSegmentsPattern = function (wall) {
    var comp = wall.face + ' / EG' + wall.floor;
    var segments = wall.segments || [];
    var seg2 = this.countSegmentsAtLeast(segments, 2);
    var longest = this.getLongestSegment(segments);

    if (segments.length === 0) {
        SHS.core.pushCheck(SHS.core.checkFail('walls_pattern_' + wall.key, 'walls', comp, 'Keine tragenden Vollwandsegmente vorhanden', 1.20, { segments: segments }));
        return;
    }

    if (longest <= this.policy.edgeWeakSegmentLength && segments.length >= 3) {
        SHS.core.pushCheck(SHS.core.checkFail('walls_pattern_' + wall.key, 'walls', comp, 'Wand ist zu stark zerstückelt', 1.12, { segments: segments }));
        return;
    }

    if (seg2 >= 2) {
        SHS.core.pushCheck(SHS.core.checkOk('walls_pattern_' + wall.key, 'walls', comp, 'Segmentverteilung plausibel', { segmentsAtLeast2: seg2 }));
    } else if (longest >= this.policy.criticalSegmentLength) {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_pattern_' + wall.key, 'walls', comp, 'Nur wenige tragende Segmente vorhanden', 0.73, { segmentsAtLeast2: seg2 }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_pattern_' + wall.key, 'walls', comp, 'Segmentverteilung kritisch', 1.05, { segmentsAtLeast2: seg2 }));
    }
};

SHS.walls.checkVerticalWeakening = function (wall) {
    var comp = wall.face + ' / EG' + wall.floor;
    var stacked = this.computeStackedOpeningPenalty(wall.face, wall.floor);

    if (stacked.hits === 0) {
        SHS.core.pushCheck(SHS.core.checkOk('walls_vertical_' + wall.key, 'walls', comp, 'Keine vertikal fluchtenden Öffnungen', { hits: 0 }));
    } else if (stacked.hits <= 1) {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_vertical_' + wall.key, 'walls', comp, 'Vertikal fluchtende Öffnung erkannt', 0.70, { hits: stacked.hits }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_vertical_' + wall.key, 'walls', comp, 'Mehrere vertikal fluchtende Öffnungen', 1.00, { hits: stacked.hits }));
    }
};

SHS.walls.runChecksForWall = function (wall) {
    if (!wall) return;

    wall.structural = this.computeWallScore(wall);
    this.checkWallReserve(wall);
    this.checkWallOpeningDensity(wall);
    this.checkWallSegmentsPattern(wall);
    this.checkVerticalWeakening(wall);

    var comp = wall.face + ' / EG' + wall.floor;
    if (wall.structural.grade === 'ok') {
        SHS.core.pushCheck(SHS.core.checkOk('walls_score_' + wall.key, 'walls', comp, 'Bracing-Score gut', { score: wall.structural.score }));
    } else if (wall.structural.grade === 'warn') {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_score_' + wall.key, 'walls', comp, 'Bracing-Score knapp', wall.structural.score, { score: wall.structural.score }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_score_' + wall.key, 'walls', comp, 'Bracing-Score unzureichend', wall.structural.score, { score: wall.structural.score }));
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Richtungsbewertung X / Y
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.computeDirectionSummary = function (dir) {
    var faces = this.getFacesByDirection(dir);
    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    var items = [];
    var qualified = 0;
    var totalScore = 0;
    var count = 0;

    for (var fl = 0; fl < floors; fl++) {
        for (var i = 0; i < faces.length; i++) {
            var wall = this.getWall(faces[i], fl);
            if (!wall) continue;
            var structural = wall.structural || this.computeWallScore(wall);
            items.push({ key: wall.key, face: wall.face, floor: wall.floor, score: structural.score, qualified: structural.qualified, grade: structural.grade });
            if (structural.qualified) qualified++;
            totalScore += structural.score;
            count++;
        }
    }

    var avgScore = count ? (totalScore / count) : 0;
    var minQualified = floors >= 3
        ? this.policy.directionMinQualifiedWalls3F
        : (floors >= 2 ? this.policy.directionMinQualifiedWalls2F : this.policy.directionMinQualifiedWalls1F);

    var grade = 'ok';
    if (qualified < minQualified || avgScore < 0.45) grade = 'fail';
    else if (qualified === minQualified || avgScore < 0.65) grade = 'warn';

    return {
        direction: dir,
        walls: items,
        qualifiedWalls: qualified,
        minQualifiedWalls: minQualified,
        averageScore: avgScore,
        grade: grade
    };
};

SHS.walls.pushDirectionChecks = function (summary) {
    var comp = summary.direction === 'x' ? 'Aussteifung X' : 'Aussteifung Y';

    if (summary.grade === 'ok') {
        SHS.core.pushCheck(SHS.core.checkOk('walls_dir_' + summary.direction, 'walls', comp, 'Aussteifungsrichtung plausibel', {
            qualifiedWalls: summary.qualifiedWalls,
            minQualifiedWalls: summary.minQualifiedWalls,
            averageScore: summary.averageScore
        }));
    } else if (summary.grade === 'warn') {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_dir_' + summary.direction, 'walls', comp, 'Aussteifungsrichtung knapp', summary.averageScore, {
            qualifiedWalls: summary.qualifiedWalls,
            minQualifiedWalls: summary.minQualifiedWalls,
            averageScore: summary.averageScore
        }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_dir_' + summary.direction, 'walls', comp, 'Aussteifungsrichtung unzureichend', summary.averageScore, {
            qualifiedWalls: summary.qualifiedWalls,
            minQualifiedWalls: summary.minQualifiedWalls,
            averageScore: summary.averageScore
        }));
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Öffnungen übereinander explizit je Wandzug prüfen
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.checkStackedOpeningsByFace = function (face) {
    var floors = SHS.state.input ? (SHS.state.input.floors || 1) : 1;
    if (floors <= 1) return;

    var maxHits = 0;
    for (var fl = 0; fl < floors; fl++) {
        var stacked = this.computeStackedOpeningPenalty(face, fl);
        if (stacked.hits > maxHits) maxHits = stacked.hits;
    }

    var comp = 'Wandzug ' + face;
    if (maxHits === 0) {
        SHS.core.pushCheck(SHS.core.checkOk('walls_stack_face_' + face, 'walls', comp, 'Keine vertikale Öffnungsflucht im Wandzug', { maxHits: 0 }));
    } else if (maxHits === 1) {
        SHS.core.pushCheck(SHS.core.checkWarn('walls_stack_face_' + face, 'walls', comp, 'Einzelne vertikale Öffnungsflucht im Wandzug', 0.72, { maxHits: maxHits }));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail('walls_stack_face_' + face, 'walls', comp, 'Mehrfache vertikale Öffnungsfluchten im Wandzug', 1.02, { maxHits: maxHits }));
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Public Runner
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.runChecks = function () {
    var all = this.getAllWalls();
    var keys = Object.keys(all);
    var i;

    SHS.state.wallDirections = {};

    for (i = 0; i < keys.length; i++) {
        this.runChecksForWall(all[keys[i]]);
    }

    var dirX = this.computeDirectionSummary('x');
    var dirY = this.computeDirectionSummary('y');
    SHS.state.wallDirections.x = dirX;
    SHS.state.wallDirections.y = dirY;

    this.pushDirectionChecks(dirX);
    this.pushDirectionChecks(dirY);

    this.checkStackedOpeningsByFace('south');
    this.checkStackedOpeningsByFace('north');
    this.checkStackedOpeningsByFace('east');
    this.checkStackedOpeningsByFace('west');
};

// ─────────────────────────────────────────────────────────────────────────────
// Integration in SHS.core.runAll()
// ─────────────────────────────────────────────────────────────────────────────
SHS.walls.patchCoreRunner = function () {
    if (!SHS.core || !SHS.core.runAll || SHS.walls._patchedCoreRunner) return false;

    var originalRunAll = SHS.core.runAll;
    SHS.core.runAll = function () {
        SHS.core.resetRun();
        SHS.core.collectInput();
        SHS.core.buildGridModel();
        SHS.core.collectOpenings();
        SHS.core.buildWallModel();
        SHS.core.applyOpeningsToWalls();
        SHS.core.computeWallSegments();

        // Alt + Neu: bisherige Basischecks optional weiterlaufen lassen
        if (typeof SHS.core.runWallChecks === 'function') SHS.core.runWallChecks();
        if (typeof SHS.walls.runChecks === 'function') SHS.walls.runChecks();
        if (typeof SHS.core.runOpeningChecks === 'function') SHS.core.runOpeningChecks();
        if (typeof SHS.core.runMemberChecks === 'function') SHS.core.runMemberChecks();

        SHS.core.summarize();
        SHS.export.buildPackage();
        SHS.state.meta.lastRun = Date.now();
        SHS.state.meta.ready = true;
        if (SHS.ui && SHS.ui.refresh) SHS.ui.refresh();
        return SHS.state.exportPackage;
    };

    SHS.walls._patchedCoreRunner = true;
    console.log('[SHS.walls] SHS.core.runAll gepatcht');
    return true;
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralWalls.prototype.initialize = function () {
    console.log('[SHS.walls] init v' + SHS.walls.version +
        ' — Aussteifungs-Schwellwerte delegiert an SHO3.rules.policy (single source of truth)');
    setTimeout(function () {
        SHS.walls.patchCoreRunner();
    }, 50);
};

SHStructuralWalls.prototype.update = function (dt) {
    if (!SHS.walls._patchedCoreRunner && SHS.core && SHS.core.runAll) {
        SHS.walls.patchCoreRunner();
    }
};
