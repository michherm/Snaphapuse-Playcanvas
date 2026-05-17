/* ============================================================
 *  snaphouse_catalog_walls.js  –  Wand-Definitionen & Farben
 * ============================================================
 *
 *  INHALT:
 *  - WALL_DATA     (Wand-/Corner-Assets nach System und Höhe)
 *  - WALL_COLORS   (Zyklische Wandfarben-Palette)
 *  - _wallColorIdx (Laufindex für Farbzyklus)
 *  - COLORS        (Material-Farbzuordnung für alle Bauteiltypen)
 *
 *  HERKUNFT: Ausgelagert aus snaphouse_konfigurator.js (Zeilen 160–193)
 *
 *  EINBINDUNG: Muss VOR snaphouse_konfigurator.js geladen werden.
 *  Diese Variablen sind global und werden direkt vom Konfigurator referenziert.
 * ============================================================ */

// ── Wandhöhen-Assets nach System ────────────────────────────────────────────
var WALL_DATA = {
    '250': {
        'S':  { wall:'SKYLARK250_WALL_S.glb',  corner:'SKYLARK250_CORNER_S.glb'  },
        'M':  { wall:'SKYLARK250_WALL_M.glb',  corner:'SKYLARK250_CORNER_M.glb'  },
        'L':  { wall:'SKYLARK250_WALL_L.glb',  corner:'SKYLARK250_CORNER_L.glb'  },
        'XL': { wall:'SKYLARK250_WALL_XL.glb', corner:'SKYLARK250_CORNER_XL.glb' },
    },
    '200': {
        'S':  { wall:'SKYLARK200_WALL_S.glb',  corner:'SKYLARK200_CORNER_S.glb'  },
        'M':  { wall:'SKYLARK200_WALL_M.glb',  corner:'SKYLARK200_CORNER_M.glb'  },
        'L':  { wall:'SKYLARK200_WALL_L.glb',  corner:'SKYLARK200_CORNER_L.glb'  },
        'XL': { wall:'SKYLARK200_WALL_XL.glb', corner:'SKYLARK200_CORNER_XL.glb' },
    },
};

// ── Wandfarben-Palette (zyklisch, 8 Farben) ────────────────────────────────
var WALL_COLORS = [
    [0.85,0.85,0.85], [0.70,0.85,1.00], [0.85,0.70,1.00],
    [0.70,1.00,0.85], [1.00,0.85,0.70], [0.70,0.95,0.70],
    [1.00,0.75,0.75], [0.75,0.90,1.00],
];
var _wallColorIdx = 0;

// ── Material-Farbzuordnung für alle Bauteiltypen ────────────────────────────
var COLORS = {
    floor:[0.55,0.45,0.30], end:[0.20,0.40,0.90], corner:[0.90,0.40,0.10],
    wall:[0.85,0.85,0.85], roof:[0.45,0.45,0.60],
    G42_1:[1.0,0.1,0.1], G42_2:[1.0,0.5,0.0], G42_2R:[1.0,0.5,0.0],
    G42_3:[0.9,0.9,0.0], G42_3R:[0.9,0.9,0.0], G42_3R2:[0.9,0.9,0.0],
    G42_4:[0.2,0.8,0.0], G42_4R:[0.2,0.8,0.0], G42_4R2:[0.2,0.8,0.0],
    G42_5:[0.0,0.9,0.5], G42_5R:[0.0,0.9,0.6], G42_5R2:[0.0,0.9,0.6],
    G42_6:[0.0,0.6,1.0], G42_6R:[0.0,0.6,1.0], G42_6R2:[0.0,0.6,1.0],
    G42_7:[0.5,0.0,1.0], G42_7R2:[0.5,0.0,1.0],
    G42_8:[0.9,0.0,0.9], G42_9:[1.0,0.4,0.7],
};

console.log('[SH_CATALOG] catalog_walls.js geladen – WALL_DATA, WALL_COLORS, COLORS');

// PlayCanvas Script Component Wrapper
var SHCatalogWallsScript = pc.createScript('snaphouseCatalogWalls');
SHCatalogWallsScript.prototype.initialize = function() {};
