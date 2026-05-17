// ============================================================================
// SnapHouse — DE LOADS v1.0
// PlayCanvas Script Name: "snapHouseStructuralDeLoads"
//
// Ziel:
// - schärft die Lastansätze für Deutschland
// - führt standortbezogene Voransätze für Schnee / Wind ein
// - ergänzt Material- und Wandtyp-Einflüsse
// - patcht SHS.loads.computeAll() auf DE-V2-Logik
//
// Hinweis:
// - Vorprüfung, kein amtlicher Standsicherheitsnachweis
// - Zonen-/Ortswerte sind Startwerte und müssen projektspezifisch verifiziert werden
// ============================================================================
var SHStructuralDeLoads = pc.createScript('snapHouseStructuralDeLoads');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.loads = SHS.loads || {};
SHS.state = SHS.state || {};
SHS.state.input = SHS.state.input || {};

SHS.loads.deVersion = '1.0';

// ─────────────────────────────────────────────────────────────────────────────
// Eingabefelder / Defaults
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.deDefaults = {
    country: 'DE',
    postcode: '',
    city: '',
    altitudeM: 0,
    roughnessClass: 3,
    snowZone: 2,
    windZone: 2,
    terrainCategory: 'III',
    buildingCategory: 'A',
    exposureFactor: 1.00,
    thermalFactor: 1.00
};

// Vereinfachte Starttabellen für Deutschland (Vorprüfung)
SHS.loads.deTables = {
    snowBase: {
        1: 0.65,
        2: 0.85,
        3: 1.10
    },
    windBase: {
        1: 0.50,
        2: 0.65,
        3: 0.80,
        4: 0.95
    },
    roughnessFactor: {
        1: 1.10,
        2: 1.00,
        3: 0.92,
        4: 0.85
    },
    roofShapeFactor: {
        saddle: 0.80,
        gable: 0.80,
        flat10: 0.85,
        mono: 0.90
    },
    floorLiveByCategory: {
        A: 2.00,
        B: 3.00,
        C: 4.00
    },
    materialDeadLoad: {
        osb3: 0.68,
        plywood: 0.76
    },
    wallLineFactor: {
        external: 1.00,
        internal: 0.65
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.deSafeNum = function (v, fb) {
    var n = Number(v);
    return isNaN(n) ? (typeof fb === 'number' ? fb : 0) : n;
};

SHS.loads.deSafeInt = function (v, fb) {
    var n = parseInt(v, 10);
    return isNaN(n) ? (typeof fb === 'number' ? fb : 0) : n;
};

SHS.loads.deRound = function (v, d) {
    var m = Math.pow(10, typeof d === 'number' ? d : 3);
    return Math.round(this.deSafeNum(v, 0) * m) / m;
};

SHS.loads.ensureDeInput = function () {
    var input = SHS.state.input || {};
    if (!input.de) input.de = {};

    var src = input.de;
    var d = this.deDefaults;

    src.country = src.country || d.country;
    src.postcode = src.postcode || d.postcode;
    src.city = src.city || d.city;
    src.altitudeM = this.deSafeNum(src.altitudeM, d.altitudeM);
    src.roughnessClass = this.deSafeInt(src.roughnessClass, d.roughnessClass);
    src.snowZone = this.deSafeInt(src.snowZone, d.snowZone);
    src.windZone = this.deSafeInt(src.windZone, d.windZone);
    src.terrainCategory = src.terrainCategory || d.terrainCategory;
    src.buildingCategory = src.buildingCategory || d.buildingCategory;
    src.exposureFactor = this.deSafeNum(src.exposureFactor, d.exposureFactor);
    src.thermalFactor = this.deSafeNum(src.thermalFactor, d.thermalFactor);

    SHS.state.input.de = src;
    return src;
};

// ─────────────────────────────────────────────────────────────────────────────
// Abgeleitete Lastparameter Deutschland
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.getDeSnowLoad = function () {
    var input = SHS.state.input || {};
    var de = this.ensureDeInput();
    var zone = de.snowZone;
    var base = this.deTables.snowBase[zone] || this.deTables.snowBase[2];
    var roofType = input.roofType || 'saddle';
    var mu = this.deTables.roofShapeFactor[roofType] || 0.80;
    var alt = this.deSafeNum(de.altitudeM, 0);
    var altFactor = alt > 300 ? (1 + ((alt - 300) / 1000) * 0.20) : 1.00;

    return this.deRound(base * mu * de.exposureFactor * de.thermalFactor * altFactor, 3);
};

SHS.loads.getDeWindLoad = function () {
    var input = SHS.state.input || {};
    var de = this.ensureDeInput();
    var zone = de.windZone;
    var base = this.deTables.windBase[zone] || this.deTables.windBase[2];
    var rough = this.deTables.roughnessFactor[de.roughnessClass] || 0.92;
    var floors = Number(input.floors || 1);
    var heightFactor = floors >= 3 ? 1.10 : (floors === 2 ? 1.05 : 1.00);

    return this.deRound(base * rough * heightFactor, 3);
};

SHS.loads.getDeLiveLoad = function () {
    var de = this.ensureDeInput();
    var cat = de.buildingCategory || 'A';
    return this.deTables.floorLiveByCategory[cat] || this.deTables.floorLiveByCategory.A;
};

SHS.loads.getDeDeadLoad = function () {
    var input = SHS.state.input || {};
    var key = input.materialStructural || 'osb3';
    return this.deTables.materialDeadLoad[key] || this.deTables.materialDeadLoad.osb3;
};

SHS.loads.getDeLineLoadProxy = function (wallType) {
    var input = SHS.state.input || {};
    var width = Number(input.widthM || 4.8);
    var loads = SHS.state.loads || {};
    var typeFactor = this.deTables.wallLineFactor[wallType || 'external'] || 1.00;
    return this.deRound((Number(loads.dead || 0) + Number(loads.snow || 0)) * width * typeFactor, 3);
};

// ─────────────────────────────────────────────────────────────────────────────
// ComputeAll-Patch (DE-V2)
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.patchComputeAll = function () {
    if (!SHS.loads || typeof SHS.loads.computeAll !== 'function' || SHS.loads._patchedDeComputeAll) return false;

    SHS.loads._baseComputeAll = SHS.loads.computeAll;

    SHS.loads.computeAll = function () {
        var input = SHS.state.input || {};
        var de = SHS.loads.ensureDeInput();

        var dead = SHS.loads.getDeDeadLoad();
        var live = SHS.loads.getDeLiveLoad();
        var snow = SHS.loads.getDeSnowLoad();
        var wind = SHS.loads.getDeWindLoad();
        var comb = SHS.loads.buildCombinations(dead, live, snow, wind);

        SHS.state.loads = {
            country: 'DE',
            mode: 'DE-V2',
            dead: dead,
            live: live,
            snow: snow,
            wind: wind,
            combinations: comb,
            gamma: SHS.loads.norm.gamma,
            psi: SHS.loads.norm.psi,
            serviceClass: SHS.loads.norm.serviceClass,
            material: (SHS.loads.getMaterialData ? SHS.loads.getMaterialData().label : (input.materialStructural || 'osb3')),
            de: {
                postcode: de.postcode,
                city: de.city,
                altitudeM: de.altitudeM,
                roughnessClass: de.roughnessClass,
                snowZone: de.snowZone,
                windZone: de.windZone,
                terrainCategory: de.terrainCategory,
                buildingCategory: de.buildingCategory,
                exposureFactor: de.exposureFactor,
                thermalFactor: de.thermalFactor
            },
            note: 'Deutschland-orientierte Lastvoransätze (DE-V2)'
        };

        return SHS.state.loads;
    };

    SHS.loads._patchedDeComputeAll = true;
    console.log('[SHS.loads] computeAll gepatcht auf DE-V2');
    return true;
};

// ─────────────────────────────────────────────────────────────────────────────
// Members-Schärfung: DE-V2 nutzen
// ─────────────────────────────────────────────────────────────────────────────
SHS.members = SHS.members || {};

SHS.members.patchChecksForDe = function () {
    if (!SHS.members || SHS.members._patchedDeChecks) return false;

    // Boden differenzierter: Kategorie + Material + Spannweite
    SHS.members.checkFloor = function () {
        var loads = SHS.state.loads || SHS.loads.computeAll();
        var input = SHS.state.input || {};
        var span = Number(input.widthM || 4.8);
        var mat = SHS.loads.getMaterialData ? SHS.loads.getMaterialData() : { label:'Material', floorCapacityFactor:5.0 };
        var qd = Number(loads.combinations ? loads.combinations.uls_floor : 0);
        var floors = Number(input.floors || 1);
        var continuity = floors >= 2 ? 1.04 : 1.00;
        var util = (span * qd) / (Number(mat.floorCapacityFactor || 5.0) * continuity);

        SHS.members.pushMemberCheck(
            'member_floor_main',
            'Bodenmodul',
            'Bodenmodul unter DE-V2 ULS-Nutzlast geprüft',
            util,
            0.70,
            1.00,
            {
                spanM: span,
                qd: qd,
                continuity: continuity,
                material: mat.label,
                mode: 'DE-V2'
            }
        );
    };

    // Dach mit Schnee/Wind getrennt dokumentieren
    SHS.members.checkRoof = function () {
        var loads = SHS.state.loads || SHS.loads.computeAll();
        var input = SHS.state.input || {};
        var span = Number(input.widthM || 4.8);
        var mat = SHS.loads.getMaterialData ? SHS.loads.getMaterialData() : { label:'Material', roofCapacityFactor:4.2 };
        var qSnow = Number(loads.combinations ? loads.combinations.uls_roof_snow : 0);
        var qWind = Number(loads.combinations ? loads.combinations.uls_roof_wind : 0);
        var qd = Math.max(qSnow, qWind);
        var roofFactor = (input.roofType === 'saddle' || input.roofType === 'gable') ? 1.00 : 1.06;
        var util = (span * qd * roofFactor) / Number(mat.roofCapacityFactor || 4.2);

        SHS.members.pushMemberCheck(
            'member_roof_main',
            'Dachmodul',
            'Dachmodul unter DE-V2 Dachlast geprüft',
            util,
            0.70,
            1.00,
            {
                spanM: span,
                qSnow: qSnow,
                qWind: qWind,
                roofFactor: roofFactor,
                material: mat.label,
                mode: 'DE-V2'
            }
        );
    };

    // Stürze mit Wandtyp/Bracing-Reduktion feiner gewichten
    SHS.members.checkLintels = function () {
        var effects = SHS.state.openingEffects || {};
        var mat = SHS.loads.getMaterialData ? SHS.loads.getMaterialData() : { lintelCapacityFactor:2.4 };

        Object.keys(effects).forEach(function (id) {
            var e = effects[id];
            if (!e || !e.lintelRequired) return;

            var span = Number(e.lintelSpanMm || 0) / 1000;
            var wallType = 'external';
            var lineProxy = SHS.loads.getDeLineLoadProxy ? SHS.loads.getDeLineLoadProxy(wallType) : 3.5;
            var reduction = e.bracingReduction === 'high' ? 1.12 : (e.bracingReduction === 'medium' ? 1.06 : 1.00);
            var edge = e.edgeCritical ? 1.06 : 1.00;
            var util = (span * lineProxy * reduction * edge) / (Number(mat.lintelCapacityFactor || 2.4) * 2.0);

            SHS.members.pushMemberCheck(
                'member_lintel_' + id,
                'Sturz ' + id,
                'Sturz-Vorprüfung unter DE-V2 Wandlast-Proxi',
                util,
                0.70,
                1.00,
                {
                    openingId: id,
                    lintelSpanMm: e.lintelSpanMm,
                    lineLoadProxy: lineProxy,
                    reduction: reduction,
                    edgeFactor: edge,
                    bracingReduction: e.bracingReduction || 'none',
                    mode: 'DE-V2'
                }
            );
        });
    };

    // DE-Hinweise schärfen
    SHS.members.runGermanyChecks = function () {
        var loads = SHS.state.loads || {};
        var de = loads.de || {};
        var input = SHS.state.input || {};

        SHS.core.pushCheck(SHS.core.checkOk(
            'de_mode_v2',
            'members',
            'Deutschland-Modus',
            'Deutschland-orientierte Lastvoransätze DE-V2 aktiv',
            {
                snowZone: de.snowZone,
                windZone: de.windZone,
                roughnessClass: de.roughnessClass,
                altitudeM: de.altitudeM,
                buildingCategory: de.buildingCategory
            }
        ));

        if ((input.materialStructural || 'osb3') === 'osb3') {
            SHS.core.pushCheck(SHS.core.checkWarn(
                'de_material_osb_v2',
                'members',
                'Materialansatz',
                'OSB/3 im DE-Modus nur als Voransatz. Bauprodukt und Bemessungsmodell projektbezogen verifizieren',
                0.76,
                { material: 'OSB/3', mode: 'DE-V2' }
            ));
        } else {
            SHS.core.pushCheck(SHS.core.checkOk(
                'de_material_plywood_v2',
                'members',
                'Materialansatz',
                'Sperrholz-Ansatz im DE-Modus aktiv',
                { material: 'Konstruktionssperrholz', mode: 'DE-V2' }
            ));
        }

        SHS.core.pushCheck(SHS.core.checkWarn(
            'de_location_verify_v2',
            'members',
            'Standortdaten',
            'Schnee-/Windzonen und Rauigkeit sind als Voransätze zu verstehen und für das konkrete Baugrundstück zu verifizieren',
            0.70,
            {
                postcode: de.postcode,
                city: de.city,
                snowZone: de.snowZone,
                windZone: de.windZone,
                roughnessClass: de.roughnessClass
            }
        ));
    };

    SHS.members._patchedDeChecks = true;
    console.log('[SHS.members] Prüfungen gepatcht auf DE-V2');
    return true;
};

// ─────────────────────────────────────────────────────────────────────────────
// UI-Bridge: Eingabedaten aus HTML lesen, wenn vorhanden
// ─────────────────────────────────────────────────────────────────────────────
SHS.loads.readDeInputsFromDom = function () {
    if (typeof document === 'undefined') return;
    var input = SHS.state.input || {};
    if (!input.de) input.de = {};

    function val(id, fb) {
        var el = document.getElementById(id);
        if (!el) return fb;
        return el.value;
    }

    // Bestehende HTML-Felder aus snaphouse_statik.html werden genutzt, wenn vorhanden
    input.de.postcode = val('inPLZ', input.de.postcode || '');
    input.de.city = val('inOrt', input.de.city || '');
    input.de.altitudeM = SHS.loads.deSafeNum(val('inAlt', input.de.altitudeM || 0), input.de.altitudeM || 0);
    input.de.roughnessClass = SHS.loads.deSafeInt(val('inRough', input.de.roughnessClass || 3), input.de.roughnessClass || 3);

    // Zonen können später als echte Selects ergänzt werden; vorerst Default/Bestand beibehalten
    if (!input.de.snowZone) input.de.snowZone = SHS.loads.deDefaults.snowZone;
    if (!input.de.windZone) input.de.windZone = SHS.loads.deDefaults.windZone;
    if (!input.de.buildingCategory) input.de.buildingCategory = SHS.loads.deDefaults.buildingCategory;

    SHS.state.input = input;
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralDeLoads.prototype.initialize = function () {
    console.log('[SHS.loads.de] init v' + SHS.loads.deVersion);
    setTimeout(function () {
        SHS.loads.readDeInputsFromDom();
        SHS.loads.patchComputeAll();
        SHS.members.patchChecksForDe();
    }, 80);
};

SHStructuralDeLoads.prototype.update = function (dt) {
    if (!SHS.loads._patchedDeComputeAll && SHS.loads && typeof SHS.loads.computeAll === 'function') {
        SHS.loads.patchComputeAll();
    }
    if (!SHS.members._patchedDeChecks && SHS.members) {
        SHS.members.patchChecksForDe();
    }
};
