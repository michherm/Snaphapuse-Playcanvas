// ============================================================================
// SnapHouse — OPENINGS CATALOG v1.0
// PlayCanvas Script Name: "snapHouseOpeningsCatalog"
// ============================================================================
var SHOpeningsCatalog = pc.createScript('snapHouseOpeningsCatalog');

window.SHO3 = window.SHO3 || {};
var SHO3 = window.SHO3;

SHO3.catalogVersion = '1.1';
SHO3.cat = SHO3.cat || {};

// Daten aus separater Datei übernehmen (snaphouse_openings_catalog_data.js)
// Fallback: Inline-Defaults wenn Datendatei nicht geladen
var _catData = (SHO3._catalogData) || {};
SHO3.cat.SLOT_MM = _catData.SLOT_MM || 600;
SHO3.cat.ALLOWED_SLOT_SIZES = _catData.ALLOWED_SLOT_SIZES || [1, 2, 3, 4];
SHO3.cat.items = _catData.items || {
    'win-1': { id:'win-1', type:'window', label:'Fenster — WikiHouse Variante 1', shortLabel:'Var. 1', icon:'🪟', slots:1, mm:600, variant:1, expertOnly:false },
    'win-2': { id:'win-2', type:'window', label:'Fenster — WikiHouse Variante 2', shortLabel:'Var. 2', icon:'🪟', slots:2, mm:1200, variant:2, expertOnly:false },
    'win-3': { id:'win-3', type:'window', label:'Fenster — WikiHouse Variante 3', shortLabel:'Var. 3', icon:'🪟', slots:1, mm:600, variant:3, expertOnly:false },
    'win-4': { id:'win-4', type:'window', label:'Fenster — WikiHouse Variante 4', shortLabel:'Var. 4', icon:'🪟', slots:2, mm:1200, variant:4, expertOnly:false },
    'door-1': { id:'door-1', type:'door', label:'Tür 1200', shortLabel:'T1200', icon:'🚪', slots:2, mm:1200, variant:1, expertOnly:false },
    'door-2': { id:'door-2', type:'door', label:'Tür 2400', shortLabel:'T2400', icon:'🚪', slots:4, mm:2400, variant:2, expertOnly:true },
    'sky-s': { id:'sky-s', type:'skylight', label:'Dachfenster 1200', shortLabel:'DF1200', icon:'☀️', slots:2, mm:1200, variant:0, expertOnly:false }
};

SHO3.cat.get = function (catKey) { return this.items[catKey] || null; };
SHO3.cat.exists = function (catKey) { return !!this.items[catKey]; };
SHO3.cat.getSlots = function (catKey) { var c = this.get(catKey); return c ? c.slots : 0; };
SHO3.cat.getType = function (catKey) { var c = this.get(catKey); return c ? c.type : null; };
SHO3.cat.isAllowedSlotSize = function (slots) { return this.ALLOWED_SLOT_SIZES.indexOf(slots) !== -1; };
SHO3.cat.listAll = function () { var out=[]; for (var k in this.items) out.push(this.items[k]); return out; };

SHO3.cat.getGlbName = function (catKey, sys, wallH, span) {
    var c = this.get(catKey);
    if (!c) return null;
    sys = String(sys || '250');
    wallH = wallH || 'XL';
    span = span || 'M';
    if (c.type === 'window') return 'SKYLARK' + sys + '_WINDOW_' + wallH + c.variant + '.glb';
    if (c.type === 'door') return 'SKYLARK' + sys + '_DOOR_' + wallH + c.variant + '.glb';
    if (c.type === 'skylight') return 'SKYLARK' + sys + '_SKYLIGHT_' + span + '.glb';
    return null;
};

SHO3.cat.describe = function (catKey) {
    var c = this.get(catKey);
    return c ? ((c.icon || '') + ' ' + c.label).trim() : 'Unbekannt';
};

SHOpeningsCatalog.prototype.initialize = function () {
    console.log('[SHO3.catalog] init v' + SHO3.catalogVersion);
};
