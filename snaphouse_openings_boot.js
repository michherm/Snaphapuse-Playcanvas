// ============================================================================
// SnapHouse — OPENINGS BOOT v1.0
// PlayCanvas Script Name: "snapHouseOpeningsBoot"
// ============================================================================
var SHOpeningsBoot = pc.createScript('snapHouseOpeningsBoot');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;

SHO3.bootVersion = '1.5';
SHO3.boot = SHO3.boot || {};
SHO3.bootState = SHO3.bootState || {
    ready: false,
    lastBuildingState: false,
    lastOpeningsHash: '',
    reapplyDelayMs: 180,
    reapplyTimer: null,
    /** Erhöht bei jedem abgeschlossenen SHK-Rebuild (für SKYDBG: „1. / 2. Hausbau“). */
    completedRebuilds: 0
};

SHO3.boot.log = function () {
    var args = Array.prototype.slice.call(arguments);
    args.unshift('[SHO3.boot]');
    console.log.apply(console, args);
};

/**
 * Gezielte Diagnose: Dach/Skylight-Kette (SHG.cells vs. SHP._wallSlots).
 * Regression-Hinweis: Skylight-Picking nutzt SHG.cells; _wallSlots wird von
 * SHO3_buildModuleSlots primär nur mit Wand-Zellen befüllt — Dach-Slots
 * kommen zusätzlich aus SHG_buildSaddleRoofCells (können danach wieder fehlen).
 */
SHO3.boot.logSkylightChain = function (ctx) {
    ctx = ctx || {};
    var k = window.SHK;
    var cells = (window.SHG && window.SHG.cells) ? window.SHG.cells : null;
    var slots = (window.SHP && window.SHP._wallSlots) ? window.SHP._wallSlots : null;
    var cellKeys = cells ? Object.keys(cells) : [];
    var slotKeys = slots ? Object.keys(slots) : [];

    function collectRoofFromCells() {
        var byFace = { 'roof-front': [], 'roof-back': [], 'roof': [] };
        for (var i = 0; i < cellKeys.length; i++) {
            var key = cellKeys[i];
            var c = cells[key];
            if (!c || !c.entity) continue;
            var f = c.face;
            if (f === 'roof-front' || f === 'roof-back' || f === 'roof') {
                var sl = typeof c.slot === 'number' ? c.slot : parseInt(c.slot, 10);
                if (!isNaN(sl)) byFace[f].push(sl);
            }
        }
        return byFace;
    }

    function collectRoofFromSlots() {
        var out = { 'roof-front': [], 'roof-back': [], 'roof': [] };
        for (var j = 0; j < slotKeys.length; j++) {
            var sk = slotKeys[j];
            var sd = slots[sk];
            if (!sd) continue;
            var w = sd.wall;
            if (w === 'roof-front' || w === 'roof-back' || w === 'roof') {
                var s2 = typeof sd.slot === 'number' ? sd.slot : parseInt(sd.slot, 10);
                if (!isNaN(s2)) out[w].push(s2);
            }
        }
        return out;
    }

    function minMax(arr) {
        if (!arr.length) return { min: null, max: null, count: 0 };
        var mn = arr[0], mx = arr[0];
        for (var i = 1; i < arr.length; i++) {
            if (arr[i] < mn) mn = arr[i];
            if (arr[i] > mx) mx = arr[i];
        }
        return { min: mn, max: mx, count: arr.length };
    }

    var fromCells = collectRoofFromCells();
    var fromSlots = collectRoofFromSlots();
    var wallOnlySlots = slotKeys.filter(function (x) {
        return x.indexOf('south_') === 0 || x.indexOf('north_') === 0 ||
            x.indexOf('east_') === 0 || x.indexOf('west_') === 0;
    }).length;

    var roofCellTotal = fromCells['roof-front'].length + fromCells['roof-back'].length + fromCells['roof'].length;
    var roofSlotTotal = fromSlots['roof-front'].length + fromSlots['roof-back'].length + fromSlots['roof'].length;

    var mmFront = minMax(fromCells['roof-front'].slice().sort(function (a, b) { return a - b; }));
    var mmBack  = minMax(fromCells['roof-back'].slice().sort(function (a, b) { return a - b; }));
    var mmRoof  = minMax(fromCells['roof'].slice().sort(function (a, b) { return a - b; }));
    var smFront = minMax(fromSlots['roof-front'].slice().sort(function (a, b) { return a - b; }));
    var smBack  = minMax(fromSlots['roof-back'].slice().sort(function (a, b) { return a - b; }));
    var smRoof  = minMax(fromSlots['roof'].slice().sort(function (a, b) { return a - b; }));

    var expectedMax = (k && typeof k._nWallsX_ref === 'number' && k._nWallsX_ref > 0)
        ? k._nWallsX_ref - 1 : null;
    var frontIncomplete = (expectedMax !== null && mmFront.max !== null && mmFront.max < expectedMax);
    var backIncomplete  = (expectedMax !== null && mmBack.max !== null && mmBack.max < expectedMax);

    this.log('[SKYDBG]', {
        trigger: ctx.trigger || '?',
        completedRebuilds: SHO3.bootState.completedRebuilds,
        building: !!(k && k._building),
        roofType: k ? k._roofType : null,
        etagen: k ? k._etagen : null,
        nWallsX_ref: k ? k._nWallsX_ref : null,
        expectedMaxRoofSlotIndex: expectedMax,
        roofFrontSlotsIncompleteVsHouse: frontIncomplete,
        roofBackSlotsIncompleteVsHouse: backIncomplete,
        cellsTotal: cellKeys.length,
        roofCellsInSHG: roofCellTotal,
        wallSlotKeysInSHP: wallOnlySlots,
        wallSlotsTotalKeys: slotKeys.length,
        roofSlotKeysInSHP: roofSlotTotal,
        shg_roofFront_slots_minMax: mmFront,
        shg_roofBack_slots_minMax: mmBack,
        shg_flatRoof_slots_minMax: mmRoof,
        shp_roofFront_slots_minMax: smFront,
        shp_roofBack_slots_minMax: smBack,
        shp_flatRoof_slots_minMax: smRoof,
        note: '_wallSlots nach SHO3_buildModuleSlots meist nur Wände; Dach oft nur in cells bis Saddle-Build nachzieht'
    });
};

SHO3.boot.hasModule = function (path) {
    var p = path.split('.'), obj = window;
    for (var i = 0; i < p.length; i++) {
        if (!obj || typeof obj[p[i]] === 'undefined') return false;
        obj = obj[p[i]];
    }
    return true;
};

SHO3.boot.checkModules = function () {
    var required = ['SHO3.cat', 'SHO3.core', 'SHO3.rules', 'SHO3.apply', 'SHO3.ui'];
    var missing = [];
    for (var i = 0; i < required.length; i++) if (!this.hasModule(required[i])) missing.push(required[i]);
    if (missing.length) {
        console.warn('[SHO3.boot] Fehlende Module:', missing.join(', '));
        return false;
    }
    return true;
};

SHO3.boot.makeOpeningsHash = function () {
    if (!SHO3.core || !SHO3.core.list) return '';
    return SHO3.core.list().map(function (op) {
        return [op.id, op.face, op.floor, op.slotStart, op.slots, op.catKey].join('|');
    }).join('||');
};

// SHG.cells aufbauen — muss vor jeder GLB-Platzierung passieren
SHO3.boot.buildSlots = function () {
    if (window.SHO3_buildModuleSlots) {
        try { window.SHO3_buildModuleSlots(); this.log('SHG.cells aufgebaut'); } catch(e) {
            console.warn('[SHO3.boot] buildSlots Fehler:', e);
        }
    }
};

SHO3.boot.init = function () {
    if (!this.checkModules()) return false;
    // Kein SHO3.ui.init() hier — UI initialisiert sich separat (vermeidet Doppel-Bindings).
    SHO3.bootState.ready = true;
    this.log('bereit v' + SHO3.bootVersion);
    this.bindGridEvents();

    // Initialer Slot-Build: Haus ist beim ersten Laden oft schon fertig bevor
    // dieser Script initialisiert — daher pollen bis SHK._building = false
    var self = this;
    var attempts = 0;
    var poll = setInterval(function () {
        attempts++;
        var k = window.SHK;
        if (attempts > 60) { clearInterval(poll); self.log('Timeout — buildSlots nicht ausgeführt'); return; }
        if (k && !k._building) {
            clearInterval(poll);
            self.buildSlots();
            function initReapply() {
                self.log('Initial reapply (Grid/Overlays bereit)');
                self.reapplyAllOpenings({ trigger: 'init-post-overlay' });
            }
            setTimeout(function () {
                if (window.SHG && window.SHG.ready) initReapply();
                else if (window.SH_once) SH_once('shg:overlays:ready', initReapply);
                else setTimeout(initReapply, 900);
            }, 400);
        }
    }, 100);

    return true;
};

SHO3.boot.bindGridEvents = function () {
    if (SHO3.bootState.gridEventsBound || !window.SH_on) return;
    SHO3.bootState.gridEventsBound = true;
    var self = this;
    window.SH_on('shg:overlays:ready', function () {
        self.scheduleReapply(80, { trigger: 'overlays-ready' });
    });
    window.SH_on('shg:roofcells:ready', function () {
        self.onRoofCellsReadyChain();
    });
};

/**
 * Dach-Zellen kommen nach shg:overlays:ready (Satteldach: setTimeout 300 ms in SHG_buildOverlays).
 * Ein einzelner scheduleReapply-Timer kann von „overlays-ready“ überschrieben werden — dann fehlt
 * das Ausblenden der Ziegel beim 2. Hausbau. Mehrfach-Pass ohne clearTimeout-Kollision.
 */
SHO3.boot.onRoofCellsReadyChain = function () {
    var self = this;
    SHO3.bootState.roofChainToken = (SHO3.bootState.roofChainToken || 0) + 1;
    var token = SHO3.bootState.roofChainToken;
    function shot(delayMs, tag) {
        setTimeout(function () {
            if (token !== SHO3.bootState.roofChainToken) return;
            if (window.SHK && window.SHK._building) return;
            self.reapplyAllOpenings({ trigger: tag, skipBuildSlots: true });
        }, delayMs);
    }
    shot(90, 'roofcells-t0');
    var k = window.SHK;
    if (k && k._roofType === 'saddle') {
        shot(400, 'roofcells-t1');
        shot(950, 'roofcells-t2');
    } else if (k && k._roofType === 'flat10') {
        shot(350, 'roofcells-flat10-t1');
    }
};

SHO3.boot.scheduleReapply = function (delayMs, ctx) {
    var self = this;
    clearTimeout(SHO3.bootState.reapplyTimer);
    SHO3.bootState.reapplyTimer = setTimeout(function () {
        if (window.SHK && window.SHK._building) return;
        self.reapplyAllOpenings(ctx || {});
    }, delayMs || SHO3.bootState.reapplyDelayMs);
};

SHO3.boot.reapplyAllOpenings = function (ctx) {
    if (!SHO3.apply || !SHO3.apply.reapplyAll) return false;
    ctx = ctx || {};
    try {
        // SHG.cells immer zuerst neu aufbauen (nach Rebuild sind die alten Entities ungültig)
        if (!ctx.skipBuildSlots) this.buildSlots();
        SHO3.apply.reapplyAll();
        SHO3.bootState.lastOpeningsHash = this.makeOpeningsHash();
        this.log('Öffnungen neu angewendet');
        this.logSkylightChain(ctx);
        return true;
    } catch (ex) {
        console.warn('[SHO3.boot] Fehler beim Reapply:', ex);
        return false;
    }
};

SHO3.boot.observeRebuild = function () {
    var k = window.SHK;
    if (!k) return;
    var nowBuilding = !!k._building, wasBuilding = !!SHO3.bootState.lastBuildingState;
    if (!wasBuilding && nowBuilding) { SHO3.bootState.lastBuildingState = true; return; }
    if (wasBuilding && !nowBuilding) {
        SHO3.bootState.lastBuildingState = false;
        SHO3.bootState.completedRebuilds = (SHO3.bootState.completedRebuilds || 0) + 1;
        var n = SHO3.bootState.completedRebuilds;
        this.log('[SKYDBG] Hausbau beendet → completedRebuilds=' + n);
        try {
            if (window.SHO3 && SHO3.ui && typeof SHO3.ui._pickSmartReset === 'function') {
                SHO3.ui._pickSmartReset();
            }
        } catch (ePick) {}
        var self = this;
        function reapplyEarly() {
            if (window.SHK && window.SHK._building) return;
            self.reapplyAllOpenings({ trigger: 'rebuild-' + n });
        }
        if (window.SHG && window.SHG.ready) {
            setTimeout(reapplyEarly, 40);
        } else if (window.SH_once) {
            SH_once('shg:overlays:ready', function () { setTimeout(reapplyEarly, 50); });
        } else {
            setTimeout(reapplyEarly, SHO3.bootState.reapplyDelayMs);
        }
        setTimeout(function () {
            if (window.SHK && window.SHK._building) return;
            self.reapplyAllOpenings({ trigger: 'rebuild-' + n + '-late' });
        }, 900);
        setTimeout(function () {
            if (window.SHK && window.SHK._building) return;
            self.reapplyAllOpenings({ trigger: 'rebuild-' + n + '-verylate' });
        }, 2400);
        return;
    }
    SHO3.bootState.lastBuildingState = nowBuilding;
};

SHOpeningsBoot.prototype.initialize = function () {
    console.log('[SHO3.boot] init v' + SHO3.bootVersion);
    setTimeout(function () {
        SHO3.boot.init();
        SHO3.bootState.lastOpeningsHash = SHO3.boot.makeOpeningsHash();
        SHO3.bootState.lastBuildingState = !!(window.SHK && window.SHK._building);
    }, 80);
};

SHOpeningsBoot.prototype.update = function () {
    if (!SHO3.bootState.ready) return;
    SHO3.boot.bindGridEvents();
    SHO3.boot.observeRebuild();
};
