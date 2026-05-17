// ============================================================================
//  config.js  —  Zentrale Konfiguration SnapHouse Konfigurator
//  Version: 1.0.0  |  2026  |  HERRMANN SARL
// ============================================================================
//
//  ❗ WICHTIG — Lade-Reihenfolge in PlayCanvas:
//     config.js muss als ERSTE Datei geladen werden (niedrigste Parse-Order).
//     Alle anderen Scripts lesen von window.SH_CONFIG.
//     UI-Sprachen: snaphouse_i18n.js direkt nach config.js laden (vor welcome/konfigurator_ui).
//
//  ✅ Anpassungen nur hier vornehmen — KEINE Werte in anderen Dateien ändern.
//     Jeder Parameter hat einen Kommentar mit Verwendungsort.
//
//  Kategorie-Übersicht:
//    COMPANY     — Firmendaten HERRMANN SARL
//    SYSTEM      — Versionsnummern, Storage-Keys, unterstützte Sprachen
//    LEGAL       — Haftungsausschluss-Konfiguration
//    DIMENSIONS  — Gebäudemaße, Skylark-Serien, Modulraster
//    CAMERA      — Kamera-Defaults, Sensitivität, Ansichten
//    SCENE       — Licht, Materialfarben, 3D-Szene
//    UI          — Farben, Größen, Typografie, Topbar
//    CURRENCY    — Währungen, Wechselkurse, Länder-Mapping
// ============================================================================

window.SH_CONFIG = (function () {
    'use strict';

    // ═══════════════════════════════════════════════════════════════════════
    //  1. COMPANY — Firmendaten
    //     Verwendet in: herrmann-legal-system.js, snaphouse_guide_data.js
    // ═══════════════════════════════════════════════════════════════════════
    var COMPANY = {
        name:       'HERRMANN SARL',
        legal_form: 'Société à responsabilité limitée (SARL)',
        address:    '42 Rue d\'Emmersweiler',
        zip_city:   '57600 Forbach',
        country:    { de:'Frankreich', fr:'France', en:'France', es:'Francia' },
        siren:      '882 176 530',
        manager:    'Michael Herrmann',
        website:    'https://www.herrmann-sarl.fr',
        email:      'contact@herrmann-sarl.fr',
        activities: {
            de: ['Bau (Dach, Zinguerie / Klempnerarbeiten)', 'Photovoltaikanlagen',
                 'Energieanlagen', 'Planung und Entwicklung im Energiebereich'],
            fr: ['Construction (toiture, zinguerie)', 'Installations photovoltaïques',
                 'Installations énergétiques', 'Planification et développement dans le domaine de l\'énergie'],
            en: ['Construction (roofing, sheet-metal work)', 'Photovoltaic installations',
                 'Energy installations', 'Planning and development in the energy sector'],
            es: ['Construcción (techos, hojalatería)', 'Instalaciones fotovoltaicas',
                 'Instalaciones energéticas', 'Planificación y desarrollo en el sector energético']
        }
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  2. SYSTEM — Versionen, Storage, Sprachen
    //     Verwendet in: herrmann-legal-system.js, snaphouse_disclaimer.js,
    //                   snaphouse_konfigurator_ui.js, snaphouse_guide_data.js
    // ═══════════════════════════════════════════════════════════════════════
    var SYSTEM = {
        // Konfigurator-Version (wird im Topbar-Badge angezeigt)
        configuratorVersion:    'v7.19',
        configuratorLabel:      'Konfigurator',

        // Legal-System Versioning (für LocalStorage-Invalidierung)
        legalStorageKey:        'herrmann_legal_v1',
        legalStorageVersion:    '1.1.0',

        // Disclaimer-System (snaphouse_disclaimer.js)
        disclaimerVersion:      '1.0',
        disclaimerLegalUrl:     '/legal',
        disclaimerShowBadge:    true,

        // Unterstützte Sprachen — DE · EN · FR · ES · PL
        // WICHTIG: Reihenfolge bestimmt Dropdown-Reihenfolge
        supportedLanguages:     ['de', 'en', 'fr', 'es', 'pl'],
        defaultLanguage:        'de',
        fallbackLanguage:       'en',

        // Konfigurator-Name (Branding)
        productName:            'SnapHouse',
        productTagline:         'Konfigurator',

        // WikiHouse-Basis-System
        wikihouseSystem:        'Skylark',
        wikihouseVersions:      ['200', '250'],
        defaultSystem:          '250',
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  3. LEGAL — Haftungsausschluss & Rechtliche Hinweise
    //     Verwendet in: herrmann-legal-system.js, snaphouse_disclaimer.js
    // ═══════════════════════════════════════════════════════════════════════
    var LEGAL = {
        // Haftungshinweis-Badge (erscheint unten im Konfigurator)
        badgeText: {
            de: 'Planungstool — Keine Baufreigabe — Fachprüfung erforderlich',
            en: 'Planning Tool — Not a Building Permit — Professional Review Required',
            fr: 'Outil de planification — Pas de permis de construire — Vérification professionnelle requise',
            es: 'Herramienta de planificación — No es un permiso de construcción — Revisión profesional requerida'
        },
        // Exporthinweis (wird in PDF/Export eingefügt)
        exportNotice: {
            de: 'VORENTWURF — Keine Baufreigabe — Fachprüfung erforderlich',
            en: 'PRELIMINARY DESIGN — Not a Building Permit — Professional Review Required',
            fr: 'AVANT-PROJET — Pas de permis de construire — Vérification professionnelle requise',
            es: 'ANTEPROYECTO — No es un permiso de construcción — Revisión profesional requerida',
            pl: 'PROJEKT WSTĘPNY — To nie pozwolenie na budowę — Wymagana weryfikacja przez specjalistę'
        }
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  4. DIMENSIONS — Gebäudemaße & Skylark-Systemwerte
    //     Verwendet in: snaphouse_konfigurator.js, snaphouse_dimensions.js,
    //                   snaphouse_guide_data.js, snaphouse_catalog_*.js
    // ═══════════════════════════════════════════════════════════════════════
    var DIMENSIONS = {

        // ── Modulraster ──────────────────────────────────────────────────
        // Grundmodul: 600mm — alle Längen sind Vielfache davon
        gridModuleMm:           600,        // mm  (snaphouse_konfigurator.js: GRID_MM)
        gridModuleM:            0.600,      // m   (PlayCanvas-Einheiten)

        // ── Fundamenthöhe / Bodenoffset ──────────────────────────────────
        // Höhe des Bodens über Geländeoberkante in PlayCanvas-Einheiten
        floorY:                 0.380,      // m   (snaphouse_konfigurator.js: FLOOR_Y)
        floorRoofHeightMm_250:  380,        // mm  Bodendicke Skylark 250
        floorRoofHeightMm_200:  282,        // mm  Bodendicke Skylark 200

        // ── Giebelwand-Dicke ─────────────────────────────────────────────
        endWallWidth:           0.3182,     // m   (snaphouse_konfigurator.js: END_W)
        endWallWidthMm:         318,        // mm

        // ── Standard-Konfiguration (Defaults beim Start) ─────────────────
        defaultSystem:          '250',      // '200' | '250'
        defaultSpan:            'M',        // Spannweite-Key
        defaultWallHeight:      'XL',       // 'S'|'M'|'L'|'XL'
        defaultFloors:          1,          // 1 | 2 | 3
        defaultRoofType:        'saddle',   // 'saddle'|'flat'|'flat10'|'flat1'
        defaultModuleCount:     8,          // Anzahl 600mm-Module = 4800mm Länge
        defaultGefalle:         'vorne',    // Pultdach-Richtung

        // ── Skylark 250 — Spannweiten ────────────────────────────────────
        skylark250: {
            perimeterMm:        318,
            floorRoofHeightMm:  380,
            verticalStepMm:     300,
            maxStoreys:         3,
            defaultWidthKey:    'M',
            roofOptions:        ['none', 'deck', 'flat10', 'gable42'],
            widths: [
                { key:'XXS', spanMm:3000, outerWidthMm:3636 },
                { key:'XS',  spanMm:3600, outerWidthMm:4236 },
                { key:'S',   spanMm:4200, outerWidthMm:4836 },
                { key:'M',   spanMm:4800, outerWidthMm:5436 },
                { key:'L',   spanMm:5400, outerWidthMm:6036 }
            ]
        },

        // ── Skylark 200 — Spannweiten ────────────────────────────────────
        skylark200: {
            perimeterMm:        268,
            floorRoofHeightMm:  282,
            verticalStepMm:     300,
            maxStoreys:         2,
            defaultWidthKey:    'XS',
            roofOptions:        ['none', 'deck', 'flat', 'flat10', 'gable42'],
            widths: [
                { key:'XXXS', spanMm:2400, outerWidthMm:2936 },
                { key:'XXS',  spanMm:3000, outerWidthMm:3536 },
                { key:'XS',   spanMm:3600, outerWidthMm:4136 },
                { key:'S',    spanMm:4200, outerWidthMm:4736 }
            ]
        },

        // ── Wandhöhen (beide Serien) ─────────────────────────────────────
        wallHeightsMm:  { S:2100, M:2400, L:2700, XL:3000 },

        // ── Bemaßungslinien (snaphouse_dimensions.js) ────────────────────
        dimLineCapSize:         0.05,   // m   Endkappe der Maßlinie
        dimLabelOffsetPerp:     0.18,   // m   seitlicher Versatz des Labels
        dimLabelOffsetVert:     0.08,   // m   vertikaler Versatz des Labels
        dimLabelScale:          0.004,  // Skalierungsfaktor für Text im 3D-Raum
        dimLabelFontSizePx:     28,     // px  Schriftgröße im Canvas
        dimHouseOffset:         0.40,   // m   Abstand Haus → Maßlinie
        dimOpeningOffset:       0.20,   // m   Abstand Öffnung → Maßlinie
        dimOpeningMaxCount:     6,      // max. anzuzeigende Öffnungsmaße
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  5. CAMERA — Kamera-Defaults, Sensitivität & Ansichten
    //     Verwendet in: snaphouse_konfigurator.js, snaphouse_viewcontrol.js
    // ═══════════════════════════════════════════════════════════════════════
    var CAMERA = {

        // ── Standard-Orbit beim Start ────────────────────────────────────
        defaultYaw:             42,     // °  leicht schräg (ArchViz)
        defaultPitch:           5,      // °  flacher = weniger Vogelperspektive, EG sichtbarer
        defaultDist:            8.5,    // m  deutlich näher: größeres Haus vs. Hintergrund
        defaultTarget:          [2.4, 1.5, 2.4],  // [x, y, z] Orbit-Zielpunkt

        // ── Orbit-Grenzen (snaphouse_konfigurator.js — aktives Orbit) ────
        pitchMin:               3,      // °  flachster Winkel (Horizon)
        pitchMax:               88,     // °  steilster Winkel (Draufsicht)
        distMin:                6,      // m  minimaler Zoom (Hausmitte, kein „Spielzeug“-Weitwinkel)
        distMax:                56,     // m  weit herauszoomen (ganzes Haus); vorher 28 → verdoppelt

        // ── Maus-Sensitivität ────────────────────────────────────────────
        yawSensitivity:         0.45,   // °/px  horizontale Drehgeschwindigkeit
        pitchSensitivity:       0.30,   // °/px  vertikale Kippgeschwindigkeit
        zoomSensitivity:        0.22,   // Rad: Dolly (etwas direkter spürbar)
        panSensitivity:         0.008,  // m/px  Pan-Empfindlichkeit (Touch)

        // ── View-Control — vordefinierte Ansichten ───────────────────────
        //    Verwendet in: snaphouse_viewcontrol.js (_VIEWS)
        views: {
            '3d':  { yaw:  42, pitch: 5, dist: 8.5, label:'3D',  icon:'⟁' },
            'top': { yaw:   0, pitch: 88, dist: 26, label:'TOP', icon:'⊕' },
            'n':   { yaw:   0, pitch: 12, dist: 12, label:'N',   icon:'N' },
            's':   { yaw: 180, pitch: 12, dist: 12, label:'S',   icon:'S' },
            'o':   { yaw:  90, pitch: 12, dist: 12, label:'O',   icon:'O' },
            'w':   { yaw: 270, pitch: 12, dist: 12, label:'W',   icon:'W' }
        },

        // ── View-Animation ───────────────────────────────────────────────
        animSteps:              30,     // Animationsschritte (30 × 16ms ≈ 480ms)
        animFrameMs:            16,     // ms pro Frame (entspricht ~60fps)
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  6. SCENE — 3D-Szene: Licht, Materialfarben
    //     Verwendet in: snaphouse_konfigurator.js
    // ═══════════════════════════════════════════════════════════════════════
    var SCENE = {

        // ── Umgebungslicht ───────────────────────────────────────────────
        ambientLight:           [0.50, 0.47, 0.43],   // RGB 0–1

        // ── Sonnenlicht (Directional Light) ──────────────────────────────
        sunColor:               [1.00, 0.95, 0.85],   // RGB 0–1 (warmweißes Licht)
        sunIntensity:           1.35,
        sunRotation:            [50, -40, 0],          // Euler-Winkel [x, y, z]°
        sunShadows:             true,
        sunShadowResolution:    2048,

        // Kamera-Tonemapping (PlayCanvas Camera.exposure) — snaphouse_visual_system._applyCameraLook
        cameraExposure:         1.38,

        // Skybox (SHO_applyPreferredSkybox / SHO_reapplySkyboxRotation)
        // Orientierung an Editor-Kamera (Entity „Camera“) angeglichen: X/Y/Z-Rotation in °
        skyboxIntensity:        1.65,
        /** false = Himmel/Szene aus dem PlayCanvas-Editor (z. B. Wolken-Cubemap) hat Vorrang vor Pack-Cubemap */
        preferPackagedDaySkybox: false,
        /** Nur wenn preferPackagedDaySkybox true: diese Namen vor Editor probieren */
        daySkyCubemapPackNames:     ['sky_22_2k_cubemap', 'Himmel'],
        /** Fallback ohne Editor-Skybox: Pack-Reihenfolge inkl. Himmel */
        lightGuardCubemapNames:     ['sky_22_2k_cubemap', 'Himmel'],
        /** false = Editor-Skybox und envAtlas bleiben (dein Wolkenhimmel); true war nur für Tageslicht-Notfall */
        suppressEditorSkyboxForDaylight: false,
        skyboxEulerPitchDeg:    -157,
        skyboxEulerYawDeg:      89,
        skyboxEulerRollDeg:     -180,

        // Leichte Skybox-Mitkoppelung an Kameraposition (Cubemap ist „unendlich“ — sonst wirkt der Wald beim Zoom statisch).
        skyboxParallaxEnabled:  false,
        // ~0.04 … 0.07: Grad pro Meter Versatz Kamera↔Pivot (wird intern gedeckelt)
        skyboxParallaxDegPerM:  0.055,

        // Nebel: weicher Übergang Boden ↔ Hintergrund (Wald-Szene)
        fogStart:               48,
        fogEnd:                 210,
        fogColor:               [0.48, 0.56, 0.50],
        /** Standard: aus — wie Datensicherung SnapHouse/ (hell/freundlich). */
        enableFog:              false,

        // ── Modulkanten & Stöße (Fugen zwischen GLB-Modulen) ─────────────
        // Verwendet in: snaphouse_visual_system.js, snaphouse_materials.js,
        //               snaphouse_konfigurator.js (_applyVisualModuleGap)
        //
        // visualJointGapScale: NUR Renderer (setLocalScale X/Z), keine Verschiebung
        // der Module — Raster/600-mm-Berechnung und setPosition bleiben wie bisher.
        // 0.9967 ≈ optisch ~2 mm Luft bei ~600 mm Breite (Richtwert, kein Messanspruch).
        moduleContour: {
            enabled:            true,
            visualJointGapScale:    0.9967,
            // Ambient etwas niedriger + Key stärker → Kontaktschatten in Modulfugen lesbarer.
            // Fill bleibt schattenfrei und hellt Schattenflächen auf (kein „Klumpen“ nur aus Schatten).
            ambient:            [0.58, 0.59, 0.60],
            keyIntensity:       1.35,
            keyColor:           [1.0, 0.965, 0.90],
            keyEuler:           [42, -38, 0],
            fillIntensity:      0.22,
            fillColor:          [0.84, 0.90, 0.99],
            fillEuler:          [-22, 128, 0],
            // Streiflicht (sehr flach): betont vertikale Kanten / Modulwechsel
            grazeIntensity:     0.10,
            grazeColor:         [1.0, 0.96, 0.90],
            grazeEuler:         [7, 102, 0],
            // Kontaktschatten nur vom Key — sichtbare Stoßfuge ohne Material-Klone
            castShadows:        true,
            // Kleinere Distanz = schärfere Karte für Hausnähe (bessere Fugen)
            shadowDistance:     140,
            shadowResolution:   2048,
            shadowBias:         0.009,
            shadowNormalOffset: 0.038,
            // Bei Z-Fighting/Streifen: shadowBias leicht erhöhen (z. B. 0.012–0.018)
            shadowType:         'VSM16',
            moduleCastReceiveShadows: true,
            // Material-Klone aus (Stabilität); Fuge über visualJointGapScale + Licht
            perModuleAlbedoJitter:    0,
            perModuleShininessJitter: 0,
            // Winziger Glanz auf Kanten (StandardMaterial Phong-Pfad)
            materialSpecular:   [0.065, 0.062, 0.056],
            materialShininess:  24
        },

        // ── Hintergrundfarbe (Clear Color) ───────────────────────────────
        /* Auf die Kamera angewandt (_applyCameraLook) — heller Himmel statt „Nacht-Gradient“ ohne Skybox */
        clearColor:             [0.55, 0.78, 0.98, 1.0],

        // ── Bauteil-Farben (Bau-Visualisierung im alten v7-Konfigurator) ─
        // pc.Color-Werte [R, G, B] im Bereich 0–1
        colors: {
            floor:  [0.55, 0.45, 0.30],
            end:    [0.20, 0.40, 0.90],
            corner: [0.90, 0.40, 0.10],
            wall:   [0.85, 0.85, 0.85],
            roof:   [0.45, 0.45, 0.60],
            // G42-Sequenz (Giebelwand-Blöcke, Farbcodierung)
            G42_1:  [1.0, 0.1, 0.1],
            G42_2:  [1.0, 0.5, 0.0],
            G42_3:  [0.9, 0.9, 0.0],
            G42_4:  [0.2, 0.8, 0.0],
            G42_5:  [0.0, 0.9, 0.5],
            G42_6:  [0.0, 0.6, 1.0],
            G42_7:  [0.5, 0.0, 1.0],
            G42_8:  [0.9, 0.0, 0.9],
            G42_9:  [1.0, 0.4, 0.7]
        },

        // ── Wand-Farbpalette (Zufallsfarben für Wand-Highlighting) ───────
        wallColors: [
            [0.85, 0.85, 0.85],
            [0.70, 0.85, 1.00],
            [0.85, 0.70, 1.00],
            [0.70, 1.00, 0.85],
            [1.00, 0.85, 0.70],
            [0.70, 0.95, 0.70],
            [1.00, 0.75, 0.75],
            [0.75, 0.90, 1.00]
        ],

        // ── Bemaßungslinien-Farben ────────────────────────────────────────
        dimColorHouse:          [0.92, 0.92, 0.92],   // grau
        dimColorOpenings:       [0.95, 0.75, 0.30],   // amber
        dimColorOutline:        [0.00, 0.00, 0.00],   // schwarz

        // ── Hover/Select-Farben (Öffnungs-System) ────────────────────────
        hoverColor:             [0.18, 0.42, 0.20],   // grünliches Hover
        selectColor:            [0.22, 0.55, 0.24],   // kräftigeres Grün

        // ── Legacy (nicht mehr führend): frühere Holz-Textur-Asset-IDs ────
        // Aktiver Weg ist jetzt die direkte Material-Asset-Zuweisung:
        //   mat_osb / mat_plywood (im PlayCanvas-Editor angelegt).
        // Diese IDs bleiben nur zur Abwärtskompatibilität vorhanden.
        woodTextureAssetIds: {
            osb:      null,
            plywood:  null
        },

        // ── Führender Weg: Material-Asset-IDs (PlayCanvas Inspector) ───────
        // Zugriff per app.assets.get(ID). null = Auto-Suche nach Material-Namen (mat_osb / mat_plywood …).
        woodMaterialAssetIds: {
            osb:      null,
            plywood:  null
        },

        // ── Boden unter dem Haus: null = matter Kontaktboden (ArchViz), keine Textur ───
        // Überschreibt PBR-Boden, falls gesetzt.
        grassGroundMaterialAssetId: null,

        // ── Fotorealistischer Boden (4K) — Suche in app.assets anhand von Namens-Fragmenten ──
        // Gras-Patches: 0 = nur eine Bodenfläche (Sand/Kies), keine extra Ebenen (kein Z-Fighting/Schimmer).
        // Früher: Cutout-Texturen (Bermuda) + Normals wirkten als „Wackeln“/Raster auf Schwarz.
        groundPbr: {
            enabled:                    true,
            // Hügelland (prozedural) statt riesige flache Ebene
            useHillyTerrain:            true,
            terrainWidth:               300,
            terrainLength:              300,
            terrainSegments:            64,
            terrainHillAmplitude:       0.45,
            terrainDetailAmplitude:     0.08,
            terrainHillFrequency:       0.034,
            terrainDetailFrequency:     0.2,
            terrainCenterFlatRadius:    9,
            terrainMinY:                0,
            terrainMaxY:                0.75,
            baseDiffusePartials:        ['gravelly_sand', 'diff'],
            baseNormalPartials:         ['gravelly_sand', 'nor'],
            baseRoughPartials:          ['gravelly_sand', 'rough'],
            // Roughness-Maps als glossMap führen im StandardMaterial oft zu flimmerndem Schimmer
            applyRoughToGroundGloss:    false,
            // Höher = feinere sichtbare Körnung auf dem Boden
            baseTiling:                 22,
            baseBumpiness:              0.36,
            // Mischboden: Erde/Gras per gebackenem Albedo (weniger monoton, ein Mesh)
            mixGrassEarth:              true,
            mixSecondaryDiffusePartials: ['grass_bermuda_01', 'diff'],
            mixGrassWeight:             0.5,
            mixPatchNoiseScale:         2.4,
            mixNoiseSeed:               0.55,
            mixBakeResolution:          512,
            backupBasePartials:         ['gravel_concrete_04', 'diff'],
            grassDiffusePartials:       ['grass_bermuda_01', 'diff'],
            grassNormalPartials:        ['grass_bermuda_01', 'nor'],
            rockDiffusePartials:        ['rock_moss_set_01', 'diff'],
            rockNormalPartials:         ['rock_moss', 'nor_gl'],
            rockRoughPartials:          ['rock_moss', 'rough'],
            grassPatchCount:            0,
            // 3D-Steine: PlayCanvas-Render-Assets aus rock_moss_set_01 (siehe models/.../rocks/…)
            rockUseProjectMeshRocks:     true,
            rockMeshMatchPartials:      ['rock_moss'],
            rockMeshExcludeNameSubstrings: [
                'nor_gl', '_nor', 'rough', 'diff', 'cubemap', 'texture', 'material', 'sky', '.hdr'
            ],
            rockCount:                  28,
            rockHouseExclusionRadius:   10.5,
            rockPlaceMinRadius:         11.5,
            rockPlaceMaxRadius:         78,
            rockMinSpacing:             0.9,
            rockPlacementMaxAttempts:   100,
            rockMeshBaseLift:           0.05,
            grassTiling:                4.5,
            grassPatchScale:            24,
            rockScaleMin:               0.34,
            rockScaleMax:               0.86
        },

        // ── OSB / Sperrholz: Editor-Material + optional höherauflösende Maps per Dateiname;
        //    Anisotropie + leichte Albedo-Anhebung gegen „verwaschen“ in schräger Ansicht.
        woodPbr: {
            textureAnisotropy:          14,
            albedoVibrance:             1.08,
            specularEdgeRead:           true,
            woodSpecularRgb:            [0.09, 0.085, 0.078],

            enableOsbTextureOverlay:    true,
            osbDiffusePartials:         ['oriented_strand_board', 'diff'],
            osbNormalPartials:          ['oriented_strand_board', 'nor'],
            osbRoughPartials:           ['oriented_strand_board', 'rough'],
            // ~0.55–0.85: Kompromiss Struktur lesbar vs. zu grobe OSB-Stränge
            osbDiffuseTiling:           0.72,
            osbNormalStrength:          0.72,
            osbShininess:               16,
            osbGloss:                   0.15,
            osbApplyRoughMap:           true,

            enablePlywoodTextureOverlay: true,
            plywoodDiffusePartials:     ['plywood', 'diff'],
            plywoodNormalPartials:      ['plywood', 'nor'],
            plywoodRoughPartials:       ['plywood', 'rough'],
            plywoodDiffuseTiling:       1.05,
            plywoodNormalStrength:      0.62,
            plywoodShininess:           18,
            plywoodGloss:               0.18,
            plywoodApplyRoughMap:       true
        },

        // ── Marken-Darstellung (Drehscheibe vs. HTML) ───────────────────────
        // showTurntableBrand3d: eingelassenes 3D-Logo auf der Drehscheibe (dreht mit dem Boden).
        showTurntableBrand3d:       true,
        // showCanvasBrandBadge: schwebendes HTML-Badge — aus, wenn nur die 3D-Marke gewünscht ist.
        showCanvasBrandBadge:       false,
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  7. UI — Farben, Größen, Topbar, Logos
    //     Verwendet in: snaphouse_konfigurator_ui.js, snaphouse_viewcontrol.js,
    //                   herrmann-legal-system.js, snaphouse_guide_engine.js
    // ═══════════════════════════════════════════════════════════════════════
    var UI = {

        // ── Farb-Tokens (CSS Custom Properties) ─────────────────────────
        colors: {
            // Primärfarbe (Grün — SnapHouse/WikiHouse Corporate)
            accent:             '#2C5F2E',
            accentDark:         '#1D3B1E',
            accentLight:        'rgba(44,95,46,0.12)',

            // Neutrale Farben
            textMain:           '#1D1D1F',
            textMuted:          '#6E6E73',
            textOnDark:         'rgba(255,255,255,0.82)',

            // Hintergründe
            bgPanel:            'rgba(252,252,253,0.96)',
            bgDock:             '#1C2026',
            bgInput:            'rgba(118,118,128,0.06)',

            // Borders
            borderColor:        'rgba(0,0,0,0.07)',
            borderLight:        'rgba(0,0,0,0.07)',

            // Alerts
            errorRed:           '#C0392B',
            warningAmber:       '#F59E0B',
        },

        // ── Schriften ────────────────────────────────────────────────────
        fontStack:  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif',
        fontMono:   '"SF Mono", "Fira Code", Consolas, monospace',

        // ── Border-Radius ────────────────────────────────────────────────
        radiusLg:               '20px',
        radiusMd:               '14px',
        radiusSm:               '8px',
        radiusRound:            '100px',

        // ── Topbar ───────────────────────────────────────────────────────
        topbarHeight:           68,     // px  Desktop
        topbarHeightTablet:     56,     // px  Tablet
        topbarHeightMobile:     50,     // px  Mobile
        topbarPaddingH:         20,     // px  horizontales Padding
        topbarTop:              16,     // px  Abstand von oben (fixed)
        topbarSideMargin:       16,     // px  Abstand links/rechts

        // ── Logos ────────────────────────────────────────────────────────
        logoHeightPx:           42,     // px  Standard-Logo-Höhe
        logoHeightTablet:       30,     // px
        logoHeightMobile:       26,     // px
        logoMaxWidthPx:         130,    // px

        // ── Buttons (Topbar) ─────────────────────────────────────────────
        btnHeight:              40,     // px  einheitliche Button-Höhe
        btnPaddingH:            14,     // px  horizontales Padding
        btnFontSize:            14,     // px
        btnBorderRadius:        8,      // px
        btnFontWeight:          600,

        // ── Dock (linke Icon-Leiste) ─────────────────────────────────────
        dockWidth:              64,     // px
        dockBtnSize:            62,     // px  Quadratisch
        dockBtnRadius:          12,     // px
        dockTop:                84,     // px  Abstand von oben
        dockLeft:               14,     // px  Abstand von links

        // ── Panel (ausklappbar links) ────────────────────────────────────
        panelWidth:             360,    // px  Standard-Panel (Konfig, Öffnungen etc.) — erhöht für bessere Übersicht
        panelLeft:              90,     // px  (dockWidth + margin)
        panelTop:               84,     // px

        // ── Hilfe-Panel (breiter für Guide-Inhalte) ──────────────────────
        helpPanelWidth:         380,    // px  Hilfe-Panel benötigt mehr Platz
        helpPanelMaxHeight:     'calc(100vh - 100px)',  // volle Bildschirmhöhe nutzen

        // ── Kompass-Widget (snaphouse_viewcontrol.js) ────────────────────
        compassSize:            92,     // px  Gesamtgröße des Kompass-Rings (mobil zusätzlich verkleinert)
        compassBtnSize:         30,     // px  N/S/O/W-Buttons
        compassBottom:          24,     // px  Abstand von unten
        compassRight:           24,     // px  Abstand von rechts

        // ── Assistent-Widget ─────────────────────────────────────────────
        assistantBottom:        20,     // px
        assistantRight:         20,     // px
        assistantWidth:         295,    // px

        // ── Animationen ──────────────────────────────────────────────────
        transitionFast:         '0.12s ease',
        transitionMid:          '0.18s ease',
        transitionSlow:         '0.28s ease',
        blurStrength:           'saturate(180%) blur(20px)',
        shadowMd:               '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        shadowLg:               '0 16px 48px rgba(0,0,0,0.14)',
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  8. CURRENCY — Währungen, Wechselkurse, Länder-Mapping
    //     Verwendet in: snaphouse_konfigurator_ui.js
    // ═══════════════════════════════════════════════════════════════════════
    var CURRENCY = {

        // Basis-Währung (alle Preise intern in dieser Währung)
        baseCurrency:   'EUR',
        baseCurrencySymbol: '€',

        // Verfügbare Währungen mit Symbol und Name
        currencies: {
            EUR: { sym:'€',    name:'Euro'              },
            GBP: { sym:'£',    name:'Britisches Pfund'  },
            CHF: { sym:'Fr.',  name:'Schweizer Franken' },
            USD: { sym:'$',    name:'US-Dollar'         }
        },

        // Wechselkurse (relativ zu EUR = 1.0)
        // 🔁 Regelmäßig aktualisieren — Stand: 2026
        rates: {
            EUR: 1.00,
            GBP: 0.86,
            CHF: 0.97,
            USD: 1.08
        },

        // Land → Währung (nur 4 Sprachen: DE · FR · EN · ES)
        countryToCurrency: {
            DE:'EUR',
            FR:'EUR',
            GB:'GBP',
            ES:'EUR'
        },

        // Land → Sprache (nur 4 Sprachen: DE · FR · EN · ES)
        countryToLanguage: {
            DE:'de',
            GB:'en',
            FR:'fr',
            ES:'es'
        },

        // Standard-Land beim Start
        defaultCountry: 'DE',
    };


    // ═══════════════════════════════════════════════════════════════════════
    //  ÖFFENTLICHE API
    // ═══════════════════════════════════════════════════════════════════════

    // Hilfsfunktion: tief verschachtelte Werte sicher lesen
    // Verwendung: SH_CONFIG.get('CAMERA.views.3d.yaw', 35)
    function get(path, fallback) {
        var parts = path.split('.');
        var obj = _public;
        for (var i = 0; i < parts.length; i++) {
            if (obj == null || typeof obj !== 'object') return fallback;
            obj = obj[parts[i]];
        }
        return (obj !== undefined) ? obj : fallback;
    }

    var _public = {
        COMPANY:    COMPANY,
        SYSTEM:     SYSTEM,
        LEGAL:      LEGAL,
        DIMENSIONS: DIMENSIONS,
        CAMERA:     CAMERA,
        SCENE:      SCENE,
        UI:         UI,
        CURRENCY:   CURRENCY,
        get:        get,
        _version:   '1.0.0'
    };

    return _public;

})();

// ── Globale Schalter (werden vor snaphouse_konfigurator_ui.js ausgewertet) ─
(function () {
    try {
        var sc = window.SH_CONFIG && window.SH_CONFIG.SCENE;
        if (sc && sc.showTurntableBrand3d === false) {
            window.SH_SHOW_TURNTABLE_BRAND = false;
        } else if (sc && sc.showTurntableBrand3d === true) {
            window.SH_SHOW_TURNTABLE_BRAND = true;
        }
    } catch (e) {}
})();

// ── Konsolenbestätigung beim Laden ──────────────────────────────────────────
console.log(
    '%c[SnapHouse config.js v' + window.SH_CONFIG._version + '] Konfiguration geladen',
    'color:#2C5F2E;font-weight:700;'
);

if (typeof window.DEBUG_MODE === 'undefined') {
    window.DEBUG_MODE = false;
}
if (typeof window.SH_ENABLE_GUIDE_ASSISTANT === 'undefined') {
    window.SH_ENABLE_GUIDE_ASSISTANT = false;
}

// Smartphone-Fix für vorgeschaltete Start-/Legal-Overlays:
// verhindert horizontales Überstehen und zentriert Textblöcke auf schmalen Displays.
(function () {
    if (typeof document === 'undefined' || document.getElementById('sh-mobile-start-css')) return;
    var s = document.createElement('style');
    s.id = 'sh-mobile-start-css';
    s.textContent = [
        '@media(max-width:700px){',
        'html,body{width:100%;max-width:100%;overflow-x:hidden;}',
        '.herrmann-legal,.herrmann-legal *,.herrmann-legal-system,.herrmann-legal-system *,',
        '#herrmann-legal,#herrmann-legal *,#sh-legal,#sh-legal *,#sh-start,#sh-start *,',
        '.sh-legal,.sh-legal *,.sh-start,.sh-start *,.snap-start,.snap-start *{box-sizing:border-box;}',
        '.herrmann-legal,.herrmann-legal-system,#herrmann-legal,#sh-legal,#sh-start,',
        '.sh-legal,.sh-start,.snap-start{left:0!important;right:0!important;width:100%!important;max-width:100vw!important;margin-left:auto!important;margin-right:auto!important;}',
        '.herrmann-legal main,.herrmann-legal-system main,#herrmann-legal main,#sh-legal main,#sh-start main,',
        '.sh-legal main,.sh-start main,.snap-start main,.herrmann-legal section,.herrmann-legal-system section,',
        '#herrmann-legal section,#sh-legal section,#sh-start section,.sh-legal section,.sh-start section,.snap-start section{',
        'width:min(100%,calc(100vw - 28px))!important;max-width:calc(100vw - 28px)!important;margin-left:auto!important;margin-right:auto!important;',
        '}',
        '.herrmann-legal h1,.herrmann-legal h2,.herrmann-legal h3,.herrmann-legal p,',
        '.herrmann-legal-system h1,.herrmann-legal-system h2,.herrmann-legal-system h3,.herrmann-legal-system p,',
        '#herrmann-legal h1,#herrmann-legal h2,#herrmann-legal h3,#herrmann-legal p,',
        '#sh-legal h1,#sh-legal h2,#sh-legal h3,#sh-legal p,#sh-start h1,#sh-start h2,#sh-start h3,#sh-start p,',
        '.sh-legal h1,.sh-legal h2,.sh-legal h3,.sh-legal p,.sh-start h1,.sh-start h2,.sh-start h3,.sh-start p,',
        '.snap-start h1,.snap-start h2,.snap-start h3,.snap-start p{text-align:center!important;}',
        '.sh-mobile-start-page,.sh-mobile-start-page *{box-sizing:border-box!important;}',
        '.sh-mobile-start-page{left:0!important;right:0!important;width:100vw!important;max-width:100vw!important;margin-left:0!important;margin-right:0!important;overflow-x:hidden!important;}',
        '.sh-mobile-start-page main,.sh-mobile-start-page section,.sh-mobile-start-page article,',
        '.sh-mobile-start-page [class*="card"],.sh-mobile-start-page [class*="content"],.sh-mobile-start-page [class*="inner"]{',
        'width:min(100%,calc(100vw - 32px))!important;max-width:calc(100vw - 32px)!important;margin-left:auto!important;margin-right:auto!important;',
        '}',
        '.sh-mobile-start-page h1,.sh-mobile-start-page h2,.sh-mobile-start-page h3,.sh-mobile-start-page p{text-align:center!important;}',
        '.sh-mobile-legal-page,.sh-mobile-legal-page *{box-sizing:border-box!important;}',
        '.sh-mobile-legal-page{',
        'position:fixed!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;',
        'transform:translate(-50%,-50%)!important;width:min(94vw,520px)!important;max-width:calc(100vw - 24px)!important;',
        'max-height:calc(100vh - 24px)!important;overflow:auto!important;margin:0!important;text-align:center!important;',
        '}',
        '.sh-mobile-legal-page main,.sh-mobile-legal-page section,.sh-mobile-legal-page article,',
        '.sh-mobile-legal-page [class*="card"],.sh-mobile-legal-page [class*="content"],.sh-mobile-legal-page [class*="inner"]{',
        'width:100%!important;max-width:100%!important;margin-left:auto!important;margin-right:auto!important;text-align:center!important;',
        '}',
        '.sh-mobile-legal-page h1,.sh-mobile-legal-page h2,.sh-mobile-legal-page h3,.sh-mobile-legal-page p,',
        '.sh-mobile-legal-page label,.sh-mobile-legal-page button,.sh-mobile-legal-page div{text-align:center!important;}',
        /* Vollseiten-Legal (Loader Phase 2): symmetrisch, kein optischer Rechts-Shift durch Padding/Scroll */
        '#sh-legal-fullpage{box-sizing:border-box!important;}',
        '#sh-legal-fullpage .shl-w{box-sizing:border-box!important;width:100%!important;max-width:100%!important;margin:0!important;' +
        'padding-left:max(12px,env(safe-area-inset-left))!important;padding-right:max(12px,env(safe-area-inset-right))!important;' +
        'align-items:center!important;}',
        '#sh-legal-fullpage .shl-tb,#sh-legal-fullpage .shl-h,#sh-legal-fullpage .shl-c{',
        'margin-left:auto!important;margin-right:auto!important;box-sizing:border-box!important;}',
        '#sh-legal-fullpage .shl-ls{justify-content:center!important;flex-wrap:wrap!important;}',
        '}'
    ].join('\n');
    document.head.appendChild(s);

    function markStartPage() {
        if (!window.matchMedia || !window.matchMedia('(max-width:700px)').matches) return;
        var nodes = document.body ? document.body.querySelectorAll('body > div, body > main, body > section') : [];
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i];
            if (!el || !el.textContent) continue;
            if (el.id && (/^(sho|shvc|kf|shg|shs|sho3)/i).test(el.id)) continue;
            var txt = el.textContent;
            if (txt.indexOf('SnapHouse Konfigurator') !== -1 &&
                (txt.indexOf('ÜBER DIESES PROJEKT') !== -1 || txt.indexOf('UNTERSTÜTZUNG') !== -1)) {
                el.classList.add('sh-mobile-start-page');
                break;
            }
            if ((txt.indexOf('Haftungsausschluss') !== -1 || txt.indexOf('Haftung') !== -1 || txt.indexOf('Liability') !== -1) &&
                (txt.indexOf('bestätige') !== -1 || txt.indexOf('akzept') !== -1 || txt.indexOf('gelesen') !== -1 || txt.indexOf('accept') !== -1)) {
                el.classList.add('sh-mobile-legal-page');
                break;
            }
            var tl = txt.toLowerCase();
            if ((txt.indexOf('Datenschutz') !== -1 || tl.indexOf('privacy') !== -1 || tl.indexOf('confidentialit') !== -1) &&
                (txt.indexOf('bestät') !== -1 || txt.indexOf('akzept') !== -1 || txt.indexOf('gelesen') !== -1 || txt.indexOf('accept') !== -1 ||
                 txt.indexOf('verstanden') !== -1 || tl.indexOf('understood') !== -1)) {
                el.classList.add('sh-mobile-legal-page');
                break;
            }
        }
    }
    markStartPage();
    var tries = 0;
    var timer = setInterval(function () {
        tries++;
        markStartPage();
        if (tries > 30 || document.querySelector('.sh-mobile-start-page')) clearInterval(timer);
    }, 150);
})();

// Seitenpanel: Griff per Pointer (Touch + Maus) — falls das UI-Bundle nur mousedown nutzt.
(function () {
    if (typeof document === 'undefined') return;
    function bindPanelDrag() {
        var pn = document.getElementById('sho-panel');
        if (!pn) return;
        var handle = pn.querySelector('.sho-pdrag');
        if (!handle || handle.getAttribute('data-sh-pdrag-bound') === '1') return;
        handle.setAttribute('data-sh-pdrag-bound', '1');
        var el = pn;
        var dragging = false;
        var dx = 0;
        var dy = 0;
        function endDrag() {
            if (!dragging) return;
            dragging = false;
            handle.style.cursor = 'grab';
            el.style.transition = '';
        }
        handle.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            var r = el.getBoundingClientRect();
            dx = e.clientX - r.left;
            dy = e.clientY - r.top;
            dragging = true;
            el.style.transition = 'none';
            handle.style.cursor = 'grabbing';
            try { handle.setPointerCapture(e.pointerId); } catch (eCap) {}
            e.preventDefault();
        });
        handle.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            var nx = Math.max(0, Math.min(e.clientX - dx, innerWidth - el.offsetWidth));
            var ny = Math.max(0, Math.min(e.clientY - dy, innerHeight - el.offsetHeight));
            el.style.left = nx + 'px';
            el.style.top = ny + 'px';
            el.style.right = 'auto';
            el.style.bottom = 'auto';
            if (window.SHO) window.SHO._panelPos = { left: nx + 'px', top: ny + 'px' };
        });
        handle.addEventListener('pointerup', endDrag);
        handle.addEventListener('pointercancel', endDrag);
    }
    function kick() { bindPanelDrag(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kick);
    else kick();
    var tries = 0;
    var iv = setInterval(function () {
        kick();
        tries++;
        if (tries > 80) clearInterval(iv);
    }, 200);
})();

// Startkarten-Watchdog:
// In PlayCanvas Launch können alte Script-Assets noch am Entity hängen, während neue
// Assets zusätzlich geladen werden. Dieser kleine Guard zeigt die zentrale Startkarte
// einmalig, sobald die Szene bereit ist und SH_showFieldLogo verfügbar ist.
(function () {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.SH_START_CARD_WATCHDOG_OFF === true) return;
    if (window._SH_START_CARD_WATCHDOG) return;
    window._SH_START_CARD_WATCHDOG = true;

    var tries = 0;
    var shown = false;
    var timer = setInterval(function () {
        tries++;
        if (shown || document.getElementById('sh-field-logo')) {
            shown = true;
            clearInterval(timer);
            return;
        }
        if (typeof window.SH_showFieldLogo === 'function') {
            try {
                window._SH_WELCOME_LOADED = true;
                window.SH_showFieldLogo();
                shown = true;
                clearInterval(timer);
                console.log('[SH_START] Startkarte angezeigt');
                return;
            } catch(e) {}
        }
        if (tries > 80) clearInterval(timer);
    }, 150);
})();
