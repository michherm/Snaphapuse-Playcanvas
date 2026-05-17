/* ============================================================
 *  snaphouse_openings_catalog_data.js  –  Reine Öffnungs-Katalogdaten
 * ============================================================
 *
 *  ZWECK:
 *  Trennung von Daten und Logik im Öffnungs-Katalog.
 *  Diese Datei enthält NUR die Definitionen der verfügbaren
 *  Öffnungstypen. Die Logik (get, getGlbName etc.) bleibt in
 *  snaphouse_openings_catalog.js.
 *
 *  ERWEITERUNG:
 *  Neue Öffnungstypen hier hinzufügen. Felder:
 *  - id:                  Eindeutiger Schlüssel (= Key im items-Objekt)
 *  - type:                'window' | 'door' | 'skylight'
 *  - label:               Anzeigename (Sprache: de)
 *  - shortLabel:          Kurzform für UI-Chips
 *  - icon:                Emoji-Icon
 *  - slots:               Breite in 600mm-Slots (1-4)
 *  - mm:                  Breite in Millimeter
 *  - variant:             GLB-Variante (bestimmt Dateiname)
 *  - expertOnly:          true = nur im Expertenmodus sichtbar
 *
 *  STRUKTURELLE FELDER (WikiHouse Skylark 200/250):
 *  - minDistanceToCorner: Mindestabstand zur Wandecke in Slots (Standard: 1)
 *  - allowedFaces:        Erlaubte Wandflächen (null = alle passenden)
 *  - allowedFloors:       Erlaubte Geschosse (null = alle)
 *  - structuralImpactClass: 'low' | 'medium' | 'high'
 *  - lintelIntegrated:    true = WikiHouse-Modul hat integrierten Sturz
 *  - requiresEngineering: true = Tragwerksplaner zwingend erforderlich
 *  - maxConsecutive:      Max. gleiche Module nebeneinander (null = unbegrenzt)
 *
 *  EINBINDUNG: Muss VOR snaphouse_openings_catalog.js geladen werden.
 * ============================================================ */

(function () {
    'use strict';

    window.SHO3 = window.SHO3 || {};
    window.SHO3._catalogData = window.SHO3._catalogData || {};

    // ── Konstanten ───────────────────────────────────────────
    window.SHO3._catalogData.SLOT_MM = 600;
    window.SHO3._catalogData.ALLOWED_SLOT_SIZES = [1, 2, 3, 4];

    // ── Fenster ──────────────────────────────────────────────
    window.SHO3._catalogData.items = {

        // ── FENSTER ──────────────────────────────────────────
        'win-1': {
            id: 'win-1',
            type: 'window',
            // Anzeige-Titel/Maße für Skylark: Panel nutzt SH_CAT (WINDOW-S1 … WINDOW-XL1 …).
            label: 'Fenster — WikiHouse Variante 1',
            shortLabel: 'Var. 1',
            icon: '🪟',
            slots: 1,
            mm: 600,
            variant: 1,
            expertOnly: false,
            // Strukturelle Felder
            minDistanceToCorner:   1,
            allowedFaces:          null,   // alle Wandflächen
            allowedFloors:         null,   // alle Geschosse
            structuralImpactClass: 'low',
            lintelIntegrated:      true,
            requiresEngineering:   false,
            maxConsecutive:        3
        },
        'win-2': {
            id: 'win-2',
            type: 'window',
            label: 'Fenster — WikiHouse Variante 2',
            shortLabel: 'Var. 2',
            icon: '🪟',
            slots: 2,
            mm: 1200,
            variant: 2,
            expertOnly: false,
            // Strukturelle Felder
            minDistanceToCorner:   1,
            allowedFaces:          null,
            allowedFloors:         null,
            structuralImpactClass: 'low',
            lintelIntegrated:      true,
            requiresEngineering:   false,
            maxConsecutive:        3
        },
        'win-3': {
            id: 'win-3',
            type: 'window',
            label: 'Fenster — WikiHouse Variante 3',
            shortLabel: 'Var. 3',
            icon: '🪟',
            slots: 1,
            mm: 600,
            variant: 3,
            expertOnly: false,
            // Strukturelle Felder
            minDistanceToCorner:   1,
            allowedFaces:          null,
            allowedFloors:         null,
            structuralImpactClass: 'low',
            lintelIntegrated:      true,
            requiresEngineering:   false,
            maxConsecutive:        3
        },
        'win-4': {
            id: 'win-4',
            type: 'window',
            label: 'Fenster — WikiHouse Variante 4',
            shortLabel: 'Var. 4',
            icon: '🪟',
            slots: 2,
            mm: 1200,
            variant: 4,
            expertOnly: false,
            // Strukturelle Felder
            minDistanceToCorner:   1,
            allowedFaces:          null,
            allowedFloors:         null,
            structuralImpactClass: 'low',
            lintelIntegrated:      true,
            requiresEngineering:   false,
            maxConsecutive:        3
        },

        // ── TÜREN ────────────────────────────────────────────
        'door-1': {
            id: 'door-1',
            type: 'door',
            label: 'Tür 1200',
            shortLabel: 'T1200',
            icon: '🚪',
            slots: 2,
            mm: 1200,
            variant: 1,
            expertOnly: false,
            // Strukturelle Felder
            minDistanceToCorner:   1,
            allowedFaces:          null,
            allowedFloors:         null,
            structuralImpactClass: 'medium',
            lintelIntegrated:      true,
            requiresEngineering:   false,
            maxConsecutive:        2
        },
        'door-2': {
            id: 'door-2',
            type: 'door',
            label: 'Tür 2400',
            shortLabel: 'T2400',
            icon: '🚪',
            slots: 4,
            mm: 2400,
            variant: 2,
            expertOnly: true,
            // Strukturelle Felder — Breittür braucht mehr Abstand und Tragwerksplaner
            minDistanceToCorner:   2,
            allowedFaces:          null,
            allowedFloors:         [0],   // nur EG
            structuralImpactClass: 'high',
            lintelIntegrated:      true,
            requiresEngineering:   true,
            maxConsecutive:        1
        },

        // ── DACHFENSTER ──────────────────────────────────────
        'sky-s': {
            id: 'sky-s',
            type: 'skylight',
            label: 'Dachfenster 1200',
            shortLabel: 'DF1200',
            icon: '☀️',
            slots: 2,
            mm: 1200,
            variant: 0,
            expertOnly: false,
            // Strukturelle Felder — Dachfenster nur auf Dachflächen
            minDistanceToCorner:   1,
            allowedFaces:          ['roof-front', 'roof-back', 'roof'],
            allowedFloors:         null,
            structuralImpactClass: 'low',
            lintelIntegrated:      false,  // Dachfenster hat keinen Wandsturz
            requiresEngineering:   false,
            maxConsecutive:        2
        }

        // ── HIER NEUE TYPEN HINZUFÜGEN ──────────────────────
        // Beispiel:
        // 'win-5': {
        //     id: 'win-5',
        //     type: 'window',
        //     label: 'Panoramafenster 2400',
        //     shortLabel: 'P2400',
        //     icon: '🪟',
        //     slots: 4,
        //     mm: 2400,
        //     variant: 5,
        //     expertOnly: true,
        //     minDistanceToCorner:   2,
        //     allowedFaces:          null,
        //     allowedFloors:         null,
        //     structuralImpactClass: 'high',
        //     lintelIntegrated:      true,
        //     requiresEngineering:   true,
        //     maxConsecutive:        1
        // }
    };

    console.log('[SHO3] Katalogdaten geladen – ' +
        Object.keys(window.SHO3._catalogData.items).length + ' Öffnungstypen definiert.');

})();

// PlayCanvas Script Component Wrapper
var SHOpeningsCatalogDataScript = pc.createScript('snaphouseOpeningsCatalogData');
SHOpeningsCatalogDataScript.prototype.initialize = function() {};
