// ============================================================================
// SnapHouse — OPENINGS RULES v1.1
// PlayCanvas Script Name: "snapHouseOpeningsRules"
// ============================================================================
var SHOpeningsRules = pc.createScript('snapHouseOpeningsRules');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;

SHO3.rulesVersion = '1.3';
SHO3.rules = SHO3.rules || {};

SHO3.rules.ok = function (code, message, extra) { return { ok: true, severity: 'ok', code: code || 'OK', message: message || 'Setzen erlaubt', extra: extra || {} }; };
SHO3.rules.warn = function (code, message, extra) { return { ok: true, severity: 'warn', code: code || 'WARN', message: message || 'Setzen erlaubt, aber mit Hinweis', extra: extra || {} }; };
SHO3.rules.error = function (code, message, extra) { return { ok: false, severity: 'error', code: code || 'ERROR', message: message || 'Setzen nicht erlaubt', extra: extra || {} }; };

// Policy: eine Datei snaphouse_openings_policy_shared.js (vor diesem Script laden)
SHO3.rules.policy = (typeof window !== 'undefined' && window.SH_OPENINGS_POLICY) ? window.SH_OPENINGS_POLICY : {
    minEdgeSolidSlots: 1, minGapBetweenOpenings: 1, maxConsecutiveRooflights: 2,
    allowThreeStoreysOnlyInExpertMode: false, enforceExpertOnly: false,
    bracing1F_minOkSeg: 3, bracing1F_warnSeg: 2, bracing1F_altSegLen: 2,
    bracing2F_EG_minOkFrac: 0.50, bracing2F_EG_altFrac: 0.33, bracing2F_EG_floorMin: 3, bracing2F_EG_floorAlt: 2,
    maxOpeningRatioOk: 0.45, maxOpeningRatioWarn: 0.65
};

SHO3.rules.getMode = function () { return (SHO3.state && SHO3.state.mode) ? SHO3.state.mode : { expert: false }; };
SHO3.rules.isExpertMode = function () { return !!this.getMode().expert; };
SHO3.rules.getFloorCount = function () { return (SHO3.core && SHO3.core.getFloorCount) ? SHO3.core.getFloorCount() : 1; };
SHO3.rules.getWallArray = function (face, floor) { return (SHO3.core && SHO3.core.ensureLogicalWall) ? SHO3.core.ensureLogicalWall(face, floor).slice() : []; };
SHO3.rules.getOccupied = function (face, floor) { return (SHO3.core && SHO3.core.getOccupied) ? SHO3.core.getOccupied(face, floor) : {}; };
SHO3.rules.getCat = function (catKey) { return (SHO3.cat && SHO3.cat.get) ? SHO3.cat.get(catKey) : null; };
SHO3.rules.isRoofFace = function (face) {
    return face === 'roof-front' || face === 'roof-back' || face === 'roof';
};
SHO3.rules.getPhysicalSlotCount = function (face, floor) {
    var wall = this.getWallArray(face, floor), n = wall.length;
    if (this.isRoofFace(face) && window.SHK) {
        var roofSlots = parseInt(window.SHK._nWallsX_ref, 10);
        if (!isNaN(roofSlots) && roofSlots > 0) return roofSlots;
    }
    return n;
};

SHO3.rules.simulateWall = function (face, floor, slotStart, slots) {
    var wall = this.getWallArray(face, floor);
    var out = wall.slice();
    for (var i = slotStart; i < slotStart + slots; i++) if (i >= 0 && i < out.length) out[i] = 'opening';
    return out;
};

SHO3.rules.getSolidSegments = function (wall) {
    var segs = [], count = 0;
    for (var i = 0; i < wall.length; i++) {
        if (wall[i] === 'solid') count++;
        else { if (count > 0) segs.push(count); count = 0; }
    }
    if (count > 0) segs.push(count);
    return segs;
};

SHO3.rules.maxSegment = function (segments) { var m = 0; for (var i = 0; i < segments.length; i++) if (segments[i] > m) m = segments[i]; return m; };
SHO3.rules.countSegmentsAtLeast = function (segments, minLen) { var n = 0; for (var i = 0; i < segments.length; i++) if (segments[i] >= minLen) n++; return n; };

SHO3.rules.checkCatalog = function (catKey) {
    if (!this.getCat(catKey)) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    return this.ok('CAT_OK', 'Katalogeintrag gefunden');
};

SHO3.rules.checkExpertOnly = function (catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    if (!this.policy.enforceExpertOnly) return this.ok('EXPERT_POLICY_OFF', 'Expert-only-Prüfung deaktiviert');
    if (cat.expertOnly && !this.isExpertMode()) return this.error('EXPERT_ONLY', 'Diese Öffnung ist nur im Expertenmodus erlaubt');
    return this.ok('EXPERT_OK', 'Expertenmodus-Regel erfüllt');
};

SHO3.rules.checkStoreyPolicy = function () {
    var floors = this.getFloorCount();
    if (floors < 3) return this.ok('STOREYS_OK', 'Geschosszahl unkritisch');
    // 3 Geschosse: immer nur Warnung, kein harter Block — Statiker-Hinweis reicht
    return this.warn('THREE_STOREYS_WARN', '3 Geschosse: Tragwerksplaner empfohlen');
};

SHO3.rules.checkAllowedSize = function (catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    if (!SHO3.cat || !SHO3.cat.isAllowedSlotSize(cat.slots)) return this.error('SIZE_NOT_ALLOWED', 'Diese Öffnungsbreite ist nicht als Standardgröße zulässig');
    return this.ok('SIZE_OK', 'Öffnungsgröße zulässig');
};

SHO3.rules.checkWallBounds = function (face, floor, slotStart, slots) {
    var n = this.getPhysicalSlotCount(face, floor);
    if (!n) return this.error('WALL_EMPTY', 'Für diese Wand konnten keine Slots ermittelt werden');
    if (slotStart < 0) return this.error('START_NEGATIVE', 'Start-Slot liegt außerhalb der Wand');
    if (slotStart + slots > n) return this.error('END_OUT_OF_BOUNDS', 'Öffnung ragt über das Wandende hinaus');
    return this.ok('BOUNDS_OK', 'Wandbereich gültig', { wallSlots: n });
};

SHO3.rules.checkEdgeRule = function (face, floor, slotStart, slots, catKey) {
    var n = this.getPhysicalSlotCount(face, floor);
    if (!n) return this.error('WALL_EMPTY', 'Für diese Wand konnten keine Slots ermittelt werden');

    // Per-Modul minDistanceToCorner hat Vorrang vor globalem Policy-Wert
    var cat = catKey ? this.getCat(catKey) : null;
    var minEdge = (cat && typeof cat.minDistanceToCorner === 'number')
        ? cat.minDistanceToCorner
        : this.policy.minEdgeSolidSlots;

    var leftFree  = slotStart;                 // Slots zwischen Wandanfang und Öffnung
    var rightFree = n - (slotStart + slots);   // Slots zwischen Öffnungsende und Wandende

    if (leftFree < minEdge) {
        var needMore = minEdge - leftFree;
        return this.error('EDGE_LEFT_BLOCKED',
            '← ' + needMore + ' Slot(s) nach rechts verschieben (mind. ' + minEdge + ' freier Block am Rand)',
            { direction: 'left', freeSlots: leftFree, required: minEdge, moveRight: needMore });
    }
    if (rightFree < minEdge) {
        var needMore2 = minEdge - rightFree;
        return this.error('EDGE_RIGHT_BLOCKED',
            needMore2 + ' Slot(s) nach links verschieben →  (mind. ' + minEdge + ' freier Block am Rand)',
            { direction: 'right', freeSlots: rightFree, required: minEdge, moveLeft: needMore2 });
    }
    return this.ok('EDGE_OK', 'Randabstand erfüllt', { leftFree: leftFree, rightFree: rightFree, required: minEdge });
};

SHO3.rules.checkOverlap = function (face, floor, slotStart, slots) {
    var occ = this.getOccupied(face, floor);
    for (var i = slotStart; i < slotStart + slots; i++) if (occ[i]) return this.error('OVERLAP', 'Dieser Bereich ist bereits belegt', { conflictOpeningId: occ[i].id });
    return this.ok('OVERLAP_OK', 'Keine Überlappung');
};

SHO3.rules.checkGapRule = function (face, floor, slotStart, slots) {
    var occ = this.getOccupied(face, floor), minGap = this.policy.minGapBetweenOpenings;
    for (var i = slotStart - minGap; i <= slotStart - 1; i++) if (occ[i]) return this.error('GAP_LEFT_FAIL', 'Zwischen Öffnungen muss mindestens 1 voller Wandblock bleiben');
    for (var j = slotStart + slots; j <= slotStart + slots + minGap - 1; j++) if (occ[j]) return this.error('GAP_RIGHT_FAIL', 'Zwischen Öffnungen muss mindestens 1 voller Wandblock bleiben');
    return this.ok('GAP_OK', 'Abstandsregel erfüllt');
};

SHO3.rules.checkFaceTypeCompatibility = function (face, catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    var isRoofFace = (face === 'roof-front' || face === 'roof-back' || face === 'roof');
    var isRoofType = (cat.type === 'skylight');
    if (isRoofType && !isRoofFace) return this.error('SKYLIGHT_ON_WALL', 'Dachfenster können nur auf dem Dach gesetzt werden');
    if (!isRoofType && isRoofFace) return this.error('WALL_OPENING_ON_ROOF', 'Fenster und Türen können nicht auf dem Dach gesetzt werden');
    return this.ok('FACE_TYPE_OK', 'Fläche und Öffnungstyp passen zusammen');
};

SHO3.rules.checkBracing = function (face, floor, slotStart, slots) {
    if (face === 'roof-front' || face === 'roof-back' || face === 'roof') return this.ok('BRACING_NOT_APPLICABLE', 'Bracing-Regel für Dach nicht anwendbar');
    var floors = this.getFloorCount();
    var wall = this.simulateWall(face, floor, slotStart, slots);
    var segs = this.getSolidSegments(wall);
    var floorIdx = parseInt(floor, 10);
    if (isNaN(floorIdx)) floorIdx = 0;
    var shared = (typeof window !== 'undefined' && window.SH_openingsShared) ? window.SH_openingsShared : null;
    if (shared && typeof shared.evaluateBracingWall === 'function') {
        var r = shared.evaluateBracingWall(wall, { floorCount: floors, floorIndex: floorIdx, isRoofFace: false });
        if (r.severity === 'ok') return this.ok(r.code, r.msg || 'OK', { segments: segs });
        if (r.severity === 'warn') return this.warn(r.code, r.msg, { segments: segs });
        return this.error(r.code, r.msg, { segments: segs });
    }
    return this.error('BRACING_NO_SHARED', 'snaphouse_openings_policy_shared.js fehlt — vor openings_rules laden');
};

// checkEngineeringFlag ersetzt checkLintelWarning:
// WikiHouse-Module haben bereits einen integrierten Sturz (lintelIntegrated: true).
// Ein allgemeiner "große Öffnung → Sturz prüfen"-Hinweis ist daher für Standard-Module
// falsch. Stattdessen wird nur gewarnt, wenn das Modul tatsächlich einen Tragwerksplaner
// erfordert (requiresEngineering: true im Katalog).
SHO3.rules.checkEngineeringFlag = function (catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    if (cat.requiresEngineering)
        return this.warn('ENGINEERING_REQUIRED',
            '⚠ Tragwerksplaner erforderlich — dieses Modul erfordert statischen Nachweis',
            { catId: catKey, structuralImpactClass: cat.structuralImpactClass || 'high' });
    return this.ok('ENGINEERING_NOT_REQUIRED', 'Kein separater Tragwerksnachweis erforderlich');
};

// checkOpeningDensity: Öffnungsanteil pro Wandfläche prüfen
// Verhindert, dass eine Wand zu stark aufgelöst wird, auch wenn Bracing noch rechnerisch OK.
SHO3.rules.checkOpeningDensity = function (face, floor, slotStart, slots) {
    if (face === 'roof-front' || face === 'roof-back' || face === 'roof')
        return this.ok('DENSITY_ROOF_NA', 'Öffnungsanteil nicht relevant für Dachflächen');

    var wall = this.getWallArray(face, floor), n = wall.length;
    if (!n) return this.ok('DENSITY_EMPTY_WALL', 'Keine Slots ermittelbar');

    var simWall = this.simulateWall(face, floor, slotStart, slots);
    var openingCount = 0;
    for (var i = 0; i < simWall.length; i++) {
        if (simWall[i] === 'opening') openingCount++;
    }
    var ratio = openingCount / n;
    var shared = (typeof window !== 'undefined' && window.SH_openingsShared) ? window.SH_openingsShared : null;
    if (shared && typeof shared.evaluateOpeningDensity === 'function') {
        var r = shared.evaluateOpeningDensity(simWall, { isRoofFace: false });
        if (r.severity === 'ok') return this.ok(r.code, r.msg, { ratio: ratio, openingSlots: openingCount, totalSlots: n });
        if (r.severity === 'warn') return this.warn(r.code, r.msg, { ratio: ratio, openingSlots: openingCount, totalSlots: n });
        return this.error(r.code, r.msg, { ratio: ratio, openingSlots: openingCount, totalSlots: n });
    }
    return this.error('DENSITY_NO_SHARED', 'snaphouse_openings_policy_shared.js fehlt');
};

SHO3.rules.checkRooflightRowRule = function (face, floor, slotStart, slots, catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');
    if (cat.type !== 'skylight') return this.ok('ROOFLIGHT_RULE_NOT_APPLICABLE', 'Keine Dachfenster-Regel nötig');
    var wall = this.simulateWall(face, floor, slotStart, slots);
    var shared = (typeof window !== 'undefined' && window.SH_openingsShared) ? window.SH_openingsShared : null;
    if (shared && typeof shared.evaluateRooflightRow === 'function') {
        var r = shared.evaluateRooflightRow(wall, true);
        if (r.severity === 'ok') return this.ok(r.code, r.msg || 'Dachfenster-Regel erfüllt');
        if (r.severity === 'warn') return this.warn(r.code, r.msg);
        return this.error(r.code, r.msg);
    }
    return this.error('ROOFLIGHT_NO_SHARED', 'snaphouse_openings_policy_shared.js fehlt');
};

SHO3.rules.canPlaceOpening = function (face, floor, slotStart, catKey) {
    var cat = this.getCat(catKey);
    if (!cat) return this.error('CAT_NOT_FOUND', 'Unbekannter Öffnungstyp');

    var warnings = [], r, slots = cat.slots;
    r = this.checkCatalog(catKey);                              if (!r.ok) return r;
    r = this.checkFaceTypeCompatibility(face, catKey);          if (!r.ok) return r;
    r = this.checkExpertOnly(catKey);                           if (!r.ok) return r;
    r = this.checkStoreyPolicy();      if (!r.ok) return r;     if (r.severity === 'warn') warnings.push(r);
    r = this.checkAllowedSize(catKey);                          if (!r.ok) return r;
    r = this.checkWallBounds(face, floor, slotStart, slots);    if (!r.ok) return r;
    // Randabstand: catKey übergeben damit minDistanceToCorner pro Modul geprüft wird
    r = this.checkEdgeRule(face, floor, slotStart, slots, catKey); if (!r.ok) return r;
    r = this.checkOverlap(face, floor, slotStart, slots);       if (!r.ok) return r;
    r = this.checkGapRule(face, floor, slotStart, slots);       if (!r.ok) return r;
    r = this.checkBracing(face, floor, slotStart, slots);       if (!r.ok) return r; if (r.severity === 'warn') warnings.push(r);
    r = this.checkOpeningDensity(face, floor, slotStart, slots); if (!r.ok) return r; if (r.severity === 'warn') warnings.push(r);
    r = this.checkEngineeringFlag(catKey);                      if (r.severity === 'warn') warnings.push(r);
    r = this.checkRooflightRowRule(face, floor, slotStart, slots, catKey); if (!r.ok) return r; if (r.severity === 'warn') warnings.push(r);
    if (warnings.length > 0) return this.warn('PLACE_WARN', warnings[0].message, { warnings: warnings });
    return this.ok('PLACE_OK', 'Setzen erlaubt');
};

SHOpeningsRules.prototype.initialize = function () {
    console.log('[SHO3.rules] init v' + SHO3.rulesVersion +
        ' — Policy/Auswertung: snaphouse_openings_policy_shared.js' +
        ' | checkEdgeRule: per-Modul minDistanceToCorner' +
        ' | checkEngineeringFlag ersetzt checkLintelWarning' +
        ' | checkOpeningDensity / Bracing / Dachfenster-Reihe → SH_openingsShared');
};
