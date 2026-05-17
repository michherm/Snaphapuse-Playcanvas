// ============================================================================
// SnapHouse — STRUCTURAL MEMBERS + DE MODE v1.0
// PlayCanvas Script Name: "snapHouseStructuralMembers"
//
// Ziel:
// - Lastannahmen (vereinfachte Voransätze) zentral bereitstellen
// - erste echte Bauteil-Vorprüfungen für Boden / Dach / Sturz
// - Deutschland-Modus (DE) als Struktur für spätere Eurocode-Schärfung
//
// Hinweis:
// - Dies ist eine strukturelle Vorprüfung, kein amtlicher Standsicherheitsnachweis.
// - Lasten und Widerstände sind aktuell konservative Startansätze.
// ============================================================================
var SHStructuralMembers = pc.createScript('snapHouseStructuralMembers');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.loads   = SHS.loads   || {};
SHS.members = SHS.members || {};
SHS.state   = SHS.state   || {};
SHS.state.loads = SHS.state.loads || {};

SHS.loads.version = '1.0';
SHS.members.version = '1.0';

// ─────────────────────────────────────────────────────────────────────────────
// Deutschland-Modus / Normrahmen (Vorstruktur)
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.norm = {
    country: 'DE',
    basis: {
        code0: 'DIN EN 1990',
        code1_dead_live: 'DIN EN 1991-1-1',
        code1_snow: 'DIN EN 1991-1-3',
        code1_wind: 'DIN EN 1991-1-4',
        code5: 'DIN EN 1995-1-1'
    },
    gamma: {
        G: 1.35,
        Q: 1.50,
        M: 1.25
    },
    psi: {
        psi0_live: 0.7,
        psi2_live: 0.3,
        psi0_snow: 0.5,
        psi2_snow: 0.0,
        psi0_wind: 0.6,
        psi2_wind: 0.0
    },
    serviceClass: 'SC1'
};

SHS.loads.materials = {
    osb3: {
        label: 'OSB/3',
        densityArea: 0.68,
        floorCapacityFactor: 4.9,
        roofCapacityFactor: 4.1,
        lintelCapacityFactor: 2.2,
        note: 'konservativer Startansatz'
    },
    plywood: {
        label: 'Konstruktionssperrholz',
        densityArea: 0.76,
        floorCapacityFactor: 5.8,
        roofCapacityFactor: 4.9,
        lintelCapacityFactor: 2.8,
        note: 'günstigerer Startansatz'
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Lastannahmen (vereinfachte DE-Voransätze)
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.getCountry = function () {
    var input = SHS.state.input || {};
    return input.country || this.norm.country || 'DE';
};

SHS.loads.getMaterialData = function () {
    var input = SHS.state.input || {};
    var key = input.materialStructural || 'osb3';
    return this.materials[key] || this.materials.osb3;
};

SHS.loads.getSnowLoad = function () {
    var input = SHS.state.input || {};
    var width = Number(input.widthM || 4.8);
    var roofType = input.roofType || 'saddle';

    // Startansatz: später durch echte Schneezone/Ort ersetzen
    var base = width >= 5.0 ? 0.85 : 0.75;
    if (roofType === 'flat10' || roofType === 'mono') base += 0.05;
    return base;
};

SHS.loads.getWindLoad = function () {
    var input = SHS.state.input || {};
    var width = Number(input.widthM || 4.8);
    var floors = Number(input.floors || 1);

    // Startansatz: später durch Windzone/Ort/Rauigkeit ersetzen
    var base = width >= 5.0 ? 0.65 : 0.55;
    if (floors >= 2) base += 0.05;
    return base;
};

SHS.loads.getLiveLoad = function () {
    // Wohnen / Kategorie A als Default-Voransatz
    return 2.00;
};

SHS.loads.getDeadLoad = function () {
    return this.getMaterialData().densityArea;
};

SHS.loads.buildCombinations = function (dead, live, snow, wind) {
    var g = this.norm.gamma;
    var p = this.norm.psi;

    return {
        uls_floor: g.G * dead + g.Q * live,
        uls_roof_snow: g.G * dead + g.Q * snow,
        uls_roof_wind: g.G * dead + g.Q * wind,
        sls_floor: dead + p.psi2_live * live,
        sls_roof_snow: dead + p.psi2_snow * snow,
        sls_roof_wind: dead + p.psi2_wind * wind
    };
};

SHS.loads.computeAll = function () {
    var input = SHS.state.input || {};
    var material = this.getMaterialData();
    var dead = this.getDeadLoad();
    var live = this.getLiveLoad();
    var snow = this.getSnowLoad();
    var wind = this.getWindLoad();
    var comb = this.buildCombinations(dead, live, snow, wind);

    SHS.state.loads = {
        country: this.getCountry(),
        material: material.label,
        dead: dead,
        live: live,
        snow: snow,
        wind: wind,
        combinations: comb,
        gamma: SHS.loads.norm.gamma,
        psi: SHS.loads.norm.psi,
        serviceClass: SHS.loads.norm.serviceClass,
        note: 'Voransätze für strukturelle Vorprüfung'
    };

    return SHS.state.loads;
};

// ─────────────────────────────────────────────────────────────────────────────
// Bauteil-Vorprüfung
// ─────────────────────────────────────────────────────────────────────────────
SHS.members.getMaterialData = function () {
    return SHS.loads.getMaterialData();
};

SHS.members.getSpan = function () {
    var input = SHS.state.input || {};
    return Number(input.widthM || 4.8);
};

SHS.members.getLength = function () {
    var input = SHS.state.input || {};
    return Number(input.lengthM || 4.8);
};

SHS.members.pushMemberCheck = function (id, component, message, utilization, okLimit, warnLimit, extra) {
    if (utilization <= okLimit) {
        SHS.core.pushCheck(SHS.core.checkOk(id, 'members', component, message, extra || {}));
    } else if (utilization <= warnLimit) {
        SHS.core.pushCheck(SHS.core.checkWarn(id, 'members', component, message + ' — knapp', utilization, extra || {}));
    } else {
        SHS.core.pushCheck(SHS.core.checkFail(id, 'members', component, message + ' — kritisch', utilization, extra || {}));
    }
};

// ── Bodenmodul ──────────────────────────────────────────────────────────────
SHS.members.checkFloor = function () {
    var loads = SHS.state.loads || SHS.loads.computeAll();
    var span = this.getSpan();
    var material = this.getMaterialData();

    var qd = Number(loads.combinations ? loads.combinations.uls_floor : 0);
    var capacityFactor = Number(material.floorCapacityFactor || 5.0);

    // Einfache Vorbemessungsnähe:
    // größere Spannweite + höhere Flächenlast => höhere Ausnutzung
    var utilization = (span * qd) / capacityFactor;

    this.pushMemberCheck(
        'member_floor_main',
        'Bodenmodul',
        'Bodenmodul unter ULS-Nutzlast geprüft',
        utilization,
        0.70,
        1.00,
        {
            spanM: span,
            qd: qd,
            capacityFactor: capacityFactor,
            material: material.label,
            country: loads.country
        }
    );
};

// ── Dachmodul ───────────────────────────────────────────────────────────────
SHS.members.checkRoof = function () {
    var loads = SHS.state.loads || SHS.loads.computeAll();
    var span = this.getSpan();
    var material = this.getMaterialData();
    var input = SHS.state.input || {};

    var qdSnow = Number(loads.combinations ? loads.combinations.uls_roof_snow : 0);
    var qdWind = Number(loads.combinations ? loads.combinations.uls_roof_wind : 0);
    var qd = Math.max(qdSnow, qdWind);
    var capacityFactor = Number(material.roofCapacityFactor || 4.2);

    // Dach etwas sensibler bei größeren Spannweiten
    var roofShapeFactor = (input.roofType === 'saddle') ? 1.00 : 1.06;
    var utilization = (span * qd * roofShapeFactor) / capacityFactor;

    this.pushMemberCheck(
        'member_roof_main',
        'Dachmodul',
        'Dachmodul unter maßgebender Dachlast geprüft',
        utilization,
        0.70,
        1.00,
        {
            spanM: span,
            qd: qd,
            qdSnow: qdSnow,
            qdWind: qdWind,
            roofShapeFactor: roofShapeFactor,
            capacityFactor: capacityFactor,
            material: material.label,
            roofType: input.roofType || 'saddle'
        }
    );
};

// ── Stürze / Öffnungen ──────────────────────────────────────────────────────
SHS.members.checkLintels = function () {
    var effects = SHS.state.openingEffects || {};
    var loads = SHS.state.loads || SHS.loads.computeAll();
    var material = this.getMaterialData();
    var wallLoadProxy = Number(loads.combinations ? loads.combinations.uls_roof_snow : 1.0);
    var cap = Number(material.lintelCapacityFactor || 2.4);

    Object.keys(effects).forEach(function (id) {
        var e = effects[id];
        if (!e || !e.lintelRequired) return;

        var span = Number(e.lintelSpanMm || 0) / 1000;
        // Proxy-Ansatz: lichte Weite * Lastniveau / Materialfaktor
        var utilization = (span * wallLoadProxy) / cap;

        SHS.members.pushMemberCheck(
            'member_lintel_' + id,
            'Sturz ' + id,
            'Sturz-Vorprüfung für Öffnung',
            utilization,
            0.70,
            1.00,
            {
                openingId: id,
                lintelSpanMm: e.lintelSpanMm,
                wallLoadProxy: wallLoadProxy,
                capacityFactor: cap,
                bracingReduction: e.bracingReduction || 'none',
                edgeCritical: !!e.edgeCritical
            }
        );
    });
};

// ── einfache Wandlast-Indikation für Statiker-Export ───────────────────────
SHS.members.computeWallLoadIndicators = function () {
    var loads = SHS.state.loads || SHS.loads.computeAll();
    var walls = SHS.state.walls || {};
    var input = SHS.state.input || {};
    var width = Number(input.widthM || 4.8);

    Object.keys(walls).forEach(function (key) {
        var wall = walls[key];
        if (!wall) return;
        var slotCount = Number(wall.slotCount || 1);
        var lineLoad = (loads.dead + loads.snow) * width;   // grober Dachlast-Proxi als Linienlast
        var perSlot = lineLoad / Math.max(slotCount, 1);
        wall.loadIndicator = {
            lineLoad_kNm: lineLoad,
            slotLoad_kN: perSlot
        };
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Deutschland-Hinweise / Checks
// ─────────────────────────────────────────────────────────────────────────────
SHS.members.runGermanyChecks = function () {
    var loads = SHS.state.loads || {};
    var input = SHS.state.input || {};

    SHS.core.pushCheck(SHS.core.checkOk(
        'de_norm_basis',
        'members',
        'Deutschland-Modus',
        'Normstruktur für DE-Vorprüfung aktiv',
        {
            basis: SHS.loads.norm.basis,
            gamma: SHS.loads.norm.gamma,
            psi: SHS.loads.norm.psi,
            serviceClass: SHS.loads.norm.serviceClass
        }
    ));

    if ((input.materialStructural || 'osb3') === 'osb3') {
        SHS.core.pushCheck(SHS.core.checkWarn(
            'de_material_osb',
            'members',
            'Materialansatz',
            'OSB/3 als tragender Bemessungsansatz projektspezifisch durch Tragwerksplaner prüfen',
            0.74,
            { material: 'OSB/3' }
        ));
    } else {
        SHS.core.pushCheck(SHS.core.checkOk(
            'de_material_plywood',
            'members',
            'Materialansatz',
            'Sperrholz-Ansatz für Vorprüfung aktiv',
            { material: 'Konstruktionssperrholz' }
        ));
    }

    SHS.core.pushCheck(SHS.core.checkWarn(
        'de_loads_preliminary',
        'members',
        'Lastannahmen',
        'Schnee- und Windlasten derzeit als Voransatz geführt; Ortsparameter für Deutschland noch zu konkretisieren',
        0.72,
        {
            snow: loads.snow,
            wind: loads.wind,
            country: loads.country || 'DE'
        }
    ));
};

// ─────────────────────────────────────────────────────────────────────────────
// Public Runner
// ─────────────────────────────────────────────────────────────────────────────
SHS.members.runChecks = function () {
    SHS.loads.computeAll();
    this.computeWallLoadIndicators();
    this.checkFloor();
    this.checkRoof();
    this.checkLintels();
    this.runGermanyChecks();
};

// ─────────────────────────────────────────────────────────────────────────────
// Core-Patch: Members-Runner bevorzugt verwenden
// ─────────────────────────────────────────────────────────────────────────────
SHS.members.patchCoreRunner = function () {
    if (!SHS.core || !SHS.core.runAll || SHS.members._patchedCoreRunner) return false;

    var original = SHS.core.runAll;
    SHS.core.runAll = function () {
        SHS.core.resetRun();
        SHS.core.collectInput();
        SHS.core.buildGridModel();
        SHS.core.collectOpenings();
        SHS.core.buildWallModel();
        SHS.core.applyOpeningsToWalls();
        SHS.core.computeWallSegments();

        if (typeof SHS.core.runWallChecks === 'function') SHS.core.runWallChecks();
        if (typeof SHS.walls !== 'undefined' && typeof SHS.walls.runChecks === 'function') SHS.walls.runChecks();
        if (typeof SHS.core.runOpeningChecks === 'function') SHS.core.runOpeningChecks();
        if (typeof SHS.members.runChecks === 'function') SHS.members.runChecks();

        SHS.core.summarize();
        if (SHS.export && typeof SHS.export.buildPackage === 'function') SHS.export.buildPackage();
        SHS.state.meta.lastRun = Date.now();
        SHS.state.meta.ready = true;
        if (SHS.ui && typeof SHS.ui.refresh === 'function') SHS.ui.refresh();
        return SHS.state.exportPackage;
    };

    SHS.members._patchedCoreRunner = true;
    console.log('[SHS.members] SHS.core.runAll gepatcht');
    return true;
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralMembers.prototype.initialize = function () {
    console.log('[SHS.members] init v' + SHS.members.version + ' / loads v' + SHS.loads.version);
    setTimeout(function () {
        SHS.members.patchCoreRunner();
    }, 60);
};

SHStructuralMembers.prototype.update = function (dt) {
    if (!SHS.members._patchedCoreRunner && SHS.core && SHS.core.runAll) {
        SHS.members.patchCoreRunner();
    }
};
