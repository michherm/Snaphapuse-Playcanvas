// ============================================================================
// SnapHouse — KONFIGURATOR v7  (Skylark 250 + 200)
// NEU: Messtool mm, Wandkonturen, neue Farben, Etagen
// ============================================================================

var WHKonf = pc.createScript('snapHouseKonfigurator');

var FLOOR_Y = 0.380;
var END_W   = 0.3182;

// ── KATALOGDATEN ─────────────────────────────────────────────────────────
// Bevorzugt aus separaten Dateien (Phase 1 Umbau):
//   snaphouse_catalog_sequences.js   → G42_SEQ_250, G42_SEQ_200, S10_SEQ_250
//   snaphouse_catalog_platforms.js   → PLATFORMS_250, PLATFORMS_200
//   snaphouse_catalog_walls.js       → WALL_DATA, WALL_COLORS, _wallColorIdx, COLORS
//
// Falls die externen Dateien NICHT geladen sind, greifen die Inline-Fallbacks:

if (typeof G42_SEQ_250 === 'undefined') {
    var G42_SEQ_250 = {
        'XXS':[{name:'SKYLARK250_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK250_WALL_G42_2.glb',pz:0.908,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK250_WALL_G42_3R.glb',pz:1.508,rx:270,ry:270,rz:0,ck:'G42_3R'},{name:'SKYLARK250_WALL_G42_8.glb',pz:2.108,rx:0,ry:270,rz:270,ck:'G42_8'},{name:'SKYLARK250_WALL_G42_9.glb',pz:2.708,rx:0,ry:270,rz:270,ck:'G42_9'}],
        'XS':[{name:'SKYLARK250_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK250_WALL_G42_2.glb',pz:0.908,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK250_WALL_G42_3R2.glb',pz:1.508,rx:270,ry:270,rz:0,ck:'G42_3R2'},{name:'SKYLARK250_WALL_G42_7R2.glb',pz:2.108,rx:270,ry:270,rz:0,ck:'G42_7R2'},{name:'SKYLARK250_WALL_G42_8.glb',pz:2.708,rx:0,ry:270,rz:270,ck:'G42_8'},{name:'SKYLARK250_WALL_G42_9.glb',pz:3.308,rx:0,ry:270,rz:270,ck:'G42_9'}],
        'S':[{name:'SKYLARK250_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK250_WALL_G42_2.glb',pz:0.908,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK250_WALL_G42_3.glb',pz:1.508,rx:90,ry:270,rz:180,ck:'G42_3'},{name:'SKYLARK250_WALL_G42_4R.glb',pz:2.098,rx:270,ry:270,rz:0,ck:'G42_4R'},{name:'SKYLARK250_WALL_G42_7.glb',pz:2.718,rx:270,ry:270,rz:0,ck:'G42_7'},{name:'SKYLARK250_WALL_G42_8.glb',pz:3.318,rx:0,ry:270,rz:270,ck:'G42_8'},{name:'SKYLARK250_WALL_G42_9.glb',pz:3.918,rx:0,ry:270,rz:270,ck:'G42_9'}],
        'M':[{name:'SKYLARK250_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK250_WALL_G42_2.glb',pz:0.908,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK250_WALL_G42_3.glb',pz:1.508,rx:90,ry:270,rz:180,ck:'G42_3'},{name:'SKYLARK250_WALL_G42_4R2.glb',pz:2.098,rx:270,ry:270,rz:0,ck:'G42_4R2'},{name:'SKYLARK250_WALL_G42_6R2.glb',pz:2.718,rx:270,ry:270,rz:0,ck:'G42_6R2'},{name:'SKYLARK250_WALL_G42_7.glb',pz:3.318,rx:270,ry:270,rz:0,ck:'G42_7'},{name:'SKYLARK250_WALL_G42_8.glb',pz:3.918,rx:0,ry:270,rz:270,ck:'G42_8'},{name:'SKYLARK250_WALL_G42_9.glb',pz:4.518,rx:0,ry:270,rz:270,ck:'G42_9'}],
        'L':[{name:'SKYLARK250_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK250_WALL_G42_2.glb',pz:0.918,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK250_WALL_G42_3.glb',pz:1.508,rx:90,ry:270,rz:180,ck:'G42_3'},{name:'SKYLARK250_WALL_G42_4.glb',pz:2.118,rx:270,ry:270,rz:0,ck:'G42_4'},{name:'SKYLARK250_WALL_G42_5R.glb',pz:2.718,rx:270,ry:270,rz:0,ck:'G42_5R'},{name:'SKYLARK250_WALL_G42_6.glb',pz:3.318,rx:270,ry:270,rz:0,ck:'G42_6'},{name:'SKYLARK250_WALL_G42_7.glb',pz:3.918,rx:270,ry:270,rz:0,ck:'G42_7'},{name:'SKYLARK250_WALL_G42_8.glb',pz:4.518,rx:0,ry:270,rz:270,ck:'G42_8'},{name:'SKYLARK250_WALL_G42_9.glb',pz:5.118,rx:0,ry:270,rz:270,ck:'G42_9'}]
    };
    console.log('[WHKonf] G42_SEQ_250 Inline-Fallback aktiv');
}

if (typeof G42_SEQ_200 === 'undefined') {
    var G42_SEQ_200 = {
        'XXXS':[{name:'SKYLARK200_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK200_WALL_G42_2R.glb',pz:0.855,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK200_WALL_G42_6R.glb',pz:1.468,rx:270,ry:270,rz:0,ck:'G42_6R'},{name:'SKYLARK200_WALL_G42_7.glb',pz:2.068,rx:0,ry:270,rz:270,ck:'G42_7'}],
        'XXS':[{name:'SKYLARK200_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK200_WALL_G42_2.glb',pz:0.855,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK200_WALL_G42_3R.glb',pz:1.456,rx:270,ry:270,rz:0,ck:'G42_3R'},{name:'SKYLARK200_WALL_G42_6.glb',pz:2.068,rx:270,ry:270,rz:0,ck:'G42_6'},{name:'SKYLARK200_WALL_G42_7.glb',pz:2.668,rx:0,ry:270,rz:270,ck:'G42_7'}],
        'XS':[{name:'SKYLARK200_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK200_WALL_G42_2.glb',pz:0.855,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK200_WALL_G42_3R2.glb',pz:1.456,rx:270,ry:270,rz:0,ck:'G42_3R2'},{name:'SKYLARK200_WALL_G42_5R2.glb',pz:2.068,rx:270,ry:270,rz:0,ck:'G42_5R2'},{name:'SKYLARK200_WALL_G42_6.glb',pz:2.668,rx:270,ry:270,rz:0,ck:'G42_6'},{name:'SKYLARK200_WALL_G42_7.glb',pz:3.268,rx:0,ry:270,rz:270,ck:'G42_7'}],
        'S':[{name:'SKYLARK200_WALL_G42_1.glb',pz:0,rx:270,ry:270,rz:0,ck:'G42_1'},{name:'SKYLARK200_WALL_G42_2.glb',pz:0.855,rx:270,ry:270,rz:0,ck:'G42_2'},{name:'SKYLARK200_WALL_G42_3.glb',pz:1.456,rx:90,ry:270,rz:180,ck:'G42_3'},{name:'SKYLARK200_WALL_G42_4R.glb',pz:2.057,rx:270,ry:270,rz:0,ck:'G42_4R'},{name:'SKYLARK200_WALL_G42_5.glb',pz:2.668,rx:270,ry:270,rz:0,ck:'G42_5'},{name:'SKYLARK200_WALL_G42_6.glb',pz:3.268,rx:270,ry:270,rz:0,ck:'G42_6'},{name:'SKYLARK200_WALL_G42_7.glb',pz:3.868,rx:0,ry:270,rz:270,ck:'G42_7'}]
    };
    console.log('[WHKonf] G42_SEQ_200 Inline-Fallback aktiv');
}

if (typeof S10_SEQ_250 === 'undefined') {
    var S10_SEQ_250 = {
        'XXS':[{name:'SKYLARK250_WALL_S10_1.glb',pz:0},{name:'SKYLARK250_WALL_S10_2.glb',pz:0.918},{name:'SKYLARK250_WALL_S10_3.glb',pz:1.508},{name:'SKYLARK250_WALL_S10_4.glb',pz:2.118},{name:'SKYLARK250_WALL_S10_5R.glb',pz:2.702}],
        'XS':[{name:'SKYLARK250_WALL_S10_1.glb',pz:0},{name:'SKYLARK250_WALL_S10_2.glb',pz:0.918},{name:'SKYLARK250_WALL_S10_3.glb',pz:1.508},{name:'SKYLARK250_WALL_S10_4.glb',pz:2.118},{name:'SKYLARK250_WALL_S10_5.glb',pz:2.702},{name:'SKYLARK250_WALL_S10_6R.glb',pz:3.318}],
        'S':[{name:'SKYLARK250_WALL_S10_1.glb',pz:0},{name:'SKYLARK250_WALL_S10_2.glb',pz:0.918},{name:'SKYLARK250_WALL_S10_3.glb',pz:1.508},{name:'SKYLARK250_WALL_S10_4.glb',pz:2.118},{name:'SKYLARK250_WALL_S10_5.glb',pz:2.702},{name:'SKYLARK250_WALL_S10_6.glb',pz:3.318},{name:'SKYLARK250_WALL_S10_7R.glb',pz:3.918}],
        'M':[{name:'SKYLARK250_WALL_S10_1.glb',pz:0},{name:'SKYLARK250_WALL_S10_2.glb',pz:0.918},{name:'SKYLARK250_WALL_S10_3.glb',pz:1.508},{name:'SKYLARK250_WALL_S10_4.glb',pz:2.118},{name:'SKYLARK250_WALL_S10_5.glb',pz:2.702},{name:'SKYLARK250_WALL_S10_6.glb',pz:3.318},{name:'SKYLARK250_WALL_S10_7.glb',pz:3.918},{name:'SKYLARK250_WALL_S10_8R.glb',pz:4.518}],
        'L':[{name:'SKYLARK250_WALL_S10_1.glb',pz:0},{name:'SKYLARK250_WALL_S10_2.glb',pz:0.918},{name:'SKYLARK250_WALL_S10_3.glb',pz:1.508},{name:'SKYLARK250_WALL_S10_4.glb',pz:2.118},{name:'SKYLARK250_WALL_S10_5.glb',pz:2.702},{name:'SKYLARK250_WALL_S10_6.glb',pz:3.318},{name:'SKYLARK250_WALL_S10_7.glb',pz:3.918},{name:'SKYLARK250_WALL_S10_8.glb',pz:4.518},{name:'SKYLARK250_WALL_S10_9R.glb',pz:5.118}]
    };
    console.log('[WHKonf] S10_SEQ_250 Inline-Fallback aktiv');
}

if (typeof PLATFORMS_250 === 'undefined') {
    var PLATFORMS_250 = {
        'XXS':{floor:'SKYLARK250_FLOOR_XXS_0.glb',floor1:'SKYLARK250_FLOOR_XXS.glb',end:'SKYLARK250_END_XXS_0.glb',end1:'SKYLARK250_END_XXS_1.glb',corner:'SKYLARK250_CORNER_S.glb',wall:'SKYLARK250_WALL_S.glb',roof:'SKYLARK250_ROOF_XXS42.glb',roofFlat:'SKYLARK250_ROOF_XXS10.glb'},
        'XS':{floor:'SKYLARK250_FLOOR_XS_0.glb',floor1:'SKYLARK250_FLOOR_XS.glb',end:'SKYLARK250_END_XS_0.glb',end1:'SKYLARK250_END_XS_1.glb',corner:'SKYLARK250_CORNER_M.glb',wall:'SKYLARK250_WALL_M.glb',roof:'SKYLARK250_ROOF_XS42.glb',roofFlat:'SKYLARK250_ROOF_XS10.glb'},
        'S':{floor:'SKYLARK250_FLOOR_S_0.glb',floor1:'SKYLARK250_FLOOR_S.glb',end:'SKYLARK250_END_S_0.glb',end1:'SKYLARK250_END_S_1.glb',corner:'SKYLARK250_CORNER_L.glb',wall:'SKYLARK250_WALL_L.glb',roof:'SKYLARK250_ROOF_S42.glb',roofFlat:'SKYLARK250_ROOF_S10.glb'},
        'M':{floor:'SKYLARK250_FLOOR_M_0.glb',floor1:'SKYLARK250_FLOOR_M.glb',end:'SKYLARK250_END_M_0.glb',end1:'SKYLARK250_END_M_1.glb',corner:'SKYLARK250_CORNER_XL.glb',wall:'SKYLARK250_WALL_XL.glb',roof:'SKYLARK250_ROOF_M42.glb',roofFlat:'SKYLARK250_ROOF_M10.glb'},
        'L':{floor:'SKYLARK250_FLOOR_L_0.glb',floor1:'SKYLARK250_FLOOR_L.glb',end:'SKYLARK250_END_L_0.glb',end1:'SKYLARK250_END_L_1.glb',corner:'SKYLARK250_CORNER_S.glb',wall:'SKYLARK250_WALL_S.glb',roof:'SKYLARK250_ROOF_L42.glb',roofFlat:'SKYLARK250_ROOF_L10.glb'}
    };
    console.log('[WHKonf] PLATFORMS_250 Inline-Fallback aktiv');
}

if (typeof PLATFORMS_200 === 'undefined') {
    var PLATFORMS_200 = {
        'XXXS':{floor:'SKYLARK200_FLOOR_XXXS_0.glb',floor1:'SKYLARK200_FLOOR_XXXS_1.glb',end:'SKYLARK200_END_XXXS_0.glb',end1:'SKYLARK200_END_XXXS_1.glb',corner:'SKYLARK200_CORNER_S.glb',wall:'SKYLARK200_WALL_S.glb',roof:'SKYLARK200_ROOF_42_XXXS.glb',roofFlat:'SKYLARK200_ROOF_XXXS.glb',verge:'SKYLARK200_VERGE_XXXS.glb',verge1:'SKYLARK200_VERGE_XXXS_1.glb',roof1:'SKYLARK200_ROOF_XXXS.glb'},
        'XXS':{floor:'SKYLARK200_FLOOR_XXS_0.glb',floor1:'SKYLARK200_FLOOR_XXS_1.glb',end:'SKYLARK200_END_XXS_0.glb',end1:'SKYLARK200_END_XXS_1.glb',corner:'SKYLARK200_CORNER_M.glb',wall:'SKYLARK200_WALL_M.glb',roof:'SKYLARK200_ROOF_42_XXS.glb',roofFlat:'SKYLARK200_ROOF_XXS.glb',verge:'SKYLARK200_VERGE_XXS.glb',verge1:'SKYLARK200_VERGE_XXS_1.glb',roof1:'SKYLARK200_ROOF_XXS.glb'},
        'XS':{floor:'SKYLARK200_FLOOR_XS_0.glb',floor1:'SKYLARK200_FLOOR_XS_1.glb',end:'SKYLARK200_END_XS_0.glb',end1:'SKYLARK200_END_XS_1.glb',corner:'SKYLARK200_CORNER_L.glb',wall:'SKYLARK200_WALL_L.glb',roof:'SKYLARK200_ROOF_42_XS.glb',roofFlat:'SKYLARK200_ROOF_XS.glb',verge:'SKYLARK200_VERGE_XS.glb',verge1:'SKYLARK200_VERGE_XS_1.glb',roof1:'SKYLARK200_ROOF_XS.glb'},
        'S':{floor:'SKYLARK200_FLOOR_S_0.glb',floor1:'SKYLARK200_FLOOR_S_1.glb',end:'SKYLARK200_END_S_0.glb',end1:'SKYLARK200_END_S_1.glb',corner:'SKYLARK200_CORNER_XL.glb',wall:'SKYLARK200_WALL_XL.glb',roof:'SKYLARK200_ROOF_42_S.glb',roofFlat:'SKYLARK200_ROOF_S.glb',verge:'SKYLARK200_VERGE_S.glb',verge1:'SKYLARK200_VERGE_S_1.glb',roof1:'SKYLARK200_ROOF_S.glb'}
    };
    console.log('[WHKonf] PLATFORMS_200 Inline-Fallback aktiv');
}

if (typeof WALL_DATA === 'undefined') {
    var WALL_DATA = {
        '250':{'S':{wall:'SKYLARK250_WALL_S.glb',corner:'SKYLARK250_CORNER_S.glb'},'M':{wall:'SKYLARK250_WALL_M.glb',corner:'SKYLARK250_CORNER_M.glb'},'L':{wall:'SKYLARK250_WALL_L.glb',corner:'SKYLARK250_CORNER_L.glb'},'XL':{wall:'SKYLARK250_WALL_XL.glb',corner:'SKYLARK250_CORNER_XL.glb'}},
        '200':{'S':{wall:'SKYLARK200_WALL_S.glb',corner:'SKYLARK200_CORNER_S.glb'},'M':{wall:'SKYLARK200_WALL_M.glb',corner:'SKYLARK200_CORNER_M.glb'},'L':{wall:'SKYLARK200_WALL_L.glb',corner:'SKYLARK200_CORNER_L.glb'},'XL':{wall:'SKYLARK200_WALL_XL.glb',corner:'SKYLARK200_CORNER_XL.glb'}}
    };
    console.log('[WHKonf] WALL_DATA Inline-Fallback aktiv');
}

if (typeof WALL_COLORS === 'undefined') {
    var WALL_COLORS = [[0.85,0.85,0.85],[0.70,0.85,1.00],[0.85,0.70,1.00],[0.70,1.00,0.85],[1.00,0.85,0.70],[0.70,0.95,0.70],[1.00,0.75,0.75],[0.75,0.90,1.00]];
    console.log('[WHKonf] WALL_COLORS Inline-Fallback aktiv');
}
if (typeof _wallColorIdx === 'undefined') { var _wallColorIdx = 0; }

if (typeof COLORS === 'undefined') {
    var COLORS = {
        floor:[0.55,0.45,0.30],end:[0.20,0.40,0.90],corner:[0.90,0.40,0.10],
        wall:[0.85,0.85,0.85],roof:[0.45,0.45,0.60],
        G42_1:[1.0,0.1,0.1],G42_2:[1.0,0.5,0.0],G42_2R:[1.0,0.5,0.0],
        G42_3:[0.9,0.9,0.0],G42_3R:[0.9,0.9,0.0],G42_3R2:[0.9,0.9,0.0],
        G42_4:[0.2,0.8,0.0],G42_4R:[0.2,0.8,0.0],G42_4R2:[0.2,0.8,0.0],
        G42_5:[0.0,0.9,0.5],G42_5R:[0.0,0.9,0.6],G42_5R2:[0.0,0.9,0.6],
        G42_6:[0.0,0.6,1.0],G42_6R:[0.0,0.6,1.0],G42_6R2:[0.0,0.6,1.0],
        G42_7:[0.5,0.0,1.0],G42_7R2:[0.5,0.0,1.0],
        G42_8:[0.9,0.0,0.9],G42_9:[1.0,0.4,0.7]
    };
    console.log('[WHKonf] COLORS Inline-Fallback aktiv');
}

// ── Initialize ────────────────────────────────────────────────────────────
WHKonf.prototype.initialize = function() {
    var self = this;
    window.SHK = self; // Global zugänglich für alle Module
    self._cache    = {};
    self._entities = [];
    self._outlines = [];

    // ── Phase-1-Brücke: Defaults aus houseState laden ────────
    // Falls houseState geladen ist, übernehmen wir seine Werte.
    // Falls nicht, greifen die bisherigen Defaults (Abwärtskompatibel).
    if (window.SH_STATE && window.SH_applyToKonf) {
        window.SH_applyToKonf(self);
        if (typeof self._withBaseFloor === 'undefined') self._withBaseFloor = true;
        console.log('[WHKonf] Initialisierung aus SH_STATE übernommen.');
    } else {
        self._sys      = '250';
        self._span     = 'M';
        self._wallH    = 'XL';
        self._wallHArr = ['XL','XL','XL'];
        self._etagen   = 1;
        self._roofType = 'saddle';
        self._gefalle  = 'vorne';
        self._wallHPult= 0;
        self._nFloor   = 8;
        self._withBaseFloor = true;
        console.log('[WHKonf] Initialisierung mit internen Defaults (kein SH_STATE).');
    }
    self._building = false;
    self._pL = null; self._pR = null;
    self._active = 0;
    self._step   = 0.1;
    self._showOutlines = true;
    self._measMode  = false;
    self._measPt1   = null;
    self._measLine  = null;
    self._explodedView = { active: false, target: 0, current: 0 };
    self._off = [
        {dpx: 0.600, dpy:-0.018, dpz:0, dry:270},
        {dpx:-0.600, dpy:-0.018, dpz:0, dry:270}
    ];

    window.addEventListener('keydown', function(e){
        if(!e||!e.key) return;
        var k = e.key.toUpperCase();
        var o = self._off[self._active];
        if     (k==='W'){o.dpz -= self._step;}
        else if(k==='S'){o.dpz += self._step;}
        else if(k==='A'){o.dpx -= self._step;}
        else if(k==='D'){o.dpx += self._step;}
        else if(k==='Q'){o.dpy += self._step;}
        else if(k==='E'){o.dpy -= self._step;}
        else if(k==='J'){o.dry = (o.dry-90+360)%360;}
        else if(k==='L'){o.dry = (o.dry+90)%360;}
        else if(k==='F'){self._step=0.010; self._updateRoofUI(); return;}
        else if(k==='H'){self._step=0.018; self._updateRoofUI(); return;}
        else if(k==='G'){self._step=0.100; self._updateRoofUI(); return;}
        else if(k==='TAB'){
            e.preventDefault();
            self._active = 1-self._active;
            self._updateRoofUI(); self._recolorRoofs(); return;
        }
        else if(k==='R'){self._off=[{dpx:0.600,dpy:-0.018,dpz:0,dry:270},{dpx:-0.600,dpy:-0.018,dpz:0,dry:270}];}
        else if(k==='C'){self._printRoofOutput(); return;}
        else return;
        self._repositionRoofs();
        self._updateRoofUI();
    });

    // Licht: SH_VISUAL.applyToConfigurator (Modulkanten / flaches Studio via config.js)
    var sun = new pc.Entity('Sun');
    var _shLowMemMode = false;
    try { _shLowMemMode = localStorage.getItem('sh_lowmem_mode') === '1'; } catch (eLowMem) {}
    sun.addComponent('light', {
        type: 'directional',
        color: new pc.Color(1.0, 0.957, 0.863),
        intensity: 1.35,
        castShadows: !_shLowMemMode,
        shadowResolution: _shLowMemMode ? 1024 : 2048
    });
    try { sun.light.shadowDistance = 140; } catch (eSun) {}
    try { sun.light.shadowType = pc.SHADOW_PCF5; } catch (eSh) {}
    try { sun.light.shadowBias = 0.025; } catch (eSb) {}
    try { sun.light.normalOffsetBias = 0.06; } catch (eNob) {}
    sun.setEulerAngles(35, 25, 0);
    self.app.root.addChild(sun);
    self._sunEntity = sun;
    if (window.SH_VISUAL && typeof SH_VISUAL.applyToConfigurator === 'function')
        SH_VISUAL.applyToConfigurator(self.app, sun);
    else
        self.app.scene.ambientLight = new pc.Color(0.88, 0.88, 0.90);

    // Ground plane entfernt — transparenter Hintergrund

    // Orbit: Limits & Rad aus config.js (CAMERA.distMin/distMax/zoomSensitivity).
    var _orbMin = 6;
    var _orbMax = 56;
    var _orbZoomSpeed = 0.18;
    try {
        if (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') {
            _orbMin = SH_CONFIG.get('CAMERA.distMin', _orbMin);
            _orbMax = SH_CONFIG.get('CAMERA.distMax', _orbMax);
            _orbZoomSpeed = SH_CONFIG.get('CAMERA.zoomSensitivity', _orbZoomSpeed);
        }
    } catch (eOrbCfg) {}
    var _iniYaw = 42;
    var _iniPitch = 5;
    var _iniDist = 8.5;
    try {
        if (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') {
            _iniYaw = SH_CONFIG.get('CAMERA.defaultYaw', _iniYaw);
            _iniPitch = SH_CONFIG.get('CAMERA.defaultPitch', _iniPitch);
            _iniDist = SH_CONFIG.get('CAMERA.defaultDist', _iniDist);
        }
    } catch (eIni) {}
    // Startansicht; Pivot folgt der Haus-Bounding-Box (_startShowcaseCamera).
    self.orbit = {
        target: new pc.Vec3(0, 2.5, 0),
        yaw: _iniYaw,
        pitch: _iniPitch,
        dist: Math.max(_iniDist, _orbMin),
        minDist: _orbMin,
        maxDist: _orbMax
    };
    self._zoomCfg = {
        minDist: _orbMin,
        maxDist: _orbMax,
        speed: _orbZoomSpeed,
        damping: 0.12,
        dampingDist: 0.48,
        fovNear: 48,
        fovFar: 48
    };
    self._camNow = {
        yaw: self.orbit.yaw,
        pitch: self.orbit.pitch,
        dist: self.orbit.dist,
        target: self.orbit.target.clone()
    };
    self._drag=false; self._lm=null; self._dragButton = -1;
    self._zoomSafe = { minDist: _orbMin, maxDist: _orbMax };
    try {
        if (self.entity && self.entity.camera) {
            self.entity.camera.nearClip = 0.1;
            self.entity.camera.farClip = 1000;
        }
    } catch (eCam) {}
    self._updateZoomLimits = function(totalW, fD, finalTop) {
        var w = Math.max(1, Number(totalW) || 1);
        var d = Math.max(1, Number(fD) || 1);
        var h = Math.max(1, Number(finalTop) || 1);
        var footprint = Math.max(w, d);
        var minD = Math.max(self._zoomCfg.minDist, footprint * 0.26, h * 0.20);
        var maxD = self._zoomCfg.maxDist;
        self._zoomSafe.minDist = minD;
        self._zoomSafe.maxDist = maxD;
        self.orbit.minDist = minD;
        self.orbit.maxDist = maxD;
        try {
            self.orbit.dist = pc.math.clamp(self.orbit.dist, self.orbit.minDist, self.orbit.maxDist);
        } catch (eCl) {}
        if (typeof self._syncOrbitFovRange === 'function') self._syncOrbitFovRange();
    };
    self._showcaseAnim = null;
    self._cameraMode = String(window.SH_CAMERA_MODE || 'human').toLowerCase() === 'architect' ? 'architect' : 'human';
    self._cameraProfiles = {
        human: { eyeY: 1.48, targetFactor: 0.34, lowYFactor: 0.08, minLowY: 1.15, fallbackTargetY: 2.40, fov: 44, minViewDist: 9, distMul: 1.68, allowTopDown: false },
        architect: { eyeY: 4.20, targetFactor: 0.56, lowYFactor: 0.95, minLowY: 3.80, fallbackTargetY: 3.10, fov: 42, minViewDist: 15.0, distMul: 2.15, allowTopDown: true }
    };
    self.getCameraProfile = function () {
        return self._cameraProfiles[self._cameraMode] || self._cameraProfiles.human;
    };
    /** Brennweite / FOV: Basis aus Profil; bei Mehrfamilien leicht erweitern (vorher fälschlich min 40° — blockierte Telebrennweite). */
    self.getEffectiveCameraFov = function () {
        if (typeof self._cameraFovOverride === 'number' && isFinite(self._cameraFovOverride)) {
            return pc.math.clamp(self._cameraFovOverride, 20, 80);
        }
        var p = self.getCameraProfile();
        var base = (p && p.fov != null) ? p.fov : 24;
        var et = parseInt(self._etagen, 10) || 1;
        try {
            if (window.SHO && SHO.konf && SHO.konf._etagen != null) {
                et = parseInt(SHO.konf._etagen, 10) || et;
            }
        } catch (eEtF) {}
        if (et >= 3) base += 2.5;
        else if (et === 2) base += 1.25;
        var lo = (self._cameraMode === 'architect') ? 28 : 26;
        var hi = (self._cameraMode === 'architect') ? 58 : 56;
        return Math.min(Math.max(base, lo), hi);
    };
    self._syncOrbitFovRange = function () {
        var mid = self.getEffectiveCameraFov();
        self._zoomCfg.fovNear = mid;
        self._zoomCfg.fovFar = mid;
    };
    self.setCameraFovOverride = function (fov) {
        var n = Number(fov);
        self._cameraFovOverride = isFinite(n) ? pc.math.clamp(n, 20, 80) : null;
        if (typeof self._syncOrbitFovRange === 'function') self._syncOrbitFovRange();
        try {
            if (self.entity && self.entity.camera) self.entity.camera.fov = self.getEffectiveCameraFov();
        } catch (eSetFov) {}
    };
    self._syncOrbitFovRange();
    try {
        if (self.entity && self.entity.camera) {
            self.entity.camera.fov = self.getEffectiveCameraFov();
        }
    } catch (eCamFov) {}
    self.setCameraMode = function (mode) {
        var m = String(mode || '').toLowerCase();
        self._cameraMode = (m === 'architect') ? 'architect' : 'human';
        window.SH_CAMERA_MODE = self._cameraMode;
        if (typeof self._syncOrbitFovRange === 'function') self._syncOrbitFovRange();
        try {
            if (self.entity && self.entity.camera && typeof self.getEffectiveCameraFov === 'function') {
                self.entity.camera.fov = self.getEffectiveCameraFov();
            }
        } catch (eModeFov) {}
    };
    window.SH_setCameraMode = function (mode) {
        if (window.SHK && typeof window.SHK.setCameraMode === 'function') window.SHK.setCameraMode(mode);
    };
    self._sunAngles = [
        [30, 18, 0],
        [35, 25, 0],
        [42, 35, 0]
    ];
    self._sunAngleIdx = 1;
    self._lightMode = 'natural'; // natural | even
    self.applyLightingMode = function () {
        if (!self.app || !self.app.scene || !self._sunEntity || !self._sunEntity.light) return;
        var scene = self.app.scene;
        var sunEnt = self._sunEntity;
        var sun = sunEnt.light;
        var a = self._sunAngles[self._sunAngleIdx] || self._sunAngles[1];
        sunEnt.setEulerAngles(a[0], a[1], a[2]);
        if (self._lightMode === 'even') {
            sun.intensity = 1.25;
            sun.castShadows = false;
            scene.ambientLight = new pc.Color(0.95, 0.95, 0.97);
            window.SH_LIGHT_EVEN_ACTIVE = true;
        } else {
            sun.intensity = 2.65;
            sun.castShadows = true;
            try {
                sun.color = new pc.Color(1.0, 0.97, 0.92);
            } catch (eCol) {}
            scene.ambientLight = new pc.Color(0.90, 0.88, 0.84);
            window.SH_LIGHT_EVEN_ACTIVE = false;
        }
    };
    self.cycleSunAngle = function () {
        self._sunAngleIdx = (self._sunAngleIdx + 1) % self._sunAngles.length;
        self.applyLightingMode();
    };
    self.toggleLightMode = function () {
        self._lightMode = (self._lightMode === 'even') ? 'natural' : 'even';
        self.applyLightingMode();
    };
    window.SH_cycleSunAngle = function () {
        if (window.SHK && typeof window.SHK.cycleSunAngle === 'function') window.SHK.cycleSunAngle();
    };
    window.SH_toggleLightMode = function () {
        if (window.SHK && typeof window.SHK.toggleLightMode === 'function') window.SHK.toggleLightMode();
    };
    window.SH_setExplodedView = function (active) {
        if (window.SHK && typeof window.SHK.setExplodedView === 'function') window.SHK.setExplodedView(active);
    };
    window.SH_toggleExplodedView = function () {
        if (window.SHK && typeof window.SHK.toggleExplodedView === 'function') window.SHK.toggleExplodedView();
    };
    self.applyLightingMode();
    self._computeHouseBounds = function () {
        var hasAny = false;
        var minV = new pc.Vec3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
        var maxV = new pc.Vec3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
        var list = self._entities || [];
        for (var i = 0; i < list.length; i++) {
            var ent = list[i];
            if (!ent || !ent.findComponents) continue;
            var renders = [];
            try { renders = ent.findComponents('render') || []; } catch (eR) {}
            for (var r = 0; r < renders.length; r++) {
                var comp = renders[r];
                var mis = (comp && comp.meshInstances) ? comp.meshInstances : [];
                for (var m = 0; m < mis.length; m++) {
                    var mi = mis[m];
                    var aabb = mi && mi.aabb;
                    if (!aabb || !aabb.center || !aabb.halfExtents) continue;
                    hasAny = true;
                    var c = aabb.center;
                    var h = aabb.halfExtents;
                    minV.x = Math.min(minV.x, c.x - h.x); minV.y = Math.min(minV.y, c.y - h.y); minV.z = Math.min(minV.z, c.z - h.z);
                    maxV.x = Math.max(maxV.x, c.x + h.x); maxV.y = Math.max(maxV.y, c.y + h.y); maxV.z = Math.max(maxV.z, c.z + h.z);
                }
            }
        }
        if (!hasAny) return null;
        var size = new pc.Vec3(maxV.x - minV.x, maxV.y - minV.y, maxV.z - minV.z);
        return { min: minV, max: maxV, size: size, center: new pc.Vec3((minV.x + maxV.x) * 0.5, (minV.y + maxV.y) * 0.5, (minV.z + maxV.z) * 0.5) };
    };
    /** Mehr Abstand bei 2/3 Etagen und größerer Gebäudehöhe, damit das Haus im Bild bleibt. */
    self.getCameraHeightDistanceMul = function (bounds) {
        var m = 1;
        var et = parseInt(self._etagen, 10) || 1;
        try {
            if (window.SHO && SHO.konf && SHO.konf._etagen != null) {
                et = parseInt(SHO.konf._etagen, 10) || et;
            }
        } catch (eEt) {}
        if (et >= 3) m *= 1.26;
        else if (et === 2) m *= 1.14;
        if (bounds && bounds.size && bounds.size.y > 0.1) {
            var h = bounds.size.y;
            m *= (1 + Math.max(0, h - 5.2) * 0.068);
        }
        // Zwei volle Geschosse: nach dem Bau etwas näher (~10 % zum berechneten Abstand).
        if (et === 2) m *= 0.9;
        return Math.min(Math.max(m, 1), 1.58);
    };
    self._startShowcaseCamera = function (fallbackTarget) {
        var camCfg = self.getCameraProfile();
        var b = self._computeHouseBounds();
        var _shShowcaseBack = 0.78;
        var _shShowcaseRaiseY = 0.78;
        var target = new pc.Vec3(0, camCfg.fallbackTargetY, 0);
        var camPos = new pc.Vec3(12 * _shShowcaseBack, camCfg.eyeY + _shShowcaseRaiseY, 17 * _shShowcaseBack);
        if (b && b.center) {
            var size = Math.max(b.size.x, b.size.z);
            var hMul = (typeof self.getCameraHeightDistanceMul === 'function') ? self.getCameraHeightDistanceMul(b) : 1;
            var distance = Math.max(camCfg.minViewDist || 9, size * (camCfg.distMul || 1.68)) * _shShowcaseBack * hMul;
            target = new pc.Vec3(b.center.x, b.center.y + b.size.y * camCfg.targetFactor, b.center.z);
            if (document.body && document.body.classList && document.body.classList.contains('sho-mobile')) {
                target.y = Math.max(target.y - Math.max(0.35, b.size.y * 0.16), b.center.y + 0.55);
                // Smartphone: deutlich mehr Abstand, sonst wirkt das Haus „angezoomt“ (nur halb sichtbar).
                distance *= 1.72;
                try {
                    var _ar = (window.innerHeight > 0) ? (window.innerWidth / window.innerHeight) : 1;
                    if (_ar < 0.58) distance *= 1.24;
                } catch (eArMob) {}
            }
            camPos = new pc.Vec3(
                target.x + distance * 0.65,
                Math.max(camCfg.minLowY, b.center.y + b.size.y * camCfg.lowYFactor) + _shShowcaseRaiseY,
                target.z + distance * 0.85
            );
            if (camCfg.allowTopDown !== true && camPos.y >= target.y) camPos.y = target.y - 0.45;
            if (self._updateZoomLimits) self._updateZoomLimits(b.size.x, b.size.z, b.size.y);
        } else if (fallbackTarget && fallbackTarget.clone) {
            target = fallbackTarget.clone();
            target.y = camCfg.fallbackTargetY;
            camPos = new pc.Vec3(target.x + 16 * _shShowcaseBack, camCfg.eyeY + _shShowcaseRaiseY, target.z + 22 * _shShowcaseBack);
        }
        var _etCam = parseInt(self._etagen, 10) || 1;
        try {
            if (window.SHO && SHO.konf && SHO.konf._etagen != null) {
                _etCam = parseInt(SHO.konf._etagen, 10) || _etCam;
            }
        } catch (eEtCam) {}
        if (_etCam >= 2) camPos.y -= 2;
        var isMobileCam = !!(document.body && document.body.classList && document.body.classList.contains('sho-mobile'));
        /** Leere Szene / Welcome: festes Archviz-Preset mit hohem target.y würde die Drehscheibe aus dem Bild drücken. */
        var turntableIntro = null;
        if (!b || !b.center) {
            try {
                if (typeof window.SHO_wieseFitAroundHouse === 'function') {
                    var wFit = window.SHO_wieseFitAroundHouse();
                    if (wFit && isFinite(wFit.cx) && isFinite(wFit.cz) && isFinite(wFit.r)) {
                        /* Pitch > 0: Kamera oberhalb des Ziels = Platte von schräg oben (Ellipse), nicht waagerecht als Kante. */
                        turntableIntro = {
                            yaw: isMobileCam ? 38 : 42,
                            pitch: isMobileCam ? 20 : 26,
                            dist: Math.max(17, Math.min(30, wFit.r * 1.02)),
                            fov: isMobileCam ? 46 : 44,
                            target: { x: wFit.cx, y: 0.68, z: wFit.cz },
                            kind: 'turntable'
                        };
                    }
                }
            } catch (eWF) {}
        }
        var immediatePreset = null;
        if (b && b.center && !isMobileCam) {
            immediatePreset = (_etCam >= 2)
                ? { yaw:23.20, pitch:-0.20, dist:23.50, fov:45.25, target:{ x:2.50, y:4.75, z:2.25 }, kind: 'house' }
                : { yaw:18.96, pitch:-3.80, dist:19.36, fov:44.00, target:{ x:2.40, y:5.05, z:3.02 }, kind: 'house' };
        } else if (turntableIntro) {
            immediatePreset = turntableIntro;
        }
        if (window.SHO_updateHousePadPosition) {
            try { window.SHO_updateHousePadPosition(target); } catch (ePad) {}
        }
        var offset = camPos.clone().sub(target);
        var dist = Math.max((self.orbit.minDist || self._zoomCfg.minDist), Math.min(self.orbit.maxDist || self._zoomCfg.maxDist, offset.length()));
        var yaw = Math.atan2(offset.x, offset.z) * 180 / Math.PI;
        var pitch = Math.asin(offset.y / Math.max(1e-6, offset.length())) * 180 / Math.PI;
        var showcaseFov = (typeof self.getEffectiveCameraFov === 'function') ? self.getEffectiveCameraFov() : camCfg.fov;
        if (isMobileCam && b && b.center) {
            showcaseFov = Math.min((self._cameraMode === 'architect') ? 58 : 56, showcaseFov + 3.5);
        }
        if (immediatePreset) {
            yaw = immediatePreset.yaw;
            pitch = immediatePreset.pitch;
            self.orbit.minDist = Math.min(self.orbit.minDist || immediatePreset.dist, immediatePreset.dist);
            if (self._zoomSafe) self._zoomSafe.minDist = Math.min(self._zoomSafe.minDist || immediatePreset.dist, immediatePreset.dist);
            dist = Math.max(0.1, Math.min(self.orbit.maxDist || self._zoomCfg.maxDist, immediatePreset.dist));
            target = new pc.Vec3(immediatePreset.target.x, immediatePreset.target.y, immediatePreset.target.z);
            showcaseFov = immediatePreset.fov;
            self._cameraFovOverride = showcaseFov;
            if (typeof self._syncOrbitFovRange === 'function') self._syncOrbitFovRange();
            if (window.SHO_updateHousePadPosition) {
                try { window.SHO_updateHousePadPosition(target); } catch (ePadPreset) {}
            }
        }
        try {
            if (self.entity && self.entity.camera) {
                self.entity.camera.fov = showcaseFov;
            }
        } catch (eF) {}
        if (immediatePreset) {
            self.orbit.yaw = yaw;
            self.orbit.pitch = pitch;
            self.orbit.dist = dist;
            self.orbit.target.copy(target);
            self._camNow = {
                yaw: yaw,
                pitch: pitch,
                dist: dist,
                target: target.clone()
            };
            try {
                var yy = yaw * Math.PI / 180;
                var pp = pitch * Math.PI / 180;
                self.entity.setPosition(
                    target.x + dist * Math.cos(pp) * Math.sin(yy),
                    target.y + dist * Math.sin(pp),
                    target.z + dist * Math.cos(pp) * Math.cos(yy)
                );
                self.entity.lookAt(target);
                if (self.entity.camera) self.entity.camera.fov = showcaseFov;
            } catch (ePresetCam) {}
            self._showcaseAnim = null;
            console.log('[SH_CAMERA] Showcase-Preset', immediatePreset.kind || 'custom', {
                floors: _etCam, yaw: yaw, pitch: pitch, dist: dist, fov: showcaseFov,
                target: { x: target.x, y: target.y, z: target.z }
            });
            return;
        }
        self._showcaseAnim = {
            t0: Date.now(),
            dur: 1500,
            fromYaw: self.orbit.yaw,
            fromPitch: self.orbit.pitch,
            fromDist: self.orbit.dist,
            fromTarget: self.orbit.target.clone(),
            toYaw: yaw,
            toPitch: pitch,
            toDist: dist,
            toTarget: target.clone(),
            loggedDone: false
        };
        if (!self._archvizCamLogged) {
            self._archvizCamLogged = true;
            console.log('[SNAPHOUSE] Archviz Camera gesetzt');
        }
        if (!self._heroShotLogPrinted) {
            self._heroShotLogPrinted = true;
            console.log('[SH_CAMERA] Hero Shot: +5% Abstand, +1 m Augenhöhe');
            console.log('[SH_CAMERA] target =', target.x.toFixed(2), target.y.toFixed(2), target.z.toFixed(2));
            console.log('[SH_CAMERA] position =', camPos.x.toFixed(2), camPos.y.toFixed(2), camPos.z.toFixed(2));
            console.log('[SH_CAMERA] fov =', showcaseFov);
        }
        console.log('[SH_CAMERA] Showcase Kamera nach Rebuild gestartet');
    };
    if (window.SH_on) {
        window.SH_on('rebuild:start', function () {
            var camCfg = self.getCameraProfile();
            var b = self._computeHouseBounds();
            var hMul2 = (b && b.size && typeof self.getCameraHeightDistanceMul === 'function') ? self.getCameraHeightDistanceMul(b) : 1;
            var farDist = (camCfg.minViewDist || 9) * 1.05 * hMul2;
            if (b && b.size) {
                var size = Math.max(b.size.x, b.size.z);
                farDist = Math.max(farDist, size * (camCfg.distMul || 1.68) * 1.05 * hMul2);
                self.orbit.target.set(b.center.x, b.center.y + b.size.y * camCfg.targetFactor, b.center.z);
                if (document.body && document.body.classList && document.body.classList.contains('sho-mobile')) {
                    self.orbit.target.y = Math.max(self.orbit.target.y - Math.max(0.35, b.size.y * 0.16), b.center.y + 0.55);
                    farDist *= 1.72;
                    try {
                        var _ar2 = (window.innerHeight > 0) ? (window.innerWidth / window.innerHeight) : 1;
                        if (_ar2 < 0.58) farDist *= 1.24;
                    } catch (eAr2) {}
                }
            }
            self.orbit.dist = Math.max(self.orbit.dist || 0, Math.min(self.orbit.maxDist || self._zoomCfg.maxDist, farDist));
            if (typeof self._syncOrbitFovRange === 'function') self._syncOrbitFovRange();
        });
    }
    // Realistischer Zoom: Kamera-Dolly entlang Blickrichtung (kein Model-Scaling).
    var _dollyZoom = function(delta) {
        var o = self.orbit;
        var y = o.yaw * Math.PI / 180;
        var p = o.pitch * Math.PI / 180;
        var camPos = new pc.Vec3(
            o.target.x + o.dist * Math.cos(p) * Math.sin(y),
            o.target.y + o.dist * Math.sin(p),
            o.target.z + o.dist * Math.cos(p) * Math.cos(y)
        );
        var forward = o.target.clone().sub(camPos);
        if (forward.lengthSq() < 1e-8) return;
        forward.normalize();
        camPos.add(forward.scale(delta));
        var minD = (self._zoomSafe && self._zoomSafe.minDist) || o.minDist || self._zoomCfg.minDist;
        var maxD = (self._zoomSafe && self._zoomSafe.maxDist) || o.maxDist || self._zoomCfg.maxDist;
        o.dist = pc.math.clamp(camPos.distance(o.target), minD, maxD);
    };
    var _isPointerOverUI = function (px, py) {
        try {
            if (typeof document === 'undefined' || !document.elementFromPoint) return false;
            var el = document.elementFromPoint(px, py);
            if (!el) return false;
            // Any configurator UI / form controls should consume wheel, not camera.
            return !!(el.closest('#sho-panel') ||
                el.closest('#sho-topbar') ||
                el.closest('#sho-dock') ||
                el.closest('#sho-ctx') ||
                el.closest('#shvc') ||
                el.closest('#sh-kalk-overlay') ||
                el.closest('input,select,textarea,button,[contenteditable="true"]'));
        } catch (eUi) {
            return false;
        }
    };
    var _isTouchOverUI = function (touches) {
        try {
            if (typeof document === 'undefined' || !document.elementFromPoint || !touches || !touches.length) return false;
            for (var i = 0; i < touches.length; i++) {
                var t = touches[i];
                var el = document.elementFromPoint(t.clientX, t.clientY);
                if (!el) continue;
                if (el.closest('#sho-panel') ||
                    el.closest('#sho-topbar') ||
                    el.closest('#sho-dock') ||
                    el.closest('#sho-ctx') ||
                    el.closest('#shvc') ||
                    el.closest('#sh-kalk-overlay') ||
                    el.closest('input,select,textarea,button,[contenteditable="true"]')) {
                    return true;
                }
            }
            return false;
        } catch (eTouchUi) {
            return false;
        }
    };
    self._clampOrbitTargetY = function (ty) {
        var b = null;
        try { b = self._computeHouseBounds(); } catch (eB) {}
        if (b && b.min && b.max && b.size) {
            var pad = Math.max(0.6, b.size.y * 0.2);
            return pc.math.clamp(ty, b.min.y - pad, b.max.y + pad);
        }
        return pc.math.clamp(ty, -1.5, 42);
    };
    if (!self._cameraLogPrinted) {
        self._cameraLogPrinted = true;
        console.log('[SH_CAMERA] Startkamera gesetzt');
    }
    self.app.mouse.on(pc.EVENT_MOUSEDOWN,function(e){
        if(e.button===2 || (e.button===0 && !self._measMode)){
            self._drag=true;
            self._dragButton=e.button;
            self._lm={x:e.x,y:e.y};
        }
        if(e.button===0 && self._measMode){ self._handleMeasClick(e); }
    });
    self.app.mouse.on(pc.EVENT_MOUSEUP,  function(){self._drag=false;self._dragButton=-1;});
    self.app.mouse.on(pc.EVENT_MOUSEMOVE,function(e){
        if(!self._drag||!self._lm)return;
        var dx = e.x - self._lm.x;
        var dy = e.y - self._lm.y;
        if (self._dragButton === 0) {
            self.orbit.yaw += dx * 0.45;
            var elevSens = 0.014 * Math.max(0.35, self.orbit.dist / 22);
            self.orbit.target.y = self._clampOrbitTargetY(self.orbit.target.y - dy * elevSens);
        } else {
            self.orbit.yaw += dx * 0.45;
            self.orbit.pitch = pc.math.clamp(self.orbit.pitch - dy * 0.30, -35, 88);
        }
        self._lm={x:e.x,y:e.y};
    });
    self.app.mouse.on(pc.EVENT_MOUSEWHEEL,function(e){
        if (_isPointerOverUI(e.x, e.y)) return;
        _dollyZoom(e.wheel * self._zoomCfg.speed);
    });

    // ── Touch-Steuerung (Tablet / Smartphone) ────────────────────────────────
    // 1 Finger  → horizontal drehen + langsam zur Draufsicht neigen
    // 2 Finger  → Pinch = Zoom  |  Pan = Ziel verschieben
    self._touch = { active:false, prev:[], pinchDist:0 };

    var _getTouches = function(e) {
        return Array.prototype.slice.call(e.touches);
    };
    var _touchDist = function(t) {
        var dx = t[0].clientX - t[1].clientX;
        var dy = t[0].clientY - t[1].clientY;
        return Math.sqrt(dx*dx + dy*dy);
    };
    var _touchMid = function(t) {
        return { x:(t[0].clientX+t[1].clientX)*0.5, y:(t[0].clientY+t[1].clientY)*0.5 };
    };
    var canvas = self.app.graphicsDevice.canvas;

    canvas.addEventListener('touchstart', function(e) {
        var ts = _getTouches(e);
        if (_isTouchOverUI(ts)) {
            self._touch.active = false;
            return;
        }
        self._touch.prev = ts.map(function(t){ return {x:t.clientX,y:t.clientY}; });
        if (ts.length === 2) {
            self._touch.pinchDist = _touchDist(ts);
            self._touch.panMid    = _touchMid(ts);
        }
        self._touch.active = true;
        // Verhindert Scroll der Seite beim Kamera-Drag
        if (ts.length > 1) e.preventDefault();
    }, { passive: false });

    var _shStampBlocksOneFingerOrbit = function () {
        try {
            return !!(window.SHO3 && SHO3.uiState && SHO3.uiState.stampCat);
        } catch (eSt) {
            return false;
        }
    };
    canvas.addEventListener('touchmove', function(e) {
        if (!self._touch.active) return;
        var ts = _getTouches(e);
        if (_isTouchOverUI(ts)) return;
        var prev = self._touch.prev;

        if (ts.length === 1 && prev.length >= 1 && _shStampBlocksOneFingerOrbit()) {
            self._touch.prev = ts.map(function(t){ return {x:t.clientX,y:t.clientY}; });
            return;
        }
        if (ts.length === 1 && prev.length >= 1) {
            // 1 Finger: Seitlich wie Smartphone-Gesten erwartet drehen.
            // Vertikal nur langsam neigen, damit die Draufsicht erreichbar bleibt,
            // ohne dass das Haus bei kleinen Fingerbewegungen unkontrolliert kippt.
            var dx = ts[0].clientX - prev[0].x;
            var dy = ts[0].clientY - prev[0].y;
            self.orbit.yaw -= dx * 0.38;
            if (Math.abs(dy) > 1.5) {
                self.orbit.pitch = pc.math.clamp(self.orbit.pitch - dy * 0.11, -12, 84);
            }
        } else if (ts.length === 2 && prev.length < 2) {
            self._touch.pinchDist = _touchDist(ts);
            self._touch.panMid = _touchMid(ts);
        } else if (ts.length === 2 && prev.length >= 2) {
            // Pinch → Zoom
            var newDist = _touchDist(ts);
            var dPinch  = self._touch.pinchDist - newDist;
            var _pinchGain = (document.body && document.body.classList && document.body.classList.contains('sho-mobile'))
                ? 0.145
                : 0.08;
            _dollyZoom(-dPinch * _pinchGain * self._zoomCfg.speed);
            self._touch.pinchDist = newDist;

            // 2-Finger Pan → Orbit-Target verschieben
            var newMid  = _touchMid(ts);
            var oldMid  = self._touch.panMid || newMid;
            var panX    = (newMid.x - oldMid.x) * 0.008 * (self.orbit.dist / 10);
            var panY    = (newMid.y - oldMid.y) * 0.008 * (self.orbit.dist / 10);
            // Kamera-rechts und Kamera-oben Vektor für Pan berechnen
            var yawRad  = self.orbit.yaw  * Math.PI / 180;
            self.orbit.target.x -= Math.cos(yawRad) * panX;
            self.orbit.target.z -= Math.sin(yawRad) * panX;
            self.orbit.target.y -= panY;
            self._touch.panMid = newMid;
        }

        self._touch.prev = ts.map(function(t){ return {x:t.clientX,y:t.clientY}; });
        e.preventDefault();
    }, { passive: false });

    canvas.addEventListener('touchend', function(e) {
        var ts = _getTouches(e);
        self._touch.prev    = ts.map(function(t){ return {x:t.clientX,y:t.clientY}; });
        self._touch.active  = ts.length > 0;
        if (ts.length === 1) {
            self._touch.pinchDist = 0;
            self._touch.panMid = null;
        }
    }, { passive: false });

    self._buildUI();
    // Kein Auto-Build beim Start: Haus wird nur per explizitem User-Trigger gebaut.
};

// ── Messtool ──────────────────────────────────────────────────────────────
WHKonf.prototype._handleMeasClick = function(evt) {};

WHKonf.prototype._showG42Table = function(seq) {
    var self = this;
    var tbl = document.getElementById('kf-meas-tbl');
    if(!tbl) return;
    var html = '<tr style="color:#f59e0b"><th>Stein</th><th>pz (mm)</th><th></th></tr>';
    for(var i=0; i<seq.length; i++){
        var name = seq[i].name.replace(/SKYLARK\d+_WALL_G42_/,'').replace('.glb','');
        var pzMM = Math.round(seq[i].pz * 1000);
        html += '<tr>'+
            '<td style="color:#86efac;padding:2px 4px;">G42_'+name+'</td>'+
            '<td><input id="kf-g42-'+i+'" type="number" value="'+pzMM+'" step="1" '+
            'style="width:70px;background:#1a1a2e;color:#fff;border:1px solid #f59e0b;border-radius:3px;padding:2px;font-family:monospace;font-size:10px;" /></td>'+
            '<td style="color:#aaa;font-size:9px;padding-left:4px;">mm</td>'+
            '</tr>';
    }
    html += '<tr><td colspan="3" style="padding-top:6px;">'+
        '<button id="kf-g42-apply" style="width:100%;padding:4px;background:#f59e0b;color:#000;border:none;border-radius:4px;font-family:monospace;font-size:11px;font-weight:bold;cursor:pointer;">↺ Neu bauen</button>'+
        '</td></tr>';
    tbl.innerHTML = html;
    document.getElementById('kf-g42-apply').onclick = function(){
        var curSeq = self._sys==='200'?(G42_SEQ_200[self._span]||[]):(G42_SEQ_250[self._span]||[]);
        for(var j=0; j<curSeq.length; j++){
            var inp = document.getElementById('kf-g42-'+j);
            if(inp){ curSeq[j].pz = parseInt(inp.value) / 1000; }
        }
        if(!self._building) self._rebuild();
    };
};

// ── Konturlinie ───────────────────────────────────────────────────────────
WHKonf.prototype._addOutline = function(aabb, color) {
    var self = this;
    if(!self._showOutlines) return;
    var cx=aabb.center.x, cy=aabb.center.y, cz=aabb.center.z;
    var hx=aabb.halfExtents.x, hy=aabb.halfExtents.y, hz=aabb.halfExtents.z;
    var thickness = 0.008;
    var mat=new pc.StandardMaterial();
    mat.diffuse=color||new pc.Color(0.1,0.1,0.1);
    mat.emissive=color||new pc.Color(0.1,0.1,0.1);
    mat.emissiveIntensity=0.5; mat.update();
    var edges=[
        {p:new pc.Vec3(cx,cy+hy,cz-hz), s:new pc.Vec3(hx*2,thickness,thickness)},
        {p:new pc.Vec3(cx,cy+hy,cz+hz), s:new pc.Vec3(hx*2,thickness,thickness)},
        {p:new pc.Vec3(cx-hx,cy+hy,cz), s:new pc.Vec3(thickness,thickness,hz*2)},
        {p:new pc.Vec3(cx+hx,cy+hy,cz), s:new pc.Vec3(thickness,thickness,hz*2)},
        {p:new pc.Vec3(cx,cy-hy,cz-hz), s:new pc.Vec3(hx*2,thickness,thickness)},
        {p:new pc.Vec3(cx,cy-hy,cz+hz), s:new pc.Vec3(hx*2,thickness,thickness)},
        {p:new pc.Vec3(cx-hx,cy-hy,cz), s:new pc.Vec3(thickness,thickness,hz*2)},
        {p:new pc.Vec3(cx+hx,cy-hy,cz), s:new pc.Vec3(thickness,thickness,hz*2)},
        {p:new pc.Vec3(cx-hx,cy,cz-hz), s:new pc.Vec3(thickness,hy*2,thickness)},
        {p:new pc.Vec3(cx+hx,cy,cz-hz), s:new pc.Vec3(thickness,hy*2,thickness)},
        {p:new pc.Vec3(cx-hx,cy,cz+hz), s:new pc.Vec3(thickness,hy*2,thickness)},
        {p:new pc.Vec3(cx+hx,cy,cz+hz), s:new pc.Vec3(thickness,hy*2,thickness)},
    ];
    edges.forEach(function(ed){
        var e=new pc.Entity('Outline');
        e.addComponent('render',{type:'box'});
        e.setPosition(ed.p); e.setLocalScale(ed.s.x,ed.s.y,ed.s.z);
        e.render.meshInstances[0].material=mat;
        self.app.root.addChild(e);
        self._outlines.push(e); self._entities.push(e);
    });
};

// ── Asset-Cache + measure ─────────────────────────────────────────────────
WHKonf.prototype._meas = function(name,rx,ry,cb) {
    var self=this;
    function _fallbackName(n){
        if(!n) return null;
        // Fallback: einige Projekte haben nur FLOOR_<SPAN>.glb statt FLOOR_<SPAN>_1.glb
        if(/_FLOOR_[A-Z0-9]+_1\.glb$/i.test(n)) return n.replace(/_1\.glb$/i,'.glb');
        return null;
    }
    var key=name+'|'+rx+'|'+ry;
    if(self._cache[key]){cb(self._cache[key].a,self._cache[key].b);return;}
    var src=self.app.assets.find(name,'model')||self.app.assets.find(name);
    if(!src||!src.file||!src.file.url){
        var fb=_fallbackName(name);
        if(fb){
            var srcFb=self.app.assets.find(fb,'model')||self.app.assets.find(fb);
            if(srcFb&&srcFb.file&&srcFb.file.url){
                console.warn('FEHLT:'+name+' -> Fallback:'+fb);
                name=fb;
                key=name+'|'+rx+'|'+ry;
                if(self._cache[key]){cb(self._cache[key].a,self._cache[key].b);return;}
                src=srcFb;
            } else {
                console.warn('FEHLT:'+name);
                cb(null,null);return;
            }
        } else {
            console.warn('FEHLT:'+name);
            cb(null,null);return;
        }
    }
    self.app.assets.loadFromUrl(src.file.url,'container',function(err,asset){
        if(err||!asset){cb(null,null);return;}
        var p=asset.resource.instantiateRenderEntity();
        p.setPosition(0,-10000,0); p.setEulerAngles(rx,ry,0);
        self.app.root.addChild(p);
        setTimeout(function(){
            var r={minX:9e9,minY:9e9,minZ:9e9,maxX:-9e9,maxY:-9e9,maxZ:-9e9};
            var pp=p.getPosition();
            p.findComponents('render').forEach(function(rc){rc.meshInstances.forEach(function(mi){
                var ab=mi.aabb;
                r.minX=Math.min(r.minX,ab.center.x-ab.halfExtents.x-pp.x);r.maxX=Math.max(r.maxX,ab.center.x+ab.halfExtents.x-pp.x);
                r.minY=Math.min(r.minY,ab.center.y-ab.halfExtents.y-pp.y);r.maxY=Math.max(r.maxY,ab.center.y+ab.halfExtents.y-pp.y);
                r.minZ=Math.min(r.minZ,ab.center.z-ab.halfExtents.z-pp.z);r.maxZ=Math.max(r.maxZ,ab.center.z+ab.halfExtents.z-pp.z);
            });});
            p.destroy(); self._cache[key]={a:asset,b:r}; cb(asset,r);
        },0);
    });
};

WHKonf.prototype._settleSpawned = function(e) {
    if(!e) return;
    e.enabled = false;
    var app = this.app;
    function show(){ if(e && !e._destroyed) e.enabled = true; }
    if(app && app.once) app.once('postrender', show);
    else setTimeout(show, 0);
};

WHKonf.prototype._applyColor = function(e,key) {
    // SHM.mat direkt nutzen (keine Runtime-Materialerzeugung)
    var mat=window.SHM&&window.SHM.mat;
    if(!mat){
        console.warn('[SHM] _applyColor übersprungen: kein aktives Holzmaterial für', e && e.name, key);
        return;
    }
    if(window.SHM_applyEntity){
        window.SHM_applyEntity(e, mat);
    } else {
    e.findComponents('render').forEach(function(r){r.meshInstances.forEach(function(mi){mi.material=mat;});});
    }
    if(window.SHM_onEntity) window.SHM_onEntity(e,key);
};

/**
 * Nur Darstellung: Faktor auf localScale X/Z (Y = Höhe unverändert).
 * setPosition / Bau-Raster / 600-mm-Logik werden NICHT angepasst — Stückliste & Kosten
 * nutzen weiterhin die gleichen Platzierungsparameter wie ohne Fuge.
 */
WHKonf.prototype._visualJointGapMul = function() {
    var mc = (window.SH_CONFIG && typeof SH_CONFIG.get === 'function')
        ? SH_CONFIG.get('SCENE.moduleContour', null)
        : null;
    if (!mc || mc.visualJointGapScale == null) return 1;
    var g = Number(mc.visualJointGapScale);
    if (isNaN(g) || g < 0.98 || g > 1) return 1;
    return g;
};

WHKonf.prototype._applyVisualModuleGap = function(e) {
    if (!e || !e.name) return;
    var n = e.name;
    if (n === 'Outline' || n === 'RoofGroupL' || n === 'RoofGroupR') return;
    var g = this._visualJointGapMul();
    if (g >= 0.999999) return;
    try {
        var sx = e.getLocalScale().x;
        var sy = e.getLocalScale().y;
        var sz = e.getLocalScale().z;
        // Kein setPosition — nur Mesh etwas schmaler in der Aufsicht, optische Fuge.
        e.setLocalScale(sx * g, sy, sz * g);
    } catch (err) {}
};

/** Ersetzt setLocalScale(1,1,-1) bei Pult/OG — behält Spiegelung, wendet Fugenskala an. */
WHKonf.prototype._flipScaleZWithJoint = function(e) {
    if (!e) return;
    var j = this._visualJointGapMul();
    try { e.setLocalScale(j, 1, -j); } catch (e0) {}
};

// ── _preWarm — lädt alle GLBs der aktuellen Konfig parallel vor Rebuild ──────
// Nutzt _meas(), damit Messung, Rotation und Cache identisch zur Bau-Logik bleiben.
WHKonf.prototype._preWarm = function(cb) {
    var self = this;
    cb = (typeof cb === 'function') ? cb : function(){};

    var plat = self._sys === '200'
        ? (typeof PLATFORMS_200 !== 'undefined' ? PLATFORMS_200[self._span] : null)
        : (typeof PLATFORMS_250 !== 'undefined' ? PLATFORMS_250[self._span] : null);
    var wallDat = (typeof WALL_DATA !== 'undefined' && WALL_DATA[self._sys])
        ? (WALL_DATA[self._sys][self._wallHArr[0] || self._wallH || 'XL'] || WALL_DATA[self._sys]['XL'])
        : null;
    if (!plat || !wallDat || !self._cache) { cb(); return; }

    var needed = [];
    function add(n, rx, ry) { if (n) needed.push({ n:n, rx:rx, ry:ry }); }

    add(plat.floor, -90, 0);
    add(plat.end, -90, 0);
    add(plat.end, -90, 180);
    add(plat.end1, -90, 0);
    add(plat.end1, -90, 180);

    if (plat.corner) {
        add(plat.corner, 90, 90);
        add(plat.corner, 90, 0);
        add(plat.corner, 90, 270);
        add(plat.corner, 90, 180);
    }

    var etagen = Math.max(1, parseInt(self._etagen, 10) || 1);
    var wallHArr = self._wallHArr || [self._wallH || 'XL'];
    for (var fi = 0; fi < etagen; fi++) {
        var wH = wallHArr[fi] || self._wallH || 'XL';
        var wd = (typeof WALL_DATA !== 'undefined' && WALL_DATA[self._sys])
            ? WALL_DATA[self._sys][wH]
            : null;
        if (wd && wd.wall) {
            add(wd.wall, 90, 90);
            add(wd.wall, 90, 270);
            add(wd.wall, 90, 0);
            add(wd.wall, 90, 180);
        }
        if (wd && wd.corner) {
            add(wd.corner, 90, 90);
            add(wd.corner, 90, 0);
            add(wd.corner, 90, 270);
            add(wd.corner, 90, 180);
        }
    }

    if (etagen > 1 || self._etagen === 'flat') add(plat.floor1, -90, 0);
    if (self._roofType === 'flat10') {
        add(plat.roofFlat, -90, 0);
    } else {
        add(plat.roof, 270, 270);
        add(plat.roof, -90, 0);
        add(plat.roof1, -90, 0);
    }

    add(plat.verge, 90, 0);
    add(plat.verge, -90, 0);
    add(plat.verge1, 90, 0);
    add(plat.verge1, -90, 0);

    var g42Seq = self._sys === '200'
        ? (typeof G42_SEQ_200 !== 'undefined' ? G42_SEQ_200[self._span] : null)
        : (typeof G42_SEQ_250 !== 'undefined' ? G42_SEQ_250[self._span] : null);
    if (g42Seq && self._roofType === 'saddle') {
        for (var gi = 0; gi < g42Seq.length; gi++) add(g42Seq[gi].name, g42Seq[gi].rx, g42Seq[gi].ry);
    }

    var seen = {}, unique = [];
    for (var ui = 0; ui < needed.length; ui++) {
        var item = needed[ui];
        var uKey = item.n + '|' + item.rx + '|' + item.ry;
        if (!seen[uKey]) { seen[uKey] = true; unique.push(item); }
    }
    var toLoad = unique.filter(function(item) {
        return !self._cache[item.n + '|' + item.rx + '|' + item.ry];
    });
    if (!toLoad.length) {
        console.log('[SHK._preWarm] Alle ' + unique.length + ' Assets bereits im Cache.');
        cb();
        return;
    }

    console.log('[SHK._preWarm] Starte paralleles Vorladen: ' + toLoad.length + ' GLBs...');
    var t0 = Date.now(), done = 0, total = toLoad.length, finished = false;
    var safetyTimer = setTimeout(function() {
        if (finished) return;
        finished = true;
        console.warn('[SHK._preWarm] Timeout nach 6s — ' + done + '/' + total + ' gecacht. Rebuild startet trotzdem.');
        cb();
    }, 6000);

    toLoad.forEach(function(item) {
        self._meas(item.n, item.rx, item.ry, function() {
            done++;
            if (!finished && done >= total) {
                finished = true;
                clearTimeout(safetyTimer);
                console.log('[SHK._preWarm] Fertig: ' + total + ' GLBs in ' + (Date.now() - t0) + 'ms gecacht.');
                cb();
            }
        });
    });
};

WHKonf.prototype._spawnAt = function(asset,rx,ry,px,py,pz,colorKey) {
    var self=this;
    if (window.SHM_lazyEnsureMat) window.SHM_lazyEnsureMat();
    var e=asset.resource.instantiateRenderEntity();
    // Stückliste: Asset-Name merken (ohne .glb) für zuverlässige Kostenberechnung
    e._shkName = (asset.name||'').replace(/\.glb$/i,'');
    e._shkKind = self._classifyExplodeKind(e, colorKey);
    e.setPosition(px,py,pz); e.setEulerAngles(rx,ry,0);
    try { e._shkExplodeBase = e.getLocalPosition().clone(); } catch (eBase) {}
    self.app.root.addChild(e);
    // SHM.mat immer zuerst, Fallback auf WALL_COLORS/COLORS
    var mat=window.SHM&&window.SHM.mat;
    if(mat){
        if(window.SHM_applyEntity) window.SHM_applyEntity(e, mat);
        else e.findComponents('render').forEach(function(r){r.meshInstances.forEach(function(mi){mi.material=mat;});});
    } else {
        if(colorKey==='wall'){ _wallColorIdx++; } // Index trotzdem erhöhen
        self._applyColor(e,colorKey);
    }
    self._entities.push(e);
    if (self._explodedView) self._explodedView.itemsDirty = true;
    self._applyVisualModuleGap(e);
    self._settleSpawned(e);
    if(window.SHM_onSpawn) window.SHM_onSpawn(e,colorKey,rx,ry,px,py,pz);
    return e;
};

WHKonf.prototype._classifyExplodeKind = function(e, fallback) {
    var n = String((e && (e._shkName || e.name)) || '').toUpperCase();
    var f = String(fallback || '').toLowerCase();
    if (n.indexOf('ROOFGROUP') >= 0 || n.indexOf('_ROOF_') >= 0 || n.indexOf('ROOF') >= 0 || f === 'roof') return 'roof';
    if (n.indexOf('OPENING') >= 0 && n.indexOf('ROOF') >= 0) return 'roofOpening';
    if (n.indexOf('OPENING') >= 0 || f === 'opening') return 'opening';
    if (n.indexOf('_FLOOR_') >= 0 || f === 'floor') return 'floor';
    if (n.indexOf('_END_') >= 0 || f === 'end') return 'end';
    if (n.indexOf('_CORNER_') >= 0 || f === 'corner') return 'corner';
    if (n.indexOf('_WALL_') >= 0 || f === 'wall') return 'wall';
    return '';
};

WHKonf.prototype._collectExplodedItems = function() {
    var out = [];
    var list = this._entities || [];
    var self = this;
    function addEnt(e, forcedKind) {
        if (!e || e._destroyed || !e.parent || !e.getLocalPosition || !e.setLocalPosition) return;
        if (e.name === 'Outline') return;
        var kind = forcedKind || e._shkKind || self._classifyExplodeKind(e, '');
        if (!kind) return;
        try {
            if (!e._shkExplodeBase || !e._shkExplodeBase.clone) e._shkExplodeBase = e.getLocalPosition().clone();
        } catch (eBase) {}
        out.push({ ent: e, kind: kind, base: e._shkExplodeBase });
    }
    for (var i = 0; i < list.length; i++) {
        var e = list[i];
        if (!e) continue;
        if (e.name === 'RoofGroupL' || e.name === 'RoofGroupR') {
            var kids = e.children || [];
            for (var k = 0; k < kids.length; k++) addEnt(kids[k], 'roof');
            continue;
        }
        addEnt(e, null);
    }
    return out;
};

WHKonf.prototype._explodedOffsetFor = function(item, center) {
    var e = item.ent;
    var kind = item.kind;
    var base = item.base || (e && e.getLocalPosition ? e.getLocalPosition() : new pc.Vec3());
    var dx = base.x - center.x;
    var dz = base.z - center.z;
    var len = Math.sqrt(dx * dx + dz * dz);
    var nx = len > 0.001 ? dx / len : 0;
    var nz = len > 0.001 ? dz / len : 1;
    var name = String((e && (e.name || e._shkName)) || '').toUpperCase();
    var lift = 1.0;

    if (kind === 'roof' || kind === 'roofOpening') {
        var side = name.indexOf('ROOFGROUPL') >= 0 ? -1 : (name.indexOf('ROOFGROUPR') >= 0 ? 1 : (dz >= 0 ? 1 : -1));
        var roofPush = (kind === 'roofOpening') ? 0.72 : 1.10;
        var roofSidePush = (kind === 'roofOpening') ? 1.02 : 1.28;
        return new pc.Vec3(nx * roofPush, lift + 1.18, side * roofSidePush);
    }
    if (kind === 'floor') {
        return new pc.Vec3(nx * 0.62, lift + 0.10, nz * 0.62);
    }
    if (kind === 'wall' || kind === 'end' || kind === 'corner' || kind === 'opening') {
        var push = (kind === 'end') ? 1.16 : (kind === 'corner' ? 1.05 : 0.82);
        if (kind === 'opening') push = 0.82;
        var up = (kind === 'corner') ? 0.22 : 0.16;
        return new pc.Vec3(nx * push, lift + up, nz * push);
    }
    return new pc.Vec3(0, lift, 0);
};

WHKonf.prototype._focusExplodedViewCamera = function() {
    if (!this.orbit || !this._computeHouseBounds) return;
    var b = null;
    try { b = this._computeHouseBounds(); } catch (eB) {}
    if (!b || !b.center || !b.size) return;
    var size = Math.max(b.size.x, b.size.y, b.size.z);
    this.orbit.target.set(b.center.x, b.center.y + b.size.y * 0.58, b.center.z);
    this.orbit.yaw = 34;
    this.orbit.pitch = 12;
    this.orbit.dist = Math.max(this.orbit.dist || 0, size * 2.85, 13);
    if (this.orbit.maxDist != null) this.orbit.dist = Math.min(this.orbit.dist, this.orbit.maxDist);
};

WHKonf.prototype.setExplodedView = function(active) {
    this._explodedView = this._explodedView || { active: false, target: 0, current: 0 };
    var st = this._explodedView;
    st.active = !!active;
    st.target = active ? 1 : 0;
    st.settledZero = false;
    st.itemsDirty = true;
    st.items = null;
    st.center = null;
    if (active) this._focusExplodedViewCamera();
    if (window.SH_updateExplodedButton) window.SH_updateExplodedButton(!!active);
    if (window.SHO_toast) window.SHO_toast(active ? 'Aufbauansicht sichtbar' : 'Aufbauansicht aus');
};

WHKonf.prototype.toggleExplodedView = function() {
    var cur = !!(this._explodedView && this._explodedView.active);
    this.setExplodedView(!cur);
};

WHKonf.prototype._updateExplodedView = function() {
    var st = this._explodedView;
    if (!st) return;
    var target = st.target || 0;
    var current = st.current || 0;
    if (target <= 0 && current <= 0.0001 && st.settledZero) return;
    if (Math.abs(target - current) < 0.001) {
        current = target;
    } else {
        current += (target - current) * 0.115;
    }
    st.current = current;

    if (!st.items || st.itemsDirty) {
        st.items = this._collectExplodedItems();
        var b = null;
        try { b = this._computeHouseBounds ? this._computeHouseBounds() : null; } catch (eB) {}
        st.center = (b && b.center) ? b.center.clone() : new pc.Vec3(0, 0, 0);
        st.itemsDirty = false;
    }
    var center = st.center || new pc.Vec3(0, 0, 0);
    var items = st.items || [];
    var ease = current * current * (3 - 2 * current);
    for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || !it.ent || !it.base) continue;
        if (current <= 0.0001 && target <= 0) {
            try { it.ent.setLocalPosition(it.base.x, it.base.y, it.base.z); } catch (eReset) {}
            continue;
        }
        var off = this._explodedOffsetFor(it, center);
        try {
            it.ent.setLocalPosition(
                it.base.x + off.x * ease,
                it.base.y + off.y * ease,
                it.base.z + off.z * ease
            );
        } catch (eMove) {}
    }
    if (current <= 0.0001 && target <= 0) {
        st.settledZero = true;
        st.items = null;
        st.center = null;
    }
};

// ── _rebuild ──────────────────────────────────────────────────────────────
WHKonf.prototype._rebuild = function() {
    var self=this;
    if(self._building){return;}
    self._building=true;
    // Phase-1: Event feuern
    if(window.SH_emit) window.SH_emit('rebuild:start');
    self._preWarm(function() {
        self._rebuildInner();
    });
};

WHKonf.prototype._rebuildInner = function() {
    var self=this;
    self._entities.forEach(function(e){if(e&&e.destroy)e.destroy();});
    self._entities=[]; self._outlines=[];
    if (self._explodedView) {
        self._explodedView.items = null;
        self._explodedView.center = null;
        self._explodedView.itemsDirty = true;
        self._explodedView.settledZero = false;
    }
    _wallColorIdx=0;
    if(self._measLine){self._measLine.destroy(); self._measLine=null;}
    self._measPt1=null;

    if(self._sys==='200'){ FLOOR_Y=0.282; END_W=0.268; }
    else                 { FLOOR_Y=0.380; END_W=0.3182; }

    var plat    = self._sys==='200' ? PLATFORMS_200[self._span] : PLATFORMS_250[self._span];
    var wallDat = WALL_DATA[self._sys][self._wallHArr[0]||'XL'] || WALL_DATA[self._sys]['XL'];
    var xOff=0, nFloor=self._nFloor;
    var includeBaseFloor = (self._withBaseFloor !== false);
    if (!plat || !plat.floor || !plat.end) {
        console.warn('[WHKonf] Ungültige Plattform-Kombination, fallback auf gültigen Standard', {
            sys: self._sys, span: self._span, roofType: self._roofType
        });
        if (self._sys === '200') {
            self._span = (PLATFORMS_200[self._span] ? self._span : 'XS');
            if (self._roofType === 'flat10') self._roofType = 'flat1';
            plat = PLATFORMS_200[self._span];
        } else {
            self._span = (PLATFORMS_250[self._span] ? self._span : 'M');
            plat = PLATFORMS_250[self._span];
        }
        if (!plat || !plat.floor || !plat.end) {
            self._building = false;
            return;
        }
    }
    function syncBuildRefs(wcm, wm, wbm, finalTop, totalW, wDx, nWallsX, zFront, zBack) {
        self._wcm_ref = wcm || self._wcm_ref;
        self._wm_ref = wm || self._wm_ref;
        self._wbm_ref = wbm || self._wbm_ref;
        self._wallTop_ref = finalTop;
        self._xOff_ref = xOff;
        self._totalW_ref = totalW;
        self._wDx_ref = wDx;
        self._nWallsX_ref = nWallsX;
        self._zFront_ref = zFront;
        self._zBack_ref = zBack;
        self._END_W_ref = END_W;
    }

    self._meas(plat.floor,-90,0,function(fa,fm){
        if(!fa){self._building=false;return;}
        var fW=fm.maxX-fm.minX, fD=fm.maxZ-fm.minZ, totalW=fW*nFloor;
        if(includeBaseFloor){
            for(var i=0;i<nFloor;i++)
                self._spawnAt(fa,-90,0, xOff-fm.minX+i*fW, -fm.minY, -fm.minZ, 'floor');
        }

        self._meas(plat.end,-90,0,function(ea,em){
            if(includeBaseFloor && ea) self._spawnAt(ea,-90,0, xOff-em.maxX, -em.minY, -em.minZ, 'end');
            self._meas(plat.end,-90,180,function(ea2,em2){
                if(includeBaseFloor && ea2) self._spawnAt(ea2,-90,180, xOff+totalW-em2.minX, -em2.minY, -em2.minZ, 'end');

                var cDefs=[
                    {ry:90,  ox:function(m){return xOff-m.maxX;},        oz:function(m){return -m.maxZ+END_W;}},
                    {ry:0,   ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return -m.maxZ+END_W;}},
                    {ry:270, ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return fD-m.minZ-END_W;}},
                    {ry:180, ox:function(m){return xOff-m.maxX;},        oz:function(m){return fD-m.minZ-END_W;}},
                ];
                var ci=0;
                function nextC(){
                    if(ci>=cDefs.length){spawnWalls();return;}
                    var cd=cDefs[ci++];
                    var cornerName=(wallDat&&wallDat.corner)||'SKYLARK250_CORNER_S.glb';
                    if(self._roofType==='flat10'&&self._sys==='250'&&self._etagen===1){
                        var isSmC=self._span==='S'||self._span==='XS'||self._span==='XXS';
                        var wHPC=self._wallHPult||0;
                        var cTrauf=isSmC?(wHPC===1?'SKYLARK250_CORNER_S.glb':'SKYLARK250_CORNER_M.glb'):'SKYLARK250_CORNER_S.glb';
                        var cFirst=(isSmC&&wHPC===1)?'SKYLARK250_CORNER_L.glb':'SKYLARK250_CORNER_XL.glb';
                        var isFront=(cd.ry===90||cd.ry===0);
                        var isTrauf=self._gefalle==='vorne'?isFront:!isFront;
                        cornerName=isTrauf?cTrauf:cFirst;
                    }
                    self._meas(cornerName,90,cd.ry,function(ca,cm){
                        if(ca) self._spawnAt(ca,90,cd.ry, cd.ox(cm), FLOOR_Y-cm.minY, cd.oz(cm), 'corner');
                        nextC();
                    });
                }
                nextC();

                function spawnWalls(){
                    if(self._roofType==='flat10'&&self._sys==='250'){ spawnPultWalls(); return; }
                    self._meas(wallDat.wall,90,90,function(wa,wm){
                        if(!wa){self._building=false;return;}
                        var wD=wm.maxZ-wm.minZ, wPY=FLOOR_Y-wm.minY;
                        var nWalls=Math.round((fD-2*END_W)/wD);
                        for(var i=0;i<nWalls;i++)
                            self._spawnAt(wa,90,90, xOff-wm.maxX, wPY, END_W-wm.minZ+i*wD, 'wall');

                        self._meas(wallDat.wall,90,270,function(wb,wbm){
                            if(wb&&wbm){
                                var wD2=wbm.maxZ-wbm.minZ, wPY2=FLOOR_Y-wbm.minY;
                                for(var i=0;i<nWalls;i++)
                                    self._spawnAt(wb,90,270, xOff+totalW-wbm.minX, wPY2, END_W-wbm.minZ+i*wD2, 'wall');
                            }
                            self._meas(wallDat.wall,90,0,function(wc,wcm){
                                if(wc&&wcm){
                                    var wDx=wcm.maxX-wcm.minX, wPYc=FLOOR_Y-wcm.minY;
                                    var nWallsX=Math.round(totalW/wDx);
                                    var zFront=-wcm.maxZ+END_W, zBack=fD-wcm.minZ-END_W;
                                    // Rebuild-Referenzen immer sofort aktualisieren (nicht nur im Satteldach-Zweig).
                                    // Darauf basieren Grid-Reindex, Slot-Mapping und Openings-Regeln.
                                    syncBuildRefs(wcm, wm, wbm, (FLOOR_Y-wm.minY)+wm.maxY, totalW, wDx, nWallsX, zFront, zBack);
                                    for(var i=0;i<nWallsX;i++){
                                        self._spawnAt(wc,90,0,   xOff-wcm.minX+i*wDx,        wPYc, zFront,      'wall');
                                        self._spawnAt(wc,90,180, xOff+totalW-wcm.minX-i*wDx, wPYc, zBack+END_W, 'wall');
                                    }
                                }

                                var wallTop=(FLOOR_Y-wm.minY)+wm.maxY;
                                var wPX=xOff-wm.maxX;
                                var wPX2=xOff+totalW-wm.minX+END_W;

                                function spawnUpperFloors(cb){
                                    var isFlat = self._etagen==='flat';
                                    var numOG = isFlat
                                        ? (self._sys==='250' ? 3 : 2)
                                        : self._etagen - 1;
                                    if(numOG<=0){cb(wallTop);return;}
                                    var ogIdx=0, ogBase=wallTop;
                                    function nextOG(){
                                        if(ogIdx>=numOG){cb(ogBase);return;}
                                        ogIdx++;
                                        var floorDat=WALL_DATA[self._sys][(self._wallHArr||[])[ogIdx]||(self._wallHArr||[])[0]||'XL']||wallDat;
                                        var isFlatFloor = isFlat && (ogIdx===numOG);
                                        var curBase=ogBase-0.018;
                                        self._meas(plat.floor1,-90,0,function(f1a,f1m){
                                            if(f1a){
                                                var f1W=f1m.maxX-f1m.minX;
                                                for(var i=0;i<nFloor;i++)
                                                    self._spawnAt(f1a,-90,0, xOff-f1m.minX+i*f1W, curBase-f1m.minY, -f1m.minZ, 'floor');
                                            }
                                            self._meas(plat.end1,-90,0,function(e1a,e1m){
                                                if(e1a) self._spawnAt(e1a,-90,0, xOff-e1m.maxX, curBase-e1m.minY, -e1m.minZ, 'end');
                                                self._meas(plat.end1,-90,180,function(e1b,e1bm){
                                                    if(e1b) self._spawnAt(e1b,-90,180, xOff+totalW-e1bm.minX, curBase-e1bm.minY, -e1bm.minZ, 'end');
                                                    if(isFlatFloor){
                                                        ogBase = curBase; nextOG(); return;
                                                    }
                                                    var cDefs2=[
                                                        {ry:90,  ox:function(m){return xOff-m.maxX;},        oz:function(m){return -m.maxZ+END_W;}},
                                                        {ry:0,   ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return -m.maxZ+END_W;}},
                                                        {ry:270, ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return fD-m.minZ-END_W;}},
                                                        {ry:180, ox:function(m){return xOff-m.maxX;},        oz:function(m){return fD-m.minZ-END_W;}},
                                                    ];
                                                    var ci2=0;
                                                    function nextC2(){
                                                        if(ci2>=cDefs2.length){spawnOGWalls();return;}
                                                        var cd=cDefs2[ci2++];
                                                        self._meas(floorDat.corner,90,cd.ry,function(ca,cm){
                                                            if(ca) self._spawnAt(ca,90,cd.ry, cd.ox(cm), curBase+FLOOR_Y-cm.minY, cd.oz(cm), 'corner');
                                                            nextC2();
                                                        });
                                                    }
                                                    nextC2();
                                                    function spawnOGWalls(){
                                                        self._meas(floorDat.wall,90,90,function(owa,owm){
                                                            if(owa&&owm){
                                                                var owD=owm.maxZ-owm.minZ, owPY=curBase+FLOOR_Y-owm.minY;
                                                                var onWalls=Math.round((fD-2*END_W)/owD);
                                                                for(var i=0;i<onWalls;i++)
                                                                    self._spawnAt(owa,90,90, xOff-owm.maxX, owPY, END_W-owm.minZ+i*owD, 'wall');
                                                                self._meas(floorDat.wall,90,270,function(owb,owbm){
                                                                    if(owb&&owbm){
                                                                        var owD2=owbm.maxZ-owbm.minZ, owPY2=curBase+FLOOR_Y-owbm.minY;
                                                                        for(var i=0;i<onWalls;i++)
                                                                            self._spawnAt(owb,90,270, xOff+totalW-owbm.minX, owPY2, END_W-owbm.minZ+i*owD2, 'wall');
                                                                    }
                                                                    self._meas(floorDat.wall,90,0,function(owc,owcm){
                                                                        if(owc&&owcm){
                                                                            var owDx=owcm.maxX-owcm.minX, owPYc=curBase+FLOOR_Y-owcm.minY;
                                                                            var onWallsX=Math.round(totalW/owDx);
                                                                            var ozFront=-owcm.maxZ+END_W, ozBack=fD-owcm.minZ-END_W;
                                                                            for(var i=0;i<onWallsX;i++){
                                                                                self._spawnAt(owc,90,0,   xOff-owcm.minX+i*owDx,        owPYc, ozFront,      'wall');
                                                                                self._spawnAt(owc,90,180, xOff+totalW-owcm.minX-i*owDx, owPYc, ozBack+END_W, 'wall');
                                                                            }
                                                                        }
                                                                        ogBase=curBase+FLOOR_Y+(owm.maxY-owm.minY);
                                                                        nextOG();
                                                                    });
                                                                });
                                                            } else {
                                                                ogBase=curBase+FLOOR_Y+wm.maxY-wm.minY;
                                                                nextOG();
                                                            }
                                                        });
                                                    }
                                                });
                                            });
                                        });
                                    }
                                    nextOG();
                                }

                                var seq=self._sys==='200'?(G42_SEQ_200[self._span]||[]):(G42_SEQ_250[self._span]||[]);
                                var g42Positions = [];

                                spawnUpperFloors(function(finalTop){

                                function nextG42(){
                                    if(self._roofType==='flat'||self._roofType==='flat1'){ spawnRoof(); return; }
                                    var gi=0;
                                    function _next(){
                                        if(gi>=seq.length){spawnG42b();return;}
                                        var d=seq[gi++];
                                        self._meas(d.name,d.rx,d.ry,function(ga){
                                            if(ga){
                                                var e=ga.resource.instantiateRenderEntity();
                                                e._shkName = (ga.name||d.name||'').replace(/\.glb$/i,'');
                                                e.setPosition(wPX, finalTop-0.016, d.pz);
                                                e.setEulerAngles(d.rx,d.ry,d.rz);
                                                self.app.root.addChild(e);
                                                self._applyColor(e,d.ck);
                                                self._entities.push(e);
                                                self._applyVisualModuleGap(e);
                                                self._settleSpawned(e);
                                                g42Positions.push(d.pz);
                                            }
                                            _next();
                                        });
                                    }
                                    _next();
                                }
                                function spawnG42b(){
                                    if(self._roofType==='flat'||self._roofType==='flat1'){ spawnRoof(); return; }
                                    var gi2=0;
                                    function _next2(){
                                        if(gi2>=seq.length){spawnRoof();return;}
                                        var d2=seq[gi2++];
                                        self._meas(d2.name,d2.rx,d2.ry,function(gb){
                                            if(gb){
                                                var e2=gb.resource.instantiateRenderEntity();
                                                e2._shkName = (gb.name||d2.name||'').replace(/\.glb$/i,'');
                                                e2.setPosition(wPX2, finalTop-0.016, fD-d2.pz);
                                                e2.setEulerAngles(d2.rx===0?0:d2.rx, d2.ry+180, d2.rx===0?d2.rz+180:d2.rz);
                                                self.app.root.addChild(e2);
                                                self._applyColor(e2,d2.ck);
                                                self._entities.push(e2);
                                                self._applyVisualModuleGap(e2);
                                                self._settleSpawned(e2);
                                            }
                                            _next2();
                                        });
                                    }
                                    _next2();
                                }
                                function spawnRoof(){
                                    if(self._roofType==='flat'){
                                        var flatBase = finalTop - 0.018;
                                        self._meas(plat.floor1,-90,0,function(f1a,f1m){
                                            if(f1a){
                                                var f1W=f1m.maxX-f1m.minX;
                                                for(var i=0;i<nFloor;i++)
                                                    self._spawnAt(f1a,-90,0, xOff-f1m.minX+i*f1W, flatBase-f1m.minY, -f1m.minZ, 'floor');
                                            }
                                            self._meas(plat.end1,-90,0,function(e1a,e1m){
                                                if(e1a) self._spawnAt(e1a,-90,0, xOff-e1m.maxX, flatBase-e1m.minY, -e1m.minZ, 'end');
                                                self._meas(plat.end1,-90,180,function(e1b,e1bm){
                                                    if(e1b) self._spawnAt(e1b,-90,180, xOff+totalW-e1bm.minX, flatBase-e1bm.minY, -e1bm.minZ, 'end');
                                                    done();
                                                });
                                            });
                                        });
                                        return;
                                    }

                                    if(self._roofType==='flat1'){
                                        var ryBase = self._gefalle==='hinten' ? 180 : 0;
                                        var vY = finalTop - 0.018;
                                        self._meas(plat.verge1, -90, ryBase, function(vla, vlm){
                                            if(vla&&vlm){
                                                var eVLx = (ryBase === 0) ? xOff - vlm.maxX : xOff + totalW - vlm.minX;
                                                    var eVL = self._spawnAt(vla, -90, ryBase,
                                                    eVLx, vY - vlm.minY, -vlm.minZ, 'end');
                                                // Debug-Farbe entfernt — SHM.mat via _spawnAt gesetzt
                                            }
                                            var ryR = (ryBase + 180) % 360;
                                            self._meas(plat.verge, 90, ryR, function(vra, vrm){
                                                if(vra&&vrm){
                                                    var eVRx = (ryBase === 0) ? xOff + totalW - vrm.maxX : xOff - vrm.maxX + END_W;
                                                    var eVRz = (ryBase === 0) ? -vrm.minZ : fD - vrm.maxZ;
                                                    var eVR = self._spawnAt(vra, 90, ryR,
                                                        eVRx,
                                                        vY - vrm.minY - 0.320,
                                                        eVRz, 'end');
                                                    eVR.setEulerAngles(90, ryR, 180);
                                                    // Debug-Farbe entfernt — SHM.mat via _spawnAt gesetzt
                                                    // ── Verge rechts Debug-Referenzen speichern ──
                                                    self._eVR       = eVR;
                                                    self._vrmRef    = vrm;
                                                    self._vYRef     = vY;
                                                    self._xOffRef2  = xOff;
                                                    self._totalWRef2= totalW;
                                                    self._fDRef2    = fD;
                                                    self._ryRRef    = ryR;
                                                }
                                                self._meas(plat.roof1, -90, ryBase, function(rfa, rfm){
                                                    if(rfa&&rfm){
                                                        var rfDx = rfm.maxX - rfm.minX;
                                                        var nRoof1 = Math.round(totalW / rfDx);
                                                        for(var ri=0; ri<nRoof1; ri++){
                                                            self._spawnAt(rfa, -90, ryBase,
                                                                xOff - rfm.minX + ri*rfDx,
                                                                vY - rfm.minY, -rfm.minZ, 'floor');
                                                        }
                                                    }
                                                    done();
                                                });
                                            });
                                        });
                                        return;
                                    }

                                    // Satteldach
                                    var roofName = plat.roof;
                                    self._meas(roofName,270,270,function(ra){
                                        if(!ra){done();return;}
                                        var o0=self._off[0], o1=self._off[1];
                                        var pL=new pc.Entity('RoofGroupL'); pL._shkKind='roof'; pL.setPosition(0,0,0); pL.setEulerAngles(0,0,0); pL._shkExplodeBase=pL.getLocalPosition().clone();
                                        self.app.root.addChild(pL); self._entities.push(pL); self._pL=pL;
                                        syncBuildRefs(wcm, wm, wbm, finalTop, totalW, wDx, nWallsX, zFront, zBack);
                                        var pR=new pc.Entity('RoofGroupR'); pR._shkKind='roof'; pR.setPosition(0,0,0); pR.setEulerAngles(0,0,0); pR._shkExplodeBase=pR.getLocalPosition().clone();
                                        self.app.root.addChild(pR); self._entities.push(pR); self._pR=pR;
                                        if (window.SHM_lazyEnsureMat) window.SHM_lazyEnsureMat();
                                        var _rMat=(window.SHM&&window.SHM.mat);
                                        if(!_rMat){
                                            console.warn('[SHM] Dach konnte nicht sofort materialisiert werden (kein aktives Holzmaterial).');
                                        }
                                        var _roofShkName = (ra.name||roofName||'').replace(/\.glb$/i,'');
                                        for(var ri=0;ri<nWallsX;ri++){
                                            var eL=ra.resource.instantiateRenderEntity();
                                            eL._shkName = _roofShkName; // Stückliste
                                            eL.setPosition(xOff-wcm.minX+ri*wDx+o0.dpx, finalTop+o0.dpy, zFront+o0.dpz);
                                            eL.setEulerAngles(270,270+o0.dry,0); pL.addChild(eL);
                                            if (_rMat && window.SHM_applyEntity) window.SHM_applyEntity(eL, _rMat);
                                            else if (_rMat) eL.findComponents('render').forEach(function(r){r.meshInstances.forEach(function(mi){mi.material=_rMat;});});
                                            self._applyVisualModuleGap(eL);
                                            self._settleSpawned(eL);
                                            var eR=ra.resource.instantiateRenderEntity();
                                            eR._shkName = _roofShkName; // Stückliste
                                            eR.setPosition(xOff+totalW-wcm.minX-ri*wDx+o1.dpx, finalTop+o1.dpy, zBack+END_W+o1.dpz);
                                            eR.setEulerAngles(270,90+o1.dry,0); pR.addChild(eR);
                                            if (_rMat && window.SHM_applyEntity) window.SHM_applyEntity(eR, _rMat);
                                            else if (_rMat) eR.findComponents('render').forEach(function(r){r.meshInstances.forEach(function(mi){mi.material=_rMat;});});
                                            self._applyVisualModuleGap(eR);
                                            self._settleSpawned(eR);
                                        }
                                        done();
                                    });
                                }
                                function done(){
                                    var _fbTargetA = new pc.Vec3(totalW/2,finalTop*0.58,fD/2);
                                    self._startShowcaseCamera(_fbTargetA);
                                    self._recolorRoofs(); self._updateRoofUI();
                                    var info=document.getElementById('kf-info');
                                    if(info) info.textContent='Skylark '+self._sys+' | Span '+self._span+' | '+self._etagen+' Etage(n) | Dach: '+(self._roofType==='flat'?'Flachdach':'Satteldach 42°')+' | '+nFloor+'×600='+(nFloor*600)+'mm';
                                    // Phase-1-Brücke: nach Rebuild State zurücksynchronisieren
                                    if(window.SH_syncFromKonf) { window.SH_syncFromKonf(self); window.SH_clearDirty && window.SH_clearDirty(); }
                                    self._building=false;
                                    if(window.SH_emit) window.SH_emit('rebuild:done');
                                }
                                nextG42();
                                }); // end spawnUpperFloors
                            });
                        });
                    });
                }

                function spawnPultWalls(){
                    var isSmP=self._span==='S'||self._span==='XS'||self._span==='XXS';
                    var wHP=self._wallHPult||0;
                    var tName=isSmP?(wHP===1?'SKYLARK250_WALL_S.glb':'SKYLARK250_WALL_M.glb'):'SKYLARK250_WALL_S.glb';
                    var fName=(isSmP&&wHP===1)?'SKYLARK250_WALL_L.glb':'SKYLARK250_WALL_XL.glb';
                    var flpFst=isSmP&&wHP===1;
                    var gefV=self._gefalle==='vorne';
                    var wFrontN=gefV?tName:fName, wBackN=gefV?fName:tName;
                    var flpFront=gefV?true:flpFst, flpBack=gefV?flpFst:true;
                    var cTrauf=isSmP?(wHP===1?'SKYLARK250_CORNER_S.glb':'SKYLARK250_CORNER_M.glb'):'SKYLARK250_CORNER_S.glb';
                    var cFirst=(isSmP&&wHP===1)?'SKYLARK250_CORNER_L.glb':'SKYLARK250_CORNER_XL.glb';

                    var egIsTop=(self._etagen===1);
                    var egSideName=egIsTop?tName:wallDat.wall;

                    self._meas(egSideName,90,90,function(wa,wm){
                        if(!wa){self._building=false;return;}
                        var wD=wm.maxZ-wm.minZ;
                        var wPY=egIsTop?FLOOR_Y+wm.maxY:FLOOR_Y-wm.minY;
                        var nW=Math.round((fD-2*END_W)/wD);
                        for(var i=0;i<nW;i++){
                            var eL=self._spawnAt(wa,90,90,xOff-wm.maxX,wPY,END_W-wm.minZ+i*wD,'wall');
                            if(eL&&egIsTop)self._flipScaleZWithJoint(eL);
                        }
                        self._meas(egSideName,90,270,function(wb,wbm){
                            if(wb&&wbm){
                                var wD2=wbm.maxZ-wbm.minZ;
                                var wPY2=egIsTop?FLOOR_Y+wbm.maxY:FLOOR_Y-wbm.minY;
                                for(var i=0;i<nW;i++){
                                    var eR=self._spawnAt(wb,90,270,xOff+totalW-wbm.minX,wPY2,END_W-wbm.minZ+i*wD2,'wall');
                                    if(eR&&egIsTop)self._flipScaleZWithJoint(eR);
                                }
                            }
                            var wallTopT=(FLOOR_Y-wm.minY)+wm.maxY;
                            var wPX_L=xOff-wm.maxX;
                            var wPX_R=xOff+totalW-(wbm?wbm.minX:wm.minX);
                            var egFrontN=egIsTop?wFrontN:wallDat.wall;
                            var egBackN =egIsTop?wBackN :wallDat.wall;
                            self._meas(egFrontN,90,0,function(wf,wfm){
                                if(wf&&wfm){
                                    var wfDx=wfm.maxX-wfm.minX, nWx=Math.round(totalW/wfDx);
                                    var pyF=(egIsTop&&flpFront)?FLOOR_Y+wfm.maxY:FLOOR_Y-wfm.minY;
                                    var zF=-wfm.maxZ+END_W;
                                    for(var i=0;i<nWx;i++){
                                        var eF=self._spawnAt(wf,90,0,xOff-wfm.minX+i*wfDx,pyF,zF,'wall');
                                        if(eF&&egIsTop&&flpFront)self._flipScaleZWithJoint(eF);
                                    }
                                }
                                self._meas(egBackN,90,180,function(wbk,wbkm){
                                    if(wbk&&wbkm){
                                        var wbkDx=wbkm.maxX-wbkm.minX, nWxB=Math.round(totalW/wbkDx);
                                        var pyB=(egIsTop&&flpBack)?FLOOR_Y+wbkm.maxY:FLOOR_Y-wbkm.minY;
                                        for(var i=0;i<nWxB;i++){
                                            var eBk=self._spawnAt(wbk,90,180,xOff+totalW-wbkm.minX-(i+1)*wbkDx,pyB,fD-wbkm.maxZ,'wall');
                                            if(eBk&&egIsTop&&flpBack)self._flipScaleZWithJoint(eBk);
                                        }
                                    }
                                    // Pultdach nutzt keinen Satteldach-Zweig, daher Referenzen hier explizit setzen.
                                    if (wf && wfm) {
                                        var pultDx = wfDx || (wfm.maxX - wfm.minX);
                                        var pultNX = nWx || Math.round(totalW / pultDx);
                                        var pultZFront = -wfm.maxZ + END_W;
                                        var pultZBack = (wbkm ? (fD - wbkm.maxZ) : (fD - wfm.maxZ));
                                        var pultTop = wallTopT;
                                        syncBuildRefs(wfm, wm, wbm, pultTop, totalW, pultDx, pultNX, pultZFront, pultZBack);
                                    }
                                    // ── Obere Etagen (Pultdach) ──────────────────────
                                    function spawnPultUF(wBase, cb){
                                        var isFlat=self._etagen==='flat';
                                        var numOG=isFlat?3:self._etagen-1;
                                        if(numOG<=0){cb(wBase);return;}
                                        var ogIdx=0, ogBase=wBase;
                                        function nextOG(){
                                            if(ogIdx>=numOG){cb(ogBase);return;}
                                            ogIdx++;
                                            var floorDat=WALL_DATA[self._sys][(self._wallHArr||[])[ogIdx]||(self._wallHArr||[])[0]||'XL']||wallDat;
                                            var isTopOG=(ogIdx===numOG);
                                            var isFlatFloor=isFlat&&(ogIdx===numOG);
                                            var curBase=ogBase-0.018;
                                            self._meas(plat.floor1,-90,0,function(f1a,f1m){
                                                if(f1a){var f1W=f1m.maxX-f1m.minX; for(var i=0;i<nFloor;i++) self._spawnAt(f1a,-90,0,xOff-f1m.minX+i*f1W,curBase-f1m.minY,-f1m.minZ,'floor');}
                                                self._meas(plat.end1,-90,0,function(e1a,e1m){
                                                    if(e1a)self._spawnAt(e1a,-90,0,xOff-e1m.maxX,curBase-e1m.minY,-e1m.minZ,'end');
                                                    self._meas(plat.end1,-90,180,function(e1b,e1bm){
                                                        if(e1b)self._spawnAt(e1b,-90,180,xOff+totalW-e1bm.minX,curBase-e1bm.minY,-e1bm.minZ,'end');
                                                        if(isFlatFloor){ogBase=curBase;nextOG();return;}
                                                        var cD2=[
                                                            {ry:90, ox:function(m){return xOff-m.maxX;},        oz:function(m){return -m.maxZ+END_W;}},
                                                            {ry:0,  ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return -m.maxZ+END_W;}},
                                                            {ry:270,ox:function(m){return xOff+totalW-m.minX;}, oz:function(m){return fD-m.minZ-END_W;}},
                                                            {ry:180,ox:function(m){return xOff-m.maxX;},        oz:function(m){return fD-m.minZ-END_W;}},
                                                        ];
                                                        var ci2=0;
                                                        function nextC2(){
                                                            if(ci2>=cD2.length){spawnOGW();return;}
                                                            var cd=cD2[ci2++];
                                                            var cName=floorDat.corner;
                                                            if(isTopOG){var isFr=(cd.ry===90||cd.ry===0),isTr=gefV?isFr:!isFr; cName=isTr?cTrauf:cFirst;}
                                                            self._meas(cName,90,cd.ry,function(ca,cm){
                                                                if(ca)self._spawnAt(ca,90,cd.ry,cd.ox(cm),curBase+FLOOR_Y-cm.minY,cd.oz(cm),'corner');
                                                                nextC2();
                                                            });
                                                        }
                                                        nextC2();
                                                        function spawnOGW(){
                                                            var ogSideN=isTopOG?tName:floorDat.wall;
                                                            var ogFrontN=isTopOG?wFrontN:floorDat.wall;
                                                            var ogBackN =isTopOG?wBackN :floorDat.wall;
                                                            self._meas(ogSideN,90,90,function(owa,owm){
                                                                if(owa&&owm){
                                                                    var owD=owm.maxZ-owm.minZ;
                                                                    var owPY=isTopOG?curBase+FLOOR_Y+owm.maxY:curBase+FLOOR_Y-owm.minY;
                                                                    var onW=Math.round((fD-2*END_W)/owD);
                                                                    for(var i=0;i<onW;i++){var eL=self._spawnAt(owa,90,90,xOff-owm.maxX,owPY,END_W-owm.minZ+i*owD,'wall'); if(eL&&isTopOG)self._flipScaleZWithJoint(eL);}
                                                                    self._meas(ogSideN,90,270,function(owb,owbm){
                                                                        if(owb&&owbm){var owD2=owbm.maxZ-owbm.minZ,owPY2=isTopOG?curBase+FLOOR_Y+owbm.maxY:curBase+FLOOR_Y-owbm.minY; for(var i=0;i<onW;i++){var eR=self._spawnAt(owb,90,270,xOff+totalW-owbm.minX,owPY2,END_W-owbm.minZ+i*owD2,'wall'); if(eR&&isTopOG)self._flipScaleZWithJoint(eR);}}
                                                                        self._meas(ogFrontN,90,0,function(owf,owfm){
                                                                            if(owf&&owfm){var owfDx=owfm.maxX-owfm.minX,nWx=Math.round(totalW/owfDx),pyF=(isTopOG&&flpFront)?curBase+FLOOR_Y+owfm.maxY:curBase+FLOOR_Y-owfm.minY,zF=-owfm.maxZ+END_W;
                                                                                for(var i=0;i<nWx;i++){var eF=self._spawnAt(owf,90,0,xOff-owfm.minX+i*owfDx,pyF,zF,'wall'); if(eF&&isTopOG&&flpFront)self._flipScaleZWithJoint(eF);}
                                                                            }
                                                                            self._meas(ogBackN,90,180,function(owbk,owbkm){
                                                                                if(owbk&&owbkm){var owbkDx=owbkm.maxX-owbkm.minX,nWxB=Math.round(totalW/owbkDx),pyB=(isTopOG&&flpBack)?curBase+FLOOR_Y+owbkm.maxY:curBase+FLOOR_Y-owbkm.minY;
                                                                                    for(var i=0;i<nWxB;i++){var eBk=self._spawnAt(owbk,90,180,xOff+totalW-owbkm.minX-(i+1)*owbkDx,pyB,fD-owbkm.maxZ,'wall'); if(eBk&&isTopOG&&flpBack)self._flipScaleZWithJoint(eBk);}
                                                                                }
                                                                                ogBase=curBase+FLOOR_Y+(owm.maxY-owm.minY);
                                                                                nextOG();
                                                                            });
                                                                        });
                                                                    });
                                                                } else {ogBase=curBase+FLOOR_Y+(wm.maxY-wm.minY);nextOG();}
                                                            });
                                                        }
                                                    });
                                                });
                                            });
                                        }
                                        nextOG();
                                    }

                                    spawnPultUF(wallTopT, function(finalTop){
                                        // ── S10 Giebelsteine ──────────────────────────
                                        var seqA=S10_SEQ_250[self._span]||[];
                                        var makeB=function(s){return s.map(function(d){return{name:d.name.replace('.glb','-.glb'),pz:d.pz};});};
                                        var seqL=gefV?makeB(seqA):seqA;
                                        var seqR=gefV?seqA:makeB(seqA);
                                        function s10pz(d,sm){return gefV?d.pz-sm.minZ:fD-d.pz-sm.maxZ;}
                                        var idxL=0;
                                        function nextS10L(){
                                            if(idxL>=seqL.length){spawnS10R();return;}
                                            var d=seqL[idxL];
                                            self._meas(d.name,270,270,function(sa,sm){
                                                if(sa&&sm)self._spawnAt(sa,270,270,wPX_L,finalTop-sm.minY-0.018,s10pz(d,sm),'roof');
                                                idxL++;nextS10L();
                                            });
                                        }
                                        function spawnS10R(){
                                            var idxR=0;
                                            function nextS10R(){
                                                if(idxR>=seqR.length){spawnPultRoof();return;}
                                                var d=seqR[idxR];
                                                self._meas(d.name,270,90,function(sa,sm){
                                                    if(sa&&sm)self._spawnAt(sa,270,90,wPX_R,finalTop-sm.minY-0.018,s10pz(d,sm),'roof');
                                                    idxR++;nextS10R();
                                                });
                                            }
                                            nextS10R();
                                        }
                                        // ── Pultdach Dachfläche ───────────────────────
                                        function spawnPultRoof(){
                                            self._meas(plat.roofFlat,-90,0,function(ra,rm){
                                                if(ra&&rm){
                                                    var rDx=rm.maxX-rm.minX, nR=Math.round(totalW/rDx);
                                                    var offZ=self._span==='L'?-6.040:self._span==='M'?-5.440:self._span==='S'?-4.840:self._span==='XS'?-4.240:-3.640;
                                                    if(gefV){
                                                        for(var i=0;i<nR;i++)
                                                            self._spawnAt(ra,-90,180,xOff-rm.minX+i*rDx+0.600,finalTop-rm.minY-0.018,-rm.minZ+offZ,'roof');
                                                    } else {
                                                        for(var i=0;i<nR;i++)
                                                            self._spawnAt(ra,-90,0,xOff-rm.minX+i*rDx,finalTop-rm.minY-0.018,-rm.minZ,'roof');
                                                    }
                                                }
                                                var _fbTargetB = new pc.Vec3(totalW/2,finalTop*0.58,fD/2);
                                                self._startShowcaseCamera(_fbTargetB);
                                                self._recolorRoofs(); self._updateRoofUI();
                                                var info=document.getElementById('kf-info');
                                                if(info)info.textContent='Skylark 250 | Span '+self._span+' | '+self._etagen+' Etage(n) | Pultdach 10° | '+nFloor+'×600='+(nFloor*600)+'mm';
                                                // Phase-1-Brücke: nach Rebuild State zurücksynchronisieren
                                                if(window.SH_syncFromKonf) { window.SH_syncFromKonf(self); window.SH_clearDirty && window.SH_clearDirty(); }
                                                self._building=false;
                                                if(window.SH_emit) window.SH_emit('rebuild:done');
                                            });
                                        }
                                        nextS10L();
                                    }); // end spawnPultUF
                                });
                            });
                        });
                    });
                }

            });
        });
    });
};

// ── Dach Hilfsfunktionen ──────────────────────────────────────────────────
WHKonf.prototype._repositionRoofs = function() {
    var self=this;
    if(!self._pL||!self._pR||!self._wcm_ref)return;
    var o0=self._off[0], o1=self._off[1];
    var wcm=self._wcm_ref, wDx=self._wDx_ref, nWallsX=self._nWallsX_ref;
    var wallTop=self._wallTop_ref, xOff=self._xOff_ref, totalW=self._totalW_ref;
    var zFront=self._zFront_ref, zBack=self._zBack_ref, ew=self._END_W_ref||END_W;
    var iL=0, iR=0;
    self._pL.children.slice().forEach(function(eL){
        eL.setPosition(xOff-wcm.minX+iL*wDx+o0.dpx, wallTop+o0.dpy, zFront+o0.dpz);
        eL.setEulerAngles(270,270+o0.dry,0); iL++;
    });
    self._pR.children.slice().forEach(function(eR){
        eR.setPosition(xOff+totalW-wcm.minX-iR*wDx+o1.dpx, wallTop+o1.dpy, zBack+ew+o1.dpz);
        eR.setEulerAngles(270,90+o1.dry,0); iR++;
    });
};

WHKonf.prototype._recolorRoofs = function() {
    var self=this;
    if (window.SHM_lazyEnsureMat) window.SHM_lazyEnsureMat();
    var mat=(window.SHM&&window.SHM.mat)||null;
    if(!mat){
        console.warn('[SHM] _recolorRoofs übersprungen: kein aktives Holzmaterial');
        return;
    }
    function applyMat(root){
        if(!root)return;
        if(window.SHM_applyEntity){ window.SHM_applyEntity(root, mat); return; }
        root.findComponents('render').forEach(function(r){r.meshInstances.forEach(function(mi){mi.material=mat;}); });
    }
    applyMat(self._pL); applyMat(self._pR);
};

WHKonf.prototype._printRoofOutput = function() {
    var self=this, o0=self._off[0], o1=self._off[1];
    console.log('===== ROOF OUTPUT =====');
    console.log('[Links ] dpx='+Math.round(o0.dpx*1000)+' dpy='+Math.round(o0.dpy*1000)+' dpz='+Math.round(o0.dpz*1000)+' dry='+o0.dry);
    console.log('[Rechts] dpx='+Math.round(o1.dpx*1000)+' dpy='+Math.round(o1.dpy*1000)+' dpz='+Math.round(o1.dpz*1000)+' dry='+o1.dry);
    console.log('=======================');
    var tbl=document.getElementById('kf-roof-tbl');
    if(tbl) tbl.innerHTML='<tr><th>Seite</th><th>dpx</th><th>dpy</th><th>dpz</th><th>dry</th></tr>'+
        '<tr><td style="color:#fb923c">Links</td><td>'+Math.round(o0.dpx*1000)+'</td><td>'+Math.round(o0.dpy*1000)+'</td><td>'+Math.round(o0.dpz*1000)+'</td><td>'+o0.dry+'°</td></tr>'+
        '<tr><td style="color:#00e5e5">Rechts</td><td>'+Math.round(o1.dpx*1000)+'</td><td>'+Math.round(o1.dpy*1000)+'</td><td>'+Math.round(o1.dpz*1000)+'</td><td>'+o1.dry+'°</td></tr>';
};

WHKonf.prototype._updateRoofUI = function() {
    var self=this;
    var sel=document.getElementById('kf-roof-sel'), st=document.getElementById('kf-roof-step');
    if(sel){sel.textContent=self._active===0?'Links':'Rechts'; sel.style.color=self._active===0?'#fb923c':'#00e5e5';}
    if(st) st.textContent=(self._step*1000).toFixed(0)+'mm';
    [0,1].forEach(function(i){
        var p=document.getElementById('kf-roof-p'+i); if(!p)return;
        var o=self._off[i], col=i===self._active?(i===0?'#fde68a':'#00e5e5'):(i===0?'#f97316':'#a855f7');
        p.style.borderColor=col;
        p.innerHTML='<b style="color:'+col+'">'+(i===0?'Links':'Rechts')+(i===self._active?' ◀':'')+'</b> &nbsp;'+
            'dpx=<b>'+Math.round(o.dpx*1000)+'</b> dpy=<b>'+Math.round(o.dpy*1000)+'</b> dpz=<b>'+Math.round(o.dpz*1000)+'</b> mm &nbsp; dry=<b>'+o.dry+'°</b>';
    });
};

// ── UI ────────────────────────────────────────────────────────────────────
WHKonf.prototype._buildUI = function() {
    var self=this;
    if(!window.DEBUG_MODE){
        var infoOnly=document.getElementById('kf-info');
        if(!infoOnly){
            infoOnly=document.createElement('div');
            infoOnly.id='kf-info';
            infoOnly.style.cssText='display:none;position:absolute;left:-9999px;top:-9999px;';
            document.body.appendChild(infoOnly);
        }
        return;
    }
    var ui=document.createElement('div');
    ui.style.cssText='position:fixed;top:10px;right:10px;z-index:9999;background:rgba(0,0,0,0.92);border:1px solid #f59e0b;border-radius:10px;font-family:monospace;font-size:12px;color:#fff;padding:14px 18px;min-width:320px;line-height:2.2;';
    ui.innerHTML=
        '<b style="color:#f59e0b;font-size:14px;">SnapHouse Konfigurator v7</b><br>'+
        '<div style="display:flex;gap:8px;margin-bottom:6px;">'+
        '<button id="kf-sys250" style="flex:1;padding:5px;background:#f59e0b;color:#000;border:none;border-radius:5px;font-family:monospace;font-weight:bold;cursor:pointer;">Skylark 250</button>'+
        '<button id="kf-sys200" style="flex:1;padding:5px;background:#333;color:#aaa;border:1px solid #555;border-radius:5px;font-family:monospace;cursor:pointer;">Skylark 200</button>'+
        '</div>'+
        '<label>Breite (Span):<br><select id="kf-span" style="width:100%;background:#1a1a2e;color:#fff;border:1px solid #f59e0b;border-radius:4px;padding:3px;font-family:monospace;">'+
        '<option value="XXS">XXS — 3000mm</option><option value="XS">XS  — 3600mm</option>'+
        '<option value="S">S   — 4200mm</option><option value="M" selected>M   — 4800mm</option>'+
        '<option value="L">L   — 5400mm</option></select></label><br>'+
        '<label>Wandhöhe pro Etage:<br><div id="kf-wallh-floors" style="display:flex;flex-direction:column;gap:3px;margin-top:2px;"></div></label><br>'+
        '<label>Etagen:<br><select id="kf-etagen" style="width:100%;background:#1a1a2e;color:#fff;border:1px solid #a78bfa;border-radius:4px;padding:3px;font-family:monospace;">'+
        '<option value="1" selected>1 — Erdgeschoss</option>'+
        '<option value="2">2 — EG + 1 OG</option>'+
        '<option value="3">3 — EG + 2 OG</option></select></label><br>'+
        '<label>Dachtyp:<br><select id="kf-rooftype" style="width:100%;background:#1a1a2e;color:#fff;border:1px solid #34d399;border-radius:4px;padding:3px;font-family:monospace;">'+
        '<option value="saddle" selected>Satteldach 42°</option>'+
        '<option value="flat">Plateau</option>'+
        '<option id="kf-flat10-opt" value="flat10">Pultdach 10° (250er)</option>'+
        '<option id="kf-flat1-opt" value="flat1" style="display:none">Flachdach 1° (200er)</option>'+
        '</select></label><br>'+
        '<div id="kf-gefalle-row" style="display:none;margin-bottom:4px;">'+
        '<span style="color:#34d399;font-size:11px;">Gefälle: </span>'+
        '<button id="kf-gefalle-btn" style="padding:3px 12px;background:#1a3a2e;color:#34d399;border:1px solid #34d399;border-radius:4px;font-family:monospace;font-size:11px;cursor:pointer;">vorne ▶</button>'+
        '</div>'+
        '<div id="kf-pult-row" style="display:none;margin-bottom:4px;">'+
        '<span style="color:#c084fc;font-size:11px;">Pult WandH: </span>'+
        '<select id="kf-wallh-pult" style="background:#1a1a2e;color:#c084fc;border:1px solid #c084fc;border-radius:4px;padding:2px;font-family:monospace;font-size:11px;">'+
        '<option value="0">M+XL (hoch)</option><option value="1">S+L (niedrig)</option>'+
        '</select></div>'+
        '<label>Länge (Module × 600mm):<br>'+
        '<input id="kf-nfloor" type="range" min="2" max="20" value="8" style="width:100%;">'+
        '<span id="kf-nfloor-val" style="color:#86efac;">8 × 600 = 4800mm</span></label><br>'+
        '<div style="display:flex;gap:6px;margin-top:2px;">'+
        '<button id="kf-build" style="flex:2;padding:8px;background:#f59e0b;color:#000;border:none;border-radius:6px;font-family:monospace;font-size:13px;font-weight:bold;cursor:pointer;">🏠 Haus bauen</button>'+
        '<button id="kf-outline" style="flex:1;padding:8px;background:#1e3a5f;color:#60a5fa;border:1px solid #60a5fa;border-radius:6px;font-family:monospace;font-size:11px;cursor:pointer;">Kontur AN</button>'+
        '</div><br>'+
        '<div id="kf-info" style="margin-top:6px;font-size:10px;color:#86efac;line-height:1.5;">Bereit</div>';
    document.body.appendChild(ui);

    function setSys(s){
        self._sys=s;
        var b250=document.getElementById('kf-sys250'), b200=document.getElementById('kf-sys200');
        b250.style.background=s==='250'?'#f59e0b':'#333'; b250.style.color=s==='250'?'#000':'#aaa'; b250.style.border=s==='250'?'none':'1px solid #555';
        b200.style.background=s==='200'?'#3b82f6':'#333'; b200.style.color=s==='200'?'#fff':'#aaa'; b200.style.border=s==='200'?'none':'1px solid #555';
        var sel=document.getElementById('kf-span'); sel.innerHTML='';
        var spans=s==='250'?[['XXS','3000'],['XS','3600'],['S','4200'],['M','4800'],['L','5400']]:[['XXXS','2400'],['XXS','3000'],['XS','3600'],['S','4200']];
        spans.forEach(function(sp){
            var o=document.createElement('option'); o.value=sp[0]; o.textContent=sp[0]+'  — '+sp[1]+'mm';
            if((s==='250'&&sp[0]==='M')||(s==='200'&&sp[0]==='S')) o.selected=true;
            sel.appendChild(o);
        });
        self._span=sel.value;
        var esel=document.getElementById('kf-etagen'); esel.innerHTML='';
        var maxE=s==='250'?2:1;
        var labels=['1 — Erdgeschoss','2 — EG + 1 OG','3 — EG + 2 OG'];
        for(var ei=1;ei<=maxE;ei++){
            var eo=document.createElement('option'); eo.value=ei; eo.textContent=labels[ei-1];
            if(ei===1) eo.selected=true; esel.appendChild(eo);
        }
        self._etagen=1;
        updateWallHFloors();
        var flat1opt = document.getElementById('kf-flat1-opt');
        var flat10opt = document.getElementById('kf-flat10-opt');
        if(flat1opt)  flat1opt.style.display  = s==='200' ? '' : 'none';
        if(flat10opt) flat10opt.style.display  = s==='250' ? '' : 'none';
        if(s==='200' && self._roofType==='flat10'){
            self._roofType='saddle';
            document.getElementById('kf-rooftype').value='saddle';
        }
        if(s==='250' && self._roofType==='flat1'){
            self._roofType='saddle';
            document.getElementById('kf-rooftype').value='saddle';
            var gRow=document.getElementById('kf-gefalle-row');
            if(gRow) gRow.style.display='none';
        }
    }
    document.getElementById('kf-sys250').onclick=function(){setSys('250');};
    document.getElementById('kf-sys200').onclick=function(){setSys('200');};
    document.getElementById('kf-nfloor').oninput=function(){var v=parseInt(this.value); document.getElementById('kf-nfloor-val').textContent=v+' × 600 = '+(v*600)+'mm';};
    document.getElementById('kf-span').onchange=function(){
        self._span=this.value;
        updateWallHFloors();
    };
    document.getElementById('kf-wallh-pult').onchange=function(){self._wallHPult=parseInt(this.value);};
    document.getElementById('kf-etagen').onchange=function(){self._etagen=parseInt(this.value); updateWallHFloors();};
    document.getElementById('kf-rooftype').onchange=function(){
        self._roofType=this.value;
        var gRow=document.getElementById('kf-gefalle-row');
        if(gRow) gRow.style.display=(this.value==='flat1'||this.value==='flat10')?'block':'none';
        updateWallHFloors();
    };
    document.getElementById('kf-gefalle-btn').onclick=function(){
        self._gefalle = self._gefalle==='vorne' ? 'hinten' : 'vorne';
        this.textContent = self._gefalle==='vorne' ? 'vorne ▶' : '◀ hinten';
    };
    document.getElementById('kf-build').onclick=function(){
        if(self._building)return;
        self._span=document.getElementById('kf-span').value;
        var etagen=parseInt(document.getElementById('kf-etagen').value);
        self._etagen=etagen;
        var roofT=document.getElementById('kf-rooftype').value;
        self._roofType=roofT;
        for(var fi=0;fi<3;fi++){
            var fs=document.getElementById('kf-wallh-'+fi);
            if(!fs) continue;
            if(roofT==='flat10' && fi===etagen-1){
                self._wallHPult=parseInt(fs.value)||0;
            } else {
                if(fs.value==='0'||fs.value==='1') continue; // Pultdach-Wert, nicht in _wallHArr schreiben
                self._wallHArr[fi]=fs.value;
            }
        }
        self._wallH=self._wallHArr[0]||'XL';
        self._nFloor=parseInt(document.getElementById('kf-nfloor').value);
        document.getElementById('kf-info').textContent='⏳ Baut...';
        // Konfig-Fenster beim Start des Builds direkt schließen.
        var kfPanel = document.getElementById('kf-panel');
        if (kfPanel) kfPanel.style.display = 'none';
        var kfUi = document.getElementById('kf-ui');
        if (kfUi) kfUi.style.display = 'none';
        self._rebuild();
    };
    document.getElementById('kf-outline').onclick=function(){
        self._showOutlines=!self._showOutlines;
        this.textContent='Kontur '+(self._showOutlines?'AN':'AUS');
        this.style.background=self._showOutlines?'#1e3a5f':'#333';
        self._outlines.forEach(function(e){if(e&&e.enabled!==undefined) e.enabled=self._showOutlines;});
    };

    // ── Per-Etage WandH ──────────────────────────────────────────────────────
    var wOpts=[['S','S — 2100mm'],['M','M — 2400mm'],['L','L — 2700mm'],['XL','XL — 3000mm']];
    var wOptsPult=[['0','M+XL — hoch'],['1','S+L — niedrig']];
    var floorLabels=['EG — Erdgeschoss','1. OG','2. OG'];
    function updateWallHFloors(){
        var container=document.getElementById('kf-wallh-floors'); if(!container)return;
        var etagen=parseInt(document.getElementById('kf-etagen').value)||1;
        var roofType=document.getElementById('kf-rooftype').value;
        var curSpan=document.getElementById('kf-span').value;
        var isPult=(roofType==='flat10');
        var isSmallSpan=(curSpan==='S'||curSpan==='XS'||curSpan==='XXS');
        // Pult WandH Zeile ausblenden — integriert in letzte Etage
        var pRow=document.getElementById('kf-pult-row');
        if(pRow) pRow.style.display='none';
        container.innerHTML='';
        for(var fi=0;fi<etagen;fi++){
            (function(idx){
                var isLastFloor=(idx===etagen-1);
                var usePultOpts=(isPult&&isLastFloor);
                var row=document.createElement('div');
                row.style.cssText='display:flex;align-items:center;gap:6px;';
                var lbl=document.createElement('span');
                lbl.style.cssText='color:'+(usePultOpts?'#c084fc':'#93c5fd')+';font-size:11px;min-width:100px;';
                lbl.textContent=floorLabels[idx]+(usePultOpts?' (Dach)':'')+':';

                if(usePultOpts && !isSmallSpan){
                    // Span M/L: Traufe=S, First=XL → S+XL fest, kein Dropdown
                    var info=document.createElement('span');
                    info.style.cssText='flex:1;background:#1a1a2e;color:#c084fc;border:1px solid #c084fc;border-radius:4px;padding:2px 6px;font-family:monospace;font-size:11px;';
                    info.textContent='S+XL — fest (Span M/L)';
                    var hidden=document.createElement('input');
                    hidden.type='hidden'; hidden.id='kf-wallh-'+idx; hidden.value='0';
                    self._wallHPult=0;
                    row.appendChild(lbl); row.appendChild(info); row.appendChild(hidden);
                } else {
                    var sel=document.createElement('select');
                    sel.id='kf-wallh-'+idx;
                    var borderCol=usePultOpts?'#c084fc':'#60a5fa';
                    sel.style.cssText='flex:1;background:#1a1a2e;color:#fff;border:1px solid '+borderCol+';border-radius:4px;padding:2px;font-family:monospace;font-size:11px;';
                    var opts=usePultOpts?wOptsPult:wOpts;
                    opts.forEach(function(op){
                        var o=document.createElement('option');
                        o.value=op[0]; o.textContent=op[1];
                        if(usePultOpts){
                            if(op[0]===String(self._wallHPult||0)) o.selected=true;
                        } else {
                            if(op[0]===(self._wallHArr[idx]||'XL')) o.selected=true;
                        }
                        sel.appendChild(o);
                    });
                    sel.onchange=function(){
                        if(usePultOpts) self._wallHPult=parseInt(this.value);
                        else self._wallHArr[idx]=this.value;
                    };
                    row.appendChild(lbl); row.appendChild(sel);
                }
                container.appendChild(row);
            })(fi);
        }
    }
    updateWallHFloors();

};

WHKonf.prototype.update = function() {
    if (this._showcaseAnim) {
        var a = this._showcaseAnim;
        var t = (Date.now() - a.t0) / Math.max(1, a.dur);
        if (t >= 1) {
            this.orbit.yaw = a.toYaw;
            this.orbit.pitch = a.toPitch;
            this.orbit.dist = a.toDist;
            this.orbit.target.copy(a.toTarget);
            if (!a.loggedDone) {
                a.loggedDone = true;
                console.log('[SH_CAMERA] Showcase Kamera abgeschlossen');
            }
            this._showcaseAnim = null;
        } else {
            var e = (t < 0.5) ? (2 * t * t) : (1 - Math.pow(-2 * t + 2, 2) / 2);
            var dy = a.toYaw - a.fromYaw;
            while (dy > 180) dy -= 360;
            while (dy < -180) dy += 360;
            this.orbit.yaw = a.fromYaw + dy * e;
            this.orbit.pitch = a.fromPitch + (a.toPitch - a.fromPitch) * e;
            this.orbit.dist = a.fromDist + (a.toDist - a.fromDist) * e;
            this.orbit.target.lerp(a.fromTarget, a.toTarget, e);
        }
    }
    if (typeof this._updateExplodedView === 'function') this._updateExplodedView();
    var o = this.orbit;
    var c = this._camNow || {
        yaw: o.yaw, pitch: o.pitch, dist: o.dist, target: o.target.clone()
    };
    var d = (this._zoomCfg && this._zoomCfg.damping) || 0.12;
    var dDist = (this._zoomCfg && this._zoomCfg.dampingDist != null) ? this._zoomCfg.dampingDist : 0.48;
    var yawDelta = o.yaw - c.yaw;
    while (yawDelta > 180) yawDelta -= 360;
    while (yawDelta < -180) yawDelta += 360;
    c.yaw += yawDelta * d;
    c.pitch += (o.pitch - c.pitch) * d;
    c.dist += (o.dist - c.dist) * dDist;
    c.target.lerp(c.target, o.target, d);
    this._camNow = c;

    var y = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180;
    this.entity.setPosition(
        c.target.x + c.dist * Math.cos(p) * Math.sin(y),
        c.target.y + c.dist * Math.sin(p),
        c.target.z + c.dist * Math.cos(p) * Math.cos(y)
    );
    this.entity.lookAt(c.target);
    // FOV konstant (nur Profil/Etagen) — keine Distanz-Kopplung: sonst wirkt die Skybox
    // „fest“, während das Haus beim Zoom wie ein Miniaturmodell skaliert.
    try {
        if (this.entity && this.entity.camera && typeof this.getEffectiveCameraFov === 'function') {
            this.entity.camera.fov = this.getEffectiveCameraFov();
        }
    } catch (eFov) {}

    // Cubemap-Skybox: ohne Mitkopplung wirkt der Hintergrund beim reinen Dolly fast statisch,
    // während das Haus skaliert — subtile Rotation aus Kameravorschub täuscht Parallaxe vor.
    try {
        var scene = this.app && this.app.scene;
        var parallaxOn = true;
        var degPerM = 0.055;
        if (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') {
            parallaxOn = SH_CONFIG.get('SCENE.skyboxParallaxEnabled', true);
            degPerM = SH_CONFIG.get('SCENE.skyboxParallaxDegPerM', 0.055);
        }
        if (parallaxOn && scene && scene.skybox && typeof pc !== 'undefined' && pc.Quat) {
            var bp = Number(window.SH_SKYBOX_PITCH_DEG);
            if (!isFinite(bp)) {
                bp = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxEulerPitchDeg', -8) : -8;
            }
            var by = Number(window.SH_SKYBOX_YAW_DEG);
            if (!isFinite(by)) {
                by = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxEulerYawDeg', 32) : 32;
            }
            var pos = this.entity.getPosition();
            var dx = pos.x - c.target.x;
            var dz = pos.z - c.target.z;
            var addYaw = pc.math.clamp(-dx * degPerM, -6.5, 6.5);
            var addPitch = pc.math.clamp(-dz * degPerM * 0.42, -4, 4);
            var qSky = new pc.Quat();
            qSky.setFromEulerAngles(bp + addPitch, by + addYaw, 0);
            scene.skyboxRotation = qSky;
        }
    } catch (eSkyPar) {}
};
