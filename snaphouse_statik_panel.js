// ============================================================================
// SnapHouse — STATIK PANEL v1.0
// PlayCanvas Script Name: "snapHouseStatikPanel"
//
// Zweck:
// - Orchestriert alle SHS-Module (Core, Walls, Members, DeLoads, Export)
// - Verbindet SHS live mit dem Konfigurator-UI (SHO_updateStatikBadge, SHS.ui.refresh)
// - Liest DE-Eingaben aus dem Statik-Panel und übergibt sie an SHS.loads
// - Triggert SHS.core.runAll() nach jedem Rebuild mit Debounce
//
// Einbindung (Reihenfolge an Camera Entity):
// 1. snaphouse_structural_core.js
// 2. snaphouse_structural_walls.js
// 3. snaphouse_structural_members.js
// 4. snaphouse_structural_export.js
// 5. snaphouse_structural_de_loads.js
// 6. snaphouse_statik_panel.js   ← dieses Script
//
// Abhängigkeiten:
// - SHK (Konfigurator), SHG (Grid), SHO3 (Openings), SHM (Material)
// - SHS (Structural Engine — alle Module oben)
// ============================================================================
var SHStatikPanel = pc.createScript('snapHouseStatikPanel');

window.SHS = window.SHS || {};

// ─────────────────────────────────────────────────────────────────────────────
// Panel State
// ─────────────────────────────────────────────────────────────────────────────
var _panel = {
    version: '1.0',
    _lastHash: '',
    _debounceMs: 180,
    _nextRunAt: 0,
    _ready: false,
    _initAttempts: 0
};

// ─────────────────────────────────────────────────────────────────────────────
// Hash — erkennt Konfigurationsänderungen
// ─────────────────────────────────────────────────────────────────────────────
function _makeHash() {
    var k = window.SHK;
    var opens = (window.SHO3 && SHO3.core && SHO3.core.list) ? SHO3.core.list() : [];
    var de = (window.SHS && SHS.state && SHS.state.input && SHS.state.input.de) ? SHS.state.input.de : {};
    var parts = [
        k ? k._sys : '250',
        k ? k._span : 'M',
        k ? k._roofType : 'saddle',
        k ? k._etagen : 1,
        k && k._wallHArr ? k._wallHArr.join(',') : 'XL',
        k ? k._nFloor : 8,
        window.SHM ? SHM.mode : 'osb',
        de.snowZone || 2,
        de.windZone || 2,
        de.terrainCategory || 'III',
        de.buildingCategory || 'A',
        opens.length,
        opens.map(function(op){ return op.id + '|' + op.face + '|' + op.slotStart; }).join('~'),
        window.SHG ? Object.keys(SHG.cells || {}).length : 0
    ];
    return parts.join('###');
}

// ─────────────────────────────────────────────────────────────────────────────
// DE-Lastansätze initialisieren
// ─────────────────────────────────────────────────────────────────────────────
function _ensureDeDefaults() {
    if (!window.SHS) return;
    SHS.state = SHS.state || {};
    SHS.state.input = SHS.state.input || {};
    SHS.state.input.de = SHS.state.input.de || {};
    SHS.state.input.loadMode = SHS.state.input.loadMode || 'DE-V2';

    var de = SHS.state.input.de;
    var def = (SHS.loads && SHS.loads.deDefaults) ? SHS.loads.deDefaults : {};
    if (!de.snowZone)   de.snowZone   = def.snowZone   || 2;
    if (!de.windZone)   de.windZone   = def.windZone   || 2;
    if (!de.terrainCategory) de.terrainCategory = def.terrainCategory || 'III';
    if (!de.buildingCategory) de.buildingCategory = def.buildingCategory || 'A';
    if (!de.exposureFactor) de.exposureFactor = 1.0;
    if (!de.thermalFactor)  de.thermalFactor  = 1.0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Alle SHS-Module initialisieren
// ─────────────────────────────────────────────────────────────────────────────
function _initModules() {
    if (!window.SHS) return false;

    // Sicherstellen dass alle Module vorhanden sind
    var required = ['core', 'walls', 'members', 'loads', 'export'];
    for (var i = 0; i < required.length; i++) {
        if (!SHS[required[i]]) {
            console.warn('[SHStatikPanel] Modul fehlt: SHS.' + required[i]);
            return false;
        }
    }

    // DE-Loads patch aktivieren
    if (SHS.loads && typeof SHS.loads.patchComputeAll === 'function') {
        SHS.loads.patchComputeAll();
    }

    // Walls runner patch aktivieren
    if (SHS.walls && typeof SHS.walls.patchCoreRunner === 'function') {
        SHS.walls.patchCoreRunner();
    }

    // DE-Defaults setzen
    _ensureDeDefaults();

    console.log('[SHStatikPanel v' + _panel.version + '] Module initialisiert');
    return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// Statik berechnen
// ─────────────────────────────────────────────────────────────────────────────
function _runStatik() {
    if (!window.SHS || !SHS.core || typeof SHS.core.runAll !== 'function') return;
    if (window.SHK && window.SHK._building) return;

    try {
        SHS.core.runAll();
        // Dock-Badge + Panel aktualisieren (falls SHO_updateStatikBadge existiert)
        if (typeof window.SHO_updateStatikBadge === 'function') {
            window.SHO_updateStatikBadge();
        }
        // Panel live-refresh falls SHO.panelOpen === 'sta'
        if (window.SHO && SHO.panelOpen === 'sta' && SHS.ui && typeof SHS.ui.refresh === 'function') {
            SHS.ui.refresh();
        }
    } catch (ex) {
        console.warn('[SHStatikPanel] runAll Fehler:', ex);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// Wand-Heatmap: Wände nach Bracing-Score einfärben
// ─────────────────────────────────────────────────────────────────────────────
var _heatMats = {};

function _getHeatMat(grade) {
    if (_heatMats[grade]) return _heatMats[grade];
    var m = new pc.StandardMaterial();
    if (grade === 'fail') {
        m.diffuse  = new pc.Color(0.85, 0.22, 0.12);
        m.emissive = new pc.Color(0.10, 0.02, 0.01);
    } else if (grade === 'warn') {
        m.diffuse  = new pc.Color(0.92, 0.58, 0.08);
        m.emissive = new pc.Color(0.10, 0.06, 0.00);
    } else {
        m.diffuse  = new pc.Color(0.18, 0.72, 0.28);
        m.emissive = new pc.Color(0.02, 0.08, 0.03);
    }
    m.shininess = 8;
    m.update();
    _heatMats[grade] = m;
    return m;
}

function _applyMat(entity, mat) {
    if (!entity || !mat) return;
    try {
        entity.findComponents('render').forEach(function(r) {
            r.meshInstances.forEach(function(mi) { mi.material = mat; });
        });
    } catch(ex) {}
}

var _heatmapActive = false;

function SHO_toggleHeatmap(on) {
    _heatmapActive = on;
    window._shsHeatmapActive = on;
    window._shsHeatmapUserEnabled = !!on;
    if (!on) {
        var cells = window.SHG && SHG.cells ? SHG.cells : {};
        var baseMat = window.SHM && SHM.mat;
        if (!baseMat) return;
        Object.keys(cells).forEach(function(key) {
            var c = cells[key];
            if (c && c.entity) _applyMat(c.entity, baseMat);
        });
        return;
    }
    _applyHeatmap();
}

function _applyHeatmap() {
    if (!_heatmapActive || !window._shsHeatmapActive || !window._shsHeatmapUserEnabled) return;
    if (window._shsHeatmapSuppressUntil && Date.now() < window._shsHeatmapSuppressUntil) return;
    var cells = window.SHG && SHG.cells ? SHG.cells : {};
    var walls = window.SHS && SHS.state && SHS.state.walls ? SHS.state.walls : {};

    // Erst alles zurücksetzen
    var baseMat = window.SHM && SHM.mat;
    if (baseMat) {
        Object.keys(cells).forEach(function(key) {
            var c = cells[key];
            if (c && c.entity) _applyMat(c.entity, baseMat);
        });
    }

    // Dann Heatmap-Farben setzen
    Object.keys(walls).forEach(function(wallKey) {
        var wall = walls[wallKey];
        if (!wall || !wall.structural) return;
        var grade = wall.structural.grade || 'ok';
        var mat   = _getHeatMat(grade);

        for (var slot = 0; slot < (wall.slotCount || 0); slot++) {
            var cellKey = wall.face + '_' + wall.floor + '_' + slot;
            var cell    = cells[cellKey];
            if (cell && cell.entity) _applyMat(cell.entity, mat);
        }
    });
}

// Heatmap-Toggle global verfügbar machen
window.SHO_toggleHeatmap = SHO_toggleHeatmap;

// ─────────────────────────────────────────────────────────────────────────────
// Heatmap: globaler State wird in window._shsHeatmapActive verwaltet
// (Binding im Panel-HTML via SHO_bindStatikPanel in konfigurator_ui.js)
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStatikPanel.prototype.initialize = function() {
    var self = this;
    // Heatmap beim Start immer deaktiviert — User kann sie bewusst einschalten.
    window._shsHeatmapActive = false;
    window._shsHeatmapUserEnabled = false;
    console.log('[SHStatikPanel] init v' + _panel.version);

    // Module mit Verzögerung initialisieren (andere Scripts müssen zuerst laufen)
    function tryInit() {
        _panel._initAttempts++;
        if (_initModules()) {
            _panel._ready = true;
            // Ersten Lauf nach kurzer Wartezeit
            setTimeout(_runStatik, 600);
        } else if (_panel._initAttempts < 20) {
            setTimeout(tryInit, 300);
        } else {
            console.warn('[SHStatikPanel] Initialisierung fehlgeschlagen nach 20 Versuchen');
        }
    }
    setTimeout(tryInit, 200);
};

SHStatikPanel.prototype.update = function(dt) {
    if (!_panel._ready) return;
    if (window.SHK && window.SHK._building) return;

    var hash = _makeHash();
    if (hash === _panel._lastHash) {
        // Heatmap auch ohne Änderung aktuell halten
        _heatmapActive = !!window._shsHeatmapActive;
        if (_heatmapActive) _applyHeatmap();
        return;
    }

    var now = Date.now();
    if (now < _panel._nextRunAt) return;
    _panel._nextRunAt = now + _panel._debounceMs;
    _panel._lastHash = hash;

    _ensureDeDefaults();
    _runStatik();

    // Heatmap ggf. aktualisieren (State von globalem Flag lesen)
    _heatmapActive = !!window._shsHeatmapActive;
    if (_heatmapActive) {
        setTimeout(_applyHeatmap, 80);
    }
};
