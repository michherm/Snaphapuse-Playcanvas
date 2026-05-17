// ============================================================================
// SnapHouse — STUB für snapHouseKonfiguratorUiPlayCanvasFull
// ============================================================================
// Die volle UI-Logik liegt nur in snaphouse_konfigurator_ui.js (snapHouseOpenings).
// Falls im PlayCanvas-Projekt noch die alte Komponente hängt: diese Datei
// hochladen, damit keine doppelte Initialisierung / kein zweiter SHO_buildMeadow
// läuft. Besser: Komponente an der Camera löschen, nur snapHouseOpenings behalten.
// ============================================================================
var SHOpeningsPlayCanvasFullStub = pc.createScript('snapHouseKonfiguratorUiPlayCanvasFull');
SHOpeningsPlayCanvasFullStub.prototype.initialize = function () {
    var app = this.app;
    if (!app || app.__shPlayCanvasFullStubLogged) return;
    app.__shPlayCanvasFullStubLogged = true;
    console.warn(
        '[SHO] snapHouseKonfiguratorUiPlayCanvasFull: Stub — keine zweite UI-Instanz. ' +
        'Bitte in PlayCanvas an der Camera diese Komponente entfernen; nur snapHouseOpenings nutzen.'
    );
};
