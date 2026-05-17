// ============================================================================
// SnapHouse — GLB PRELOADER v1.0
// PlayCanvas Script Name: "snapHousePreloader"
// Lädt die häufigsten GLBs parallel in den _meas()-Cache bevor der User
// auf "Baue Module" klickt → erster Rebuild wird 3-5x schneller
// ============================================================================
var SHPreloader = pc.createScript('snapHousePreloader');

window.SHP_load = window.SHP_load || {};
SHP_load.done   = false;
SHP_load.count  = 0;
SHP_load.total  = 0;
SHP_load.errors = [];

// Häufigste GLBs pro System — werden beim Start parallel in _meas-Cache geladen
// Abdeckt ~80% aller Rebuild-Fälle (Standard-Konfigurationen)
var _PRELOAD_250 = [
    // Wände — alle Höhen, rx=90 ry=0 (wie konfigurator _spawnAt wall)
    { n:'SKYLARK250_WALL_S.glb',  rx:90, ry:0 },
    { n:'SKYLARK250_WALL_M.glb',  rx:90, ry:0 },
    { n:'SKYLARK250_WALL_L.glb',  rx:90, ry:0 },
    { n:'SKYLARK250_WALL_XL.glb', rx:90, ry:0 },
    // Ecken
    { n:'SKYLARK250_CORNER_M.glb',  rx:90, ry:0 },
    { n:'SKYLARK250_CORNER_L.glb',  rx:90, ry:0 },
    { n:'SKYLARK250_CORNER_XL.glb', rx:90, ry:0 },
    // Böden
    { n:'SKYLARK250_FLOOR_M_0.glb', rx:-90, ry:0 },
    { n:'SKYLARK250_FLOOR_M_1.glb', rx:-90, ry:0 },
    { n:'SKYLARK250_FLOOR_S_0.glb', rx:-90, ry:0 },
    { n:'SKYLARK250_FLOOR_S_1.glb', rx:-90, ry:0 },
    { n:'SKYLARK250_END_M_0.glb',   rx:-90, ry:0 },
    { n:'SKYLARK250_END_M_1.glb',   rx:-90, ry:0 },
    // Satteldach 42° — rx=270 ry=270 (wie konfigurator _meas(roofName,270,270,...))
    { n:'SKYLARK250_ROOF_XXS42.glb', rx:270, ry:270 },
    { n:'SKYLARK250_ROOF_XS42.glb',  rx:270, ry:270 },
    { n:'SKYLARK250_ROOF_S42.glb',   rx:270, ry:270 },
    { n:'SKYLARK250_ROOF_M42.glb',   rx:270, ry:270 },
    { n:'SKYLARK250_ROOF_L42.glb',   rx:270, ry:270 },
    // Pultdach 10°
    { n:'SKYLARK250_ROOF_M10.glb', rx:-90, ry:0 },
    { n:'SKYLARK250_ROOF_S10.glb', rx:-90, ry:0 },
];

var _PRELOAD_200 = [
    { n:'SKYLARK200_WALL_S.glb',   rx:90, ry:0 },
    { n:'SKYLARK200_WALL_M.glb',   rx:90, ry:0 },
    { n:'SKYLARK200_WALL_L.glb',   rx:90, ry:0 },
    { n:'SKYLARK200_WALL_XL.glb',  rx:90, ry:0 },
    { n:'SKYLARK200_CORNER_M.glb', rx:90, ry:0 },
    { n:'SKYLARK200_CORNER_L.glb', rx:90, ry:0 },
    { n:'SKYLARK200_FLOOR_S_0.glb',rx:-90, ry:0 },
    { n:'SKYLARK200_FLOOR_S_1.glb',rx:-90, ry:0 },
    { n:'SKYLARK200_END_S_0.glb',  rx:-90, ry:0 },
    { n:'SKYLARK200_ROOF_42_S.glb',   rx:270, ry:270 },
    { n:'SKYLARK200_ROOF_42_XS.glb',  rx:270, ry:270 },
    { n:'SKYLARK200_ROOF_42_XXS.glb', rx:270, ry:270 },
];

SHPreloader.prototype.initialize = function() {
    // Start-Performance: kein aggressives GLB-Preload beim Boot.
    // Optional aktivierbar per globalem Flag:
    //   window.SHP_ENABLE_EAGER_PRELOAD = true;
    if (window.SHP_ENABLE_EAGER_PRELOAD === true) {
        var self = this;
        setTimeout(function() {
            self._startPreload();
        }, 150);
    }
};

SHPreloader.prototype._startPreload = function() {
    var k = window.SHK;
    if (!k || !k._meas) {
        // SHK noch nicht bereit → später nochmal versuchen
        var self = this;
        setTimeout(function(){ self._startPreload(); }, 500);
        return;
    }

    var list = (k._sys === '200') ? _PRELOAD_200 : _PRELOAD_250;
    SHP_load.total = list.length;
    SHP_load.count = 0;
    SHP_load.done  = false;

    var t0 = Date.now();

    list.forEach(function(item) {
        k._meas(item.n, item.rx, item.ry, function(asset) {
            SHP_load.count++;
            if (!asset) SHP_load.errors.push(item.n);
            if (SHP_load.count >= SHP_load.total) {
                SHP_load.done = true;
                var dt = Date.now() - t0;
                var ok = SHP_load.total - SHP_load.errors.length;
                console.log('[SHP] Preload fertig: ' + ok + '/' + SHP_load.total +
                    ' GLBs gecacht in ' + dt + 'ms' +
                    (SHP_load.errors.length ? ' | Nicht gefunden: '+SHP_load.errors.join(',') : ''));
            }
        });
    });

    console.log('[SHP] Preload gestartet: ' + list.length +
        ' GLBs parallel für Skylark ' + (k._sys||'250'));
};

SHPreloader.prototype.update = function() {
    // Wenn System wechselt (User klickt 200 ↔ 250): Preload für neues System nachladen
    var k = window.SHK;
    if (!k || !SHP_load.done) return;
    var curSys = k._sys || '250';
    if (SHP_load._lastSys && SHP_load._lastSys !== curSys) {
        SHP_load.done = false;
        SHP_load._lastSys = curSys;
        this._startPreload();
    }
    if (!SHP_load._lastSys) SHP_load._lastSys = curSys;
};
