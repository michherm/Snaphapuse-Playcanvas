// ============================================================================
// guide_done_snippet.js
//
// DIESEN CODE in snaphouse_guide_v3.html beim letzten Schritt einfügen.
// (z.B. im "Konfigurator öffnen →" Button-Handler, ganz am Ende)
//
// Er signalisiert der __loading__.js dass der User die Guide beendet hat.
// ============================================================================

// Ersetze deinen bisherigen "finishTry" / "Konfigurator öffnen" Handler mit:
window.finishTry = function () {
    // 1. Dem PlayCanvas-Lade-Overlay sagen: Guide ist fertig
    //    (funktioniert ob guide als iframe läuft ODER direkt im Hauptfenster)
    var target = (window.parent && window.parent !== window)
        ? window.parent
        : window;

    target.postMessage('sh:guide:done', '*');

    // 2. Falls guide direkt (nicht im iframe) läuft, gibt es kein parent.
    //    Dann den globalen Fallback aufrufen falls vorhanden:
    if (window === target && typeof window.SH_guideDone === 'function') {
        window.SH_guideDone();
    }
};


// ── STANDALONE-FALLBACK ───────────────────────────────────────────────────────
// Falls snaphouse_guide_v3.html direkt (ohne iframe / ohne PlayCanvas) geöffnet
// wird, definiere SH_guideDone als no-op damit kein Fehler entsteht:
if (typeof window.SH_guideDone === 'undefined') {
    window.SH_guideDone = function () {
        // standalone: einfach Overlay verstecken falls vorhanden
        var overlay = document.getElementById('sh-lehrfilm-overlay') ||
                      document.getElementById('sh-lehrfilm');
        if (overlay) overlay.style.display = 'none';
    };
}
