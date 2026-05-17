/* ============================================================
 *  snaphouse_openings_policy_shared.js
 *  Eine Quelle für WikiHouse-Öffnungs-/Aussteifungs-Policy + reine
 *  Auswertungen (ohne PlayCanvas / ohne SHO3.core).
 *
 *  Ladereihenfolge: VOR snaphouse_openings_rules.js und optional
 *  im Grundriss-Editor per <script src="...">.
 * ============================================================ */
(function (global) {
    'use strict';

    var POLICY = {
        minEdgeSolidSlots: 1,
        minGapBetweenOpenings: 1,
        maxConsecutiveRooflights: 2,
        allowThreeStoreysOnlyInExpertMode: false,
        enforceExpertOnly: false,
        bracing1F_minOkSeg: 3,
        bracing1F_warnSeg: 2,
        bracing1F_altSegLen: 2,
        bracing2F_EG_minOkFrac: 0.50,
        bracing2F_EG_altFrac: 0.33,
        bracing2F_EG_floorMin: 3,
        bracing2F_EG_floorAlt: 2,
        maxOpeningRatioOk: 0.45,
        maxOpeningRatioWarn: 0.65
    };

    function getPolicy() {
        return POLICY;
    }

    function getSolidSegments(wall) {
        var segs = [], count = 0;
        for (var i = 0; i < wall.length; i++) {
            if (wall[i] === 'solid') count++;
            else { if (count > 0) segs.push(count); count = 0; }
        }
        if (count > 0) segs.push(count);
        return segs;
    }

    function maxSegment(segments) {
        var m = 0;
        for (var i = 0; i < segments.length; i++) if (segments[i] > m) m = segments[i];
        return m;
    }

    function countSegmentsAtLeast(segments, minLen) {
        var n = 0;
        for (var i = 0; i < segments.length; i++) if (segments[i] >= minLen) n++;
        return n;
    }

    /**
     * @param {string[]} wall — 'solid' | 'opening'
     * @param {{floorCount:number,floorIndex:number,isRoofFace?:boolean}} ctx
     * @returns {{severity:'ok'|'warn'|'err',msg:string,code:string}}
     */
    function evaluateBracingWall(wall, ctx) {
        var p = POLICY;
        if (ctx.isRoofFace) return { severity: 'ok', msg: '', code: 'BRACING_NA_ROOF' };

        var n = wall.length;
        if (!n) return { severity: 'ok', msg: '', code: 'EMPTY' };

        var segs = getSolidSegments(wall);
        var maxSeg = maxSegment(segs);
        var floors = ctx.floorCount | 0;
        var floorIdx = ctx.floorIndex | 0;

        if (floors === 1) {
            if (maxSeg >= p.bracing1F_minOkSeg)
                return { severity: 'ok', msg: '≥1,8 m Vollwand ✓', code: 'BRACING_OK_1F' };
            if (countSegmentsAtLeast(segs, p.bracing1F_altSegLen) >= 2)
                return { severity: 'ok', msg: '2×1,2 m Vollwand ✓', code: 'BRACING_ALT_1F' };
            if (maxSeg >= p.bracing1F_warnSeg)
                return { severity: 'warn', msg: '⚠ Vollwand-Reserve knapp (< 1,8 m)', code: 'BRACING_TIGHT_1F' };
            return { severity: 'err', msg: 'Zu wenig Vollwand — mind. 1,8 m oder 2×1,2 m', code: 'BRACING_FAIL_1F' };
        }

        if (floors === 2 && floorIdx === 0) {
            var minSeg = Math.max(p.bracing2F_EG_floorMin, Math.min(6, Math.round(n * p.bracing2F_EG_minOkFrac)));
            var altSeg = Math.max(p.bracing2F_EG_floorAlt, Math.min(4, Math.round(n * p.bracing2F_EG_altFrac)));
            if (maxSeg >= minSeg)
                return { severity: 'ok', msg: '≥50% Vollwand EG ✓', code: 'BRACING_OK_2F_GROUND' };
            if (countSegmentsAtLeast(segs, altSeg) >= 2)
                return { severity: 'ok', msg: '2 Vollwandbereiche EG ✓ (Alternativregel)', code: 'BRACING_ALT_2F_GROUND' };
            if (maxSeg >= altSeg)
                return { severity: 'warn', msg: '⚠ Vollwandreserve EG knapp', code: 'BRACING_TIGHT_2F_GROUND' };
            return { severity: 'err', msg: 'EG: Aussteifung nicht sichergestellt', code: 'BRACING_FAIL_2F_GROUND' };
        }

        if (floors === 2 && floorIdx > 0) {
            if (maxSeg < 2) return { severity: 'warn', msg: 'OG sehr offen — statisch prüfen', code: 'BRACING_UPPER_WARN' };
            return { severity: 'ok', msg: 'OG: unkritisch', code: 'BRACING_UPPER_OK' };
        }

        return { severity: 'warn', msg: '3+ Geschosse: projektspezifisch prüfen', code: 'BRACING_3F_WARN' };
    }

    function evaluateOpeningDensity(wall, ctx) {
        if (ctx && ctx.isRoofFace) return { severity: 'ok', msg: '', code: 'DENSITY_ROOF_NA' };

        var p = POLICY;
        var n = wall.length;
        if (!n) return { severity: 'ok', msg: '', code: 'DENSITY_EMPTY' };

        var openingCount = 0;
        for (var i = 0; i < n; i++) if (wall[i] === 'opening') openingCount++;
        var ratio = openingCount / n;

        if (ratio <= p.maxOpeningRatioOk)
            return { severity: 'ok', msg: 'Öffnungsanteil ' + Math.round(ratio * 100) + '%', code: 'DENSITY_OK' };
        if (ratio <= p.maxOpeningRatioWarn)
            return { severity: 'warn', msg: '⚠ Hoher Öffnungsanteil (' + Math.round(ratio * 100) + '%)', code: 'DENSITY_HIGH' };
        return { severity: 'err', msg: 'Öffnungsanteil zu hoch (' + Math.round(ratio * 100) + '%)', code: 'DENSITY_TOO_HIGH' };
    }

    function evaluateRooflightRow(wall, catIsSkylight) {
        if (!catIsSkylight) return { severity: 'ok', msg: '', code: 'ROOFLIGHT_RULE_NA' };
        var p = POLICY;
        var maxOpenRun = 0, run = 0;
        for (var i = 0; i < wall.length; i++) {
            if (wall[i] === 'opening') {
                run++;
                if (run > maxOpenRun) maxOpenRun = run;
            } else run = 0;
        }
        if (maxOpenRun > p.maxConsecutiveRooflights * 2)
            return { severity: 'err', msg: 'Zu viele Dachfenster in Reihe', code: 'ROOFLIGHT_ROW_FAIL' };
        if (maxOpenRun > 2)
            return { severity: 'warn', msg: 'Mehrere Dachfenster hintereinander — Dach prüfen', code: 'ROOFLIGHT_ROW_WARN' };
        return { severity: 'ok', msg: '', code: 'ROOFLIGHT_ROW_OK' };
    }

    function evaluateExpert(catExpertOnly, expertMode) {
        var p = POLICY;
        if (!p.enforceExpertOnly) return { severity: 'ok', msg: '', code: 'EXPERT_POLICY_OFF' };
        if (catExpertOnly && !expertMode)
            return { severity: 'err', msg: 'Nur im Expertenmodus erlaubt', code: 'EXPERT_ONLY' };
        return { severity: 'ok', msg: '', code: 'EXPERT_OK' };
    }

    global.SH_OPENINGS_POLICY = POLICY;
    global.SH_openingsShared = {
        getPolicy: getPolicy,
        getSolidSegments: getSolidSegments,
        maxSegment: maxSegment,
        countSegmentsAtLeast: countSegmentsAtLeast,
        evaluateBracingWall: evaluateBracingWall,
        evaluateOpeningDensity: evaluateOpeningDensity,
        evaluateRooflightRow: evaluateRooflightRow,
        evaluateExpert: evaluateExpert
    };
})(typeof window !== 'undefined' ? window : this);

(function () {
    if (typeof pc === 'undefined' || typeof pc.createScript !== 'function') return;
    try {
        var SnaphouseOpeningsPolicySharedScript = pc.createScript('snaphouseOpeningsPolicyShared');
        SnaphouseOpeningsPolicySharedScript.prototype.initialize = function () {};
    } catch (e) {}
})();
