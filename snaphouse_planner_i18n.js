/**
 * SnapHouse Grundriss-Editor — UI-Texte DE / EN / FR / ES / PL
 * Nach Laden: SH_plannerApplyLocale('de'|'en'|…) aufrufen (z. B. aus postMessage lang).
 */
(function (g) {
    'use strict';
    var LOC = {
        de: {
            brandTitle: 'Grundriss-Editor',
            t_sel: '▶ Verschieben', t_inner: '— Innenwand', t_del: '🗑 Löschen', t_op: '🪟 Fenster/Tür',
            tip_sel: 'Verschieben (V): Weiße Griffe sitzen auf dem Innenraster (60&nbsp;cm); Außenwand wächst nach außen. ↔ Länge · ↕ Spannweite. Leere Fläche ziehen = Ansicht schieben. Entf = löschen.',
            title_sel: 'Verschieben — Innenmaße und Elemente',
            tip_inner: 'Innenwand (W): Erster Klick Start, zweiter Klick Ende (60-cm-Raster). Shift = orthogonal. Danach Verschieben (V) zum Editieren.',
            tip_del: 'Löscht die markierte Innenwand oder Fenster/Tür (wie Entf). Ohne Markierung: Tab Innenwände, Element wählen.',
            tip_op: 'Fenster &amp; Türen (O): Typ im Seiten-Tab wählen, dann Wand- oder Dachfläche antippen.',
            grid: 'Raster', dims: 'Maße', fit: '⊡ Alles anzeigen', export: '↑ Export', help: '?',
            apply: '✓ Übernehmen &amp; Bauen', tip_grid: '60-cm-Raster ein/aus', tip_dim: 'Bemaßung ein/aus',
            tip_fit: 'Nach manuellem Verschieben oder Zoom: ganzen Grundriss in der Fläche einpassen (Leertaste)',
            tip_fit_short: 'Ansicht einpassen (Leertaste)',
            reset_house: '🗑 Haus löschen',
            tip_reset_house: 'Setzt Außenmaße, Innenwände und Öffnungen auf den Startzustand zurück. Rückgängig: Strg+Z.',
            reset_house_confirm: 'Grundriss wirklich zurücksetzen? Alle Innenwände, Öffnungen und Außenmaße werden auf die Standardwerte gesetzt. Rückgängig: Strg+Z.',
            tip_export: 'Grundriss als JSON', tip_help: 'Kurze Plan-Hilfe', tip_apply: 'Übernimmt Maße, Wände und Öffnungen in den 3D-Konfigurator.',
            undoTip: 'Rückgängig: Strg+Z', redoTip: 'Wiederholen: Strg+Y',
            ft_eg: 'EG', ft_og: 'OG', ft_roof: 'Dach',
            st1: '1 Etage', st2: '2 Etagen', st_del_og: 'OG löschen', title_st1: 'Nur Erdgeschoss planen', title_st2: 'Erdgeschoss + Obergeschoss', title_st_del: 'Obergeschoss leeren und auf eine Etage wechseln',
            compass: 'Norden drehen', hint_default: 'Werkzeug auswählen · Rechtsklick = Abbrechen · Entf = Löschen',
            hint_toggle_tip: 'Kurzhilfe zum aktiven Werkzeug ein- oder ausblenden',
            hint_toggle_title: 'Kurzhilfe',
            sh_title: 'Grundriss', sh_ctx: 'WikiHouse Skylark 250',
            coach: '<b>Navigation:</b> <strong>Haus</strong> = Außenmaße &amp; System · <strong>Innenwände</strong> = Zwischenwände &amp; Stabilität · <strong>Fenster &amp; Türen</strong> = einfügen. Raster 60&nbsp;cm.',
            tab_haus_m: 'Haus', tab_haus_s: 'Maße, System, Dach, Etagen', tab_haus_title: 'Außenmaße, System Skylark, Dach, Etagen, Material',
            tab_plan_m: 'Innenwände', tab_plan_s: 'Zwischenwände · Aussteifung', tab_plan_title: 'Hier zeichnen und bearbeiten Sie Innenwände; Aussteifung prüfen',
            tab_op_m: 'Fenster &amp; Türen', tab_op_s: 'Katalog &amp; platzierte Elemente', tab_op_title: 'Fenster, Türen und Dachfenster aus dem Katalog setzen',
            lbl_material: 'Material', mat_ply: 'Sperrholz', chk_slab: 'EG-Platte aus', chk_expert: 'Experte',
            lbl_sys: 'System &amp; Maße', lbl_system: 'System', lbl_span: 'Spannw. ↕', lbl_len: 'Länge ↔', lbl_roof: 'Dach',
            lbl_slope: 'Gefälle', slope_f: 'Vorne', slope_b: 'Hinten', lbl_pult_og: 'Pult OG', pult_mx: 'M+XL', pult_sl: 'S+L',
            lbl_wh: 'Wandhöhen', lbl_eg: 'EG', lbl_og: '1.OG', pult_wh_hint: 'Pult OG: M+XL / S+L bei kleiner Spannweite.',
            lbl_in_w: 'Innen ↔', lbl_in_d: 'Innen ↕', lbl_wall: 'Wand',
            mc_len: 'Mod. ↔', mc_span: 'Mod. ↕', mc_et: 'Etagen', span_info: 'Spannweite<br>System 250',
            brace: 'Aussteifung', iw_head: 'Innenwände', iw_draw: '+ Wand zeichnen', wall_edit: 'Wand bearbeiten',
            lbl_fromx: 'Von X', lbl_fromy: 'Von Y', lbl_tox: 'Bis X', lbl_toy: 'Bis Y', del_wall: '× Löschen',
            foot_keys: '<kbd>V</kbd>·<kbd>W</kbd>·<kbd>O</kbd> Werkzeuge · <kbd>Leer</kbd> Ansicht fitten · <kbd>Esc</kbd> abbrechen · <kbd>G</kbd> Raster',
            cat_head: 'Katalog — ', cat_ctx_wall: 'Außenwände', cat_ctx_roof: 'Dachfläche', cat_set: 'Gesetzt',
            cat_foot: 'Typ antippen → Wand/Dach anklicken. <kbd>O</kbd> Werkzeug',
            apply_h: '3D bauen', apply_btn: 'Übernehmen &amp; Bauen',
            plan_mb_haus: 'Haus', plan_mb_walls: 'Wände', plan_mb_openings: 'Fenster', plan_mb_build: '3D', plan_mb_panel: 'Panel',
            og_copy: '↑ EG → OG kopieren',
            og_copy_title: '1. OG — aus EG übernehmen:', og_copy_walls: 'Innenwände', og_copy_openings: 'Fenster &amp; Türen', og_copy_btn: 'Übernehmen',
            st_zoom: 'Zoom', st_op: 'Fenster/Türen:',
            exp_title: 'Grundriss exportieren', exp_sub: 'JSON für den SnapHouse Konfigurator', exp_copy: 'Kopieren', exp_dl: 'Download', exp_close: 'Schließen',
            ok_title: 'Grundriss übernommen!', ok_btn: 'OK',
            wel_title: 'Willkommen im SnapHouse-Planer',
            wel_p: 'Sie zeichnen den Grundriss auf dem <strong>60-cm-Innenraster</strong> — genau wie WikiHouse Skylark. Wählen Sie Material, Etagen und Öffnungen; der Konfigurator baut daraus Ihr 3D-Haus. Keine Sorge bei Fehlern: <kbd>Strg</kbd>+<kbd>Z</kbd> macht alles rückgängig.',
            wel_start: 'Plan starten', wel_close: 'Schließen',
            gh_title: 'Plan-Hilfe', gh_sub: 'Kurze Schritte — vom ersten Klick bis zur 3D-Vorschau.',
            gh_close: 'Schließen', gh_draw: 'Innenwand zeichnen',
            gh_s1h: 'Hülle &amp; Etagen', gh_s1p: '<strong>System, Spannweite (↕)</strong> und <strong>Länge (↔, 600-mm-Module)</strong> stellen Sie unter <strong>Haus</strong> ein — wie im Haupt-Konfigurator. <strong>1 Etage / 2 Etagen</strong> links oben; „OG löschen“ leert das Obergeschoss.',
            gh_s2h: 'Material &amp; Sonderfälle', gh_s2p: '<strong>OSB</strong> oder <strong>Sperrholz</strong> entspricht der Auswahl im Haupt-Konfigurator. „EG-Bodenplatte ausblenden“ nutzen Sie bei Garage oder Aufstockung auf eine vorhandene Decke.',
            gh_s3h: 'Räume &amp; Licht', gh_s3p: 'Tab <strong>Innenwände</strong>: Start- und Endpunkt für Zwischenwände. Tab <strong>Fenster &amp; Türen</strong>: Typ wählen, dann Wandfläche antippen. Dach-Tab: Dachfenster (Randabstände).',
            gh_s4h: 'Stabilität', gh_s4p: 'Die grünen Badges zeigen die <strong>Aussteifung</strong>. Bei zwei Etagen ist das EG besonders kritisch — der Editor warnt Sie.',
            gh_s5h: '3D bauen', gh_s5p: '<strong>Übernehmen &amp; Bauen</strong> sendet den Grundriss an den Konfigurator. Export liefert JSON für Archiv oder Support.',
            roof: { saddle: 'Satteldach', flat1: 'Flachdach (10°)', flat: 'Flachdach', flat10: 'Pultdach 10°' },
            tool: { select: 'Verschieben', inner: 'Innenwand', opening: 'Fenster/Tür' },
            hint_tool: {
                select: 'Weiße Griffe = Innenkante auf 60-cm-Raster; Wände nach außen. ↔ Länge · ↕ Spannweite. Innenwand: Endkreise/Mitte ziehen.',
                inner: '0/0 = Innen-West·Süd. Blaue Hilfslinien wie im CAD; Statusleiste zeigt 0/0 live. 1. Klick Start, 2. Ende — Länge, Abstand Außen & Zwischenwände.',
                opening: 'Typ im Katalog antippen, dann Wand- oder Dachfläche klicken (Satteldach: nicht auf den First).'
            },
            face_roof_f: 'Dach vorn', face_roof_b: 'Dach hinten', face_roof: 'Dachfläche',
            coach_hide_slab: '<b>Hinweis:</b> Bodenplatte EG ist ausgeblendet — im 3D-Konfigurator ggf. gleich einstellen.',
            coach_roof: '<b>Dach:</b> Dachfenster auf <strong>{rf}</strong> oder <strong>{rb}</strong> setzen (Satteldach) — <strong>nicht</strong> auf den First klicken. Pult/Flach: eine Dachfläche. Erstes/letztes Modul freilassen.',
            coach_og: '<b>OG:</b> Innenwände neu zeichnen oder EG-Aufteilung kopieren. Öffnungen pro Geschoss separat.',
            coach_inner: '<b>Innenwand:</b> Erster Klick Start, zweiter Klick Ende · <kbd>Shift</kbd> = waagrecht/senkrecht.',
            coach_opening_wall: '<b>Fenster/Tür:</b> Auf die Außenwandfläche tippen — Raster 60&nbsp;cm.',
            coach_opening_cat: '<b>Fenster &amp; Türen:</b> Im Katalog Fenster, Tür oder Dachfenster wählen.',
            coach_tip_2st: '<b>Tipp:</b> Mit <strong>2 Etagen</strong> arbeiten, dann OG löschen, wenn Sie nur das EG behalten wollen.',
            brace_all_ok: 'Alle Wände: Aussteifung OK ✓',
            brace_wall_suffix: '-Wand',
            wall_list_n: 'Wand {n}',
            lbl_slot: 'Slot',
            policy_missing: 'Policy-Datei fehlt (snaphouse_openings_policy_shared.js)',
            span_live_tpl: 'Spannweite ↕ {m} m Innen<br>System Skylark {sys}',
            cat_edge: 'Rand: {n} Slot',
            cat_expert_need: 'Expertenmodus nötig',
            cat_expert_mod: 'Experten-Modul',
            north_lbl: ['Oben', 'Rechts', 'Unten', 'Links'],
            wall_compass: ['N', 'O', 'S', 'W'],
            ok_msg_tpl: 'Span <strong>{span}</strong> · {mod} Mod. Länge (↔) · <strong>{et}</strong> · {mat}{slab}<br><small style="color:#6e6e73">{iw} · {ops}</small>',
            ok_et1: '1 Etage', ok_etn: '{n} Etagen', ok_slab: ' · <span style="color:#c0392b">ohne EG-Bodenplatte</span>',
            ok_iw: '{n} Innenwände EG', ok_ops: '{n} Öffnungen gesetzt', mat_osb: 'OSB', mat_ply: 'Sperrholz'
        },
        en: {
            brandTitle: 'Floor plan editor',
            t_sel: '▶ Move', t_inner: '— Partition', t_del: '🗑 Delete', t_op: '🪟 Window/Door',
            tip_sel: 'Move (V): Handles sit on the 60&nbsp;cm interior grid; outer wall grows outward. ↔ Length · ↕ Span. Drag empty space = pan. Del = delete.',
            title_sel: 'Move — interior dimensions and elements',
            tip_inner: 'Partition (W): First click start, second click end (60&nbsp;cm grid). Shift = orthogonal. Then Move (V) to edit.',
            tip_del: 'Deletes selected partition or window/door (like Del). With nothing selected: Inner walls tab, pick an element.',
            tip_op: 'Windows &amp; doors (O): Pick type in sidebar, then click wall or roof face.',
            grid: 'Grid', dims: 'Dims', fit: '⊡ Fit all', export: '↑ Export', help: '?',
            apply: '✓ Apply &amp; build 3D', tip_grid: 'Toggle 60&nbsp;cm grid', tip_dim: 'Toggle dimensions',
            tip_fit: 'After panning or zooming: fit the whole plan in view (Space)',
            tip_fit_short: 'Fit plan in view (Space)',
            reset_house: '🗑 Reset house',
            tip_reset_house: 'Resets outer size, partitions and openings to defaults. Undo: Ctrl+Z.',
            reset_house_confirm: 'Reset the floor plan? All partitions, openings and outer dimensions will revert to defaults. Undo: Ctrl+Z.',
            tip_export: 'Floor plan as JSON', tip_help: 'Short planning help', tip_apply: 'Sends dimensions, walls and openings to the 3D configurator.',
            undoTip: 'Undo: Ctrl+Z', redoTip: 'Redo: Ctrl+Y',
            ft_eg: 'GF', ft_og: '1F', ft_roof: 'Roof',
            st1: '1 storey', st2: '2 storeys', st_del_og: 'Clear 1F',
            title_st1: 'Ground floor only', title_st2: 'Ground + first floor', title_st_del: 'Clear upper floor and switch to one storey',
            compass: 'Rotate north', hint_default: 'Pick a tool · Right-click = cancel · Del = delete',
            hint_toggle_tip: 'Show or hide short help for the active tool',
            hint_toggle_title: 'Help',
            sh_title: 'Floor plan', sh_ctx: 'WikiHouse Skylark 250',
            coach: '<b>Navigation:</b> <strong>House</strong> = outer size &amp; system · <strong>Partitions</strong> = inner walls &amp; bracing · <strong>Openings</strong> = place windows/doors. 60&nbsp;cm grid.',
            tab_haus_m: 'House', tab_haus_s: 'Size, system, roof, storeys', tab_haus_title: 'Outer dimensions, Skylark system, roof, storeys, material',
            tab_plan_m: 'Partitions', tab_plan_s: 'Inner walls · bracing', tab_plan_title: 'Draw and edit partitions; check bracing',
            tab_op_m: 'Windows &amp; doors', tab_op_s: 'Catalogue &amp; placed items', tab_op_title: 'Place windows, doors and skylights from the catalogue',
            lbl_material: 'Material', mat_ply: 'Plywood', chk_slab: 'Hide GF slab', chk_expert: 'Expert',
            lbl_sys: 'System &amp; size', lbl_system: 'System', lbl_span: 'Span ↕', lbl_len: 'Length ↔', lbl_roof: 'Roof',
            lbl_slope: 'Slope', slope_f: 'Front', slope_b: 'Back', lbl_pult_og: 'Mono-pitch 1F', pult_mx: 'M+XL', pult_sl: 'S+L',
            lbl_wh: 'Wall heights', lbl_eg: 'GF', lbl_og: '1F', pult_wh_hint: 'Mono-pitch 1F: M+XL / S+L on small span.',
            lbl_in_w: 'Int. ↔', lbl_in_d: 'Int. ↕', lbl_wall: 'Wall',
            mc_len: 'Mod. ↔', mc_span: 'Mod. ↕', mc_et: 'Storeys', span_info: 'Span<br>System 250',
            brace: 'Bracing', iw_head: 'Inner walls', iw_draw: '+ Draw wall', wall_edit: 'Edit wall',
            lbl_fromx: 'From X', lbl_fromy: 'From Y', lbl_tox: 'To X', lbl_toy: 'To Y', del_wall: '× Delete',
            foot_keys: '<kbd>V</kbd>·<kbd>W</kbd>·<kbd>O</kbd> tools · <kbd>Space</kbd> fit view · <kbd>Esc</kbd> cancel · <kbd>G</kbd> grid',
            cat_head: 'Catalogue — ', cat_ctx_wall: 'Outer walls', cat_ctx_roof: 'Roof', cat_set: 'Placed',
            cat_foot: 'Tap type → click wall/roof. <kbd>O</kbd> tool',
            apply_h: 'Build 3D', apply_btn: 'Apply &amp; build 3D',
            plan_mb_haus: 'House', plan_mb_walls: 'Walls', plan_mb_openings: 'Openings', plan_mb_build: '3D', plan_mb_panel: 'Panel',
            og_copy: '↑ Copy GF → 1F',
            og_copy_title: '1st floor — copy from ground floor:', og_copy_walls: 'Partitions', og_copy_openings: 'Windows &amp; doors', og_copy_btn: 'Apply',
            st_zoom: 'Zoom', st_op: 'Openings:',
            exp_title: 'Export floor plan', exp_sub: 'JSON for SnapHouse configurator', exp_copy: 'Copy', exp_dl: 'Download', exp_close: 'Close',
            ok_title: 'Floor plan applied!', ok_btn: 'OK',
            wel_title: 'Welcome to SnapHouse planner',
            wel_p: 'You draw on the <strong>60&nbsp;cm interior grid</strong> — like WikiHouse Skylark. Choose material, storeys and openings; the configurator builds your 3D house. Mistakes: <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes.',
            wel_start: 'Start planning', wel_close: 'Close',
            gh_title: 'Planning help', gh_sub: 'Short steps — from first click to 3D preview.',
            gh_close: 'Close', gh_draw: 'Draw partition',
            gh_s1h: 'Shell &amp; storeys', gh_s1p: 'Set <strong>system, span (↕)</strong> and <strong>length (↔, 600&nbsp;mm modules)</strong> under <strong>House</strong> — like the main configurator. <strong>1 / 2 storeys</strong> top left; “Clear 1F” empties the upper floor.',
            gh_s2h: 'Material &amp; special cases', gh_s2p: '<strong>OSB</strong> or <strong>plywood</strong> matches the main configurator. “Hide GF slab” for garage or build-on-deck cases.',
            gh_s3h: 'Rooms &amp; light', gh_s3p: '<strong>Partitions</strong> tab: wall start/end. <strong>Openings</strong> tab: pick type, tap wall. <strong>Roof</strong> tab: skylights (setbacks).',
            gh_s4h: 'Stability', gh_s4p: 'Green badges show <strong>bracing</strong>. With two storeys the ground floor is critical — the editor warns you.',
            gh_s5h: 'Build 3D', gh_s5p: '<strong>Apply &amp; build 3D</strong> sends the plan to the configurator. Export gives JSON for archive or support.',
            roof: { saddle: 'Gable roof', flat1: 'Flat roof (10°)', flat: 'Flat roof', flat10: 'Mono-pitch 10°' },
            tool: { select: 'Move', inner: 'Partition', opening: 'Window/Door' },
            hint_tool: {
                select: 'White handles = inner edge on 60&nbsp;cm grid; walls outward. ↔ Length · ↕ Span. Partition: drag end circles/centre.',
                inner: '0/0 = inner W·S. Blue guides like CAD; status bar shows live coords. 1st click start, 2nd end.',
                opening: 'Pick type in catalogue, then wall or roof (gable: not on the ridge).'
            },
            face_roof_f: 'Roof front', face_roof_b: 'Roof back', face_roof: 'Roof plane',
            coach_hide_slab: '<b>Note:</b> GF slab is hidden — set the same in the 3D configurator if needed.',
            coach_roof: '<b>Roof:</b> Place skylights on <strong>{rf}</strong> or <strong>{rb}</strong> (gable) — <strong>not</strong> on the ridge. Mono/flat: one roof plane. Leave first/last module free.',
            coach_og: '<b>1F:</b> Draw partitions again or copy GF layout. Openings are per floor.',
            coach_inner: '<b>Partition:</b> First click start, second click end · <kbd>Shift</kbd> = horizontal/vertical.',
            coach_opening_wall: '<b>Opening:</b> Tap the outer wall face — 60&nbsp;cm grid.',
            coach_opening_cat: '<b>Windows &amp; doors:</b> Pick type in the catalogue.',
            coach_tip_2st: '<b>Tip:</b> Use <strong>2 storeys</strong>, then clear 1F if you only need the GF.',
            brace_all_ok: 'All walls: bracing OK ✓',
            brace_wall_suffix: ' wall',
            wall_list_n: 'Wall {n}',
            lbl_slot: 'Slot',
            policy_missing: 'Policy file missing (snaphouse_openings_policy_shared.js)',
            span_live_tpl: 'Span ↕ {m} m interior<br>Skylark system {sys}',
            cat_edge: 'Edge: {n} slot',
            cat_expert_need: 'Expert mode required',
            cat_expert_mod: 'Expert item',
            north_lbl: ['Top', 'Right', 'Bottom', 'Left'],
            wall_compass: ['N', 'E', 'S', 'W'],
            ok_msg_tpl: 'Span <strong>{span}</strong> · {mod} modules length (↔) · <strong>{et}</strong> · {mat}{slab}<br><small style="color:#6e6e73">{iw} · {ops}</small>',
            ok_et1: '1 storey', ok_etn: '{n} storeys', ok_slab: ' · <span style="color:#c0392b">no GF slab</span>',
            ok_iw: '{n} GF partitions', ok_ops: '{n} openings placed', mat_osb: 'OSB', mat_ply: 'Plywood'
        },
        fr: {
            brandTitle: 'Éditeur de plan',
            t_sel: '▶ Déplacer', t_inner: '— Cloison', t_del: '🗑 Suppr.', t_op: '🪟 Fenêtre/Porte',
            tip_sel: 'Déplacer (V) : poignées sur grille 60&nbsp;cm intérieure; mur extérieur vers l’extérieur. ↔ Longueur · ↕ Portée. Glisser le vide = panoramique. Suppr = effacer.',
            title_sel: 'Déplacer — cotes intérieures et éléments',
            tip_inner: 'Cloison (W) : 1er clic début, 2e fin (grille 60&nbsp;cm). Maj = orthogonal. Puis Déplacer (V) pour éditer.',
            tip_del: 'Supprime cloison ou ouverture sélectionnée (comme Suppr). Sinon : onglet Cloisons, choisir un élément.',
            tip_op: 'Fenêtres &amp; portes (O) : type dans le panneau, puis clic sur mur ou toit.',
            grid: 'Grille', dims: 'Cotes', fit: '⊡ Tout voir', export: '↑ Export', help: '?',
            apply: '✓ Appliquer &amp; construire 3D', tip_grid: 'Grille 60&nbsp;cm on/off', tip_dim: 'Cotes on/off',
            tip_fit: 'Après déplacement ou zoom : voir tout le plan dans la fenêtre (Espace)',
            tip_fit_short: 'Ajuster la vue (Espace)',
            reset_house: '🗑 Effacer maison',
            tip_reset_house: 'Réinitialise dimensions, cloisons et ouvertures. Annuler : Ctrl+Z.',
            reset_house_confirm: 'Réinitialiser le plan ? Cloisons, ouvertures et dimensions extérieures reviennent aux valeurs par défaut. Annuler : Ctrl+Z.',
            tip_export: 'Plan en JSON', tip_help: 'Aide courte', tip_apply: 'Envoie cotes, murs et ouvertures au configurateur 3D.',
            undoTip: 'Annuler : Ctrl+Z', redoTip: 'Rétablir : Ctrl+Y',
            ft_eg: 'RDC', ft_og: 'Étage', ft_roof: 'Toit',
            st1: '1 niveau', st2: '2 niveaux', st_del_og: 'Vider étage',
            title_st1: 'Rez-de-chaussée seul', title_st2: 'RDC + étage', title_st_del: 'Vider l’étage et revenir à 1 niveau',
            compass: 'Tourner le nord', hint_default: 'Choisir un outil · Clic droit = annuler · Suppr = effacer',
            hint_toggle_tip: 'Afficher ou masquer l’aide courte pour l’outil actif',
            hint_toggle_title: 'Aide',
            sh_title: 'Plan', sh_ctx: 'WikiHouse Skylark 250',
            coach: '<b>Navigation :</b> <strong>Maison</strong> = dimensions &amp; système · <strong>Cloisons</strong> = murs intérieurs &amp; contreventement · <strong>Ouvertures</strong>. Grille 60&nbsp;cm.',
            tab_haus_m: 'Maison', tab_haus_s: 'Cotes, système, toit, niveaux', tab_haus_title: 'Dimensions extérieures, Skylark, toit, matériau',
            tab_plan_m: 'Cloisons', tab_plan_s: 'Murs intérieurs · contreventement', tab_plan_title: 'Dessiner et éditer les cloisons',
            tab_op_m: 'Fenêtres &amp; portes', tab_op_s: 'Catalogue &amp; placés', tab_op_title: 'Placer fenêtres, portes, lucarnes',
            lbl_material: 'Matériau', mat_ply: 'Contreplaqué', chk_slab: 'Sans dalle RDC', chk_expert: 'Expert',
            lbl_sys: 'Système &amp; cotes', lbl_system: 'Système', lbl_span: 'Portée ↕', lbl_len: 'Longueur ↔', lbl_roof: 'Toit',
            lbl_slope: 'Pente', slope_f: 'Avant', slope_b: 'Arrière', lbl_pult_og: 'Pignon 1er', pult_mx: 'M+XL', pult_sl: 'S+L',
            lbl_wh: 'Hauteurs mur', lbl_eg: 'RDC', lbl_og: '1er', pult_wh_hint: 'Pignon : M+XL / S+L petite portée.',
            lbl_in_w: 'Int. ↔', lbl_in_d: 'Int. ↕', lbl_wall: 'Mur',
            mc_len: 'Mod. ↔', mc_span: 'Mod. ↕', mc_et: 'Niveaux', span_info: 'Portée<br>Système 250',
            brace: 'Contreventement', iw_head: 'Murs intérieurs', iw_draw: '+ Tracer mur', wall_edit: 'Éditer mur',
            lbl_fromx: 'De X', lbl_fromy: 'De Y', lbl_tox: 'À X', lbl_toy: 'À Y', del_wall: '× Suppr.',
            foot_keys: '<kbd>V</kbd>·<kbd>W</kbd>·<kbd>O</kbd> outils · <kbd>Espace</kbd> cadrer · <kbd>Échap</kbd> annuler · <kbd>G</kbd> grille',
            cat_head: 'Catalogue — ', cat_ctx_wall: 'Murs extérieurs', cat_ctx_roof: 'Toit', cat_set: 'Placés',
            cat_foot: 'Type puis mur/toit. <kbd>O</kbd>',
            apply_h: 'Construire 3D', apply_btn: 'Appliquer &amp; construire 3D',
            plan_mb_haus: 'Maison', plan_mb_walls: 'Cloisons', plan_mb_openings: 'Ouvert.', plan_mb_build: '3D', plan_mb_panel: 'Panneau',
            og_copy: '↑ Copier RDC → étage',
            og_copy_title: '1er étage — copier depuis le rez-de-chaussée :', og_copy_walls: 'Cloisons', og_copy_openings: 'Fenêtres &amp; portes', og_copy_btn: 'Appliquer',
            st_zoom: 'Zoom', st_op: 'Ouvertures :',
            exp_title: 'Exporter le plan', exp_sub: 'JSON pour SnapHouse', exp_copy: 'Copier', exp_dl: 'Télécharger', exp_close: 'Fermer',
            ok_title: 'Plan appliqué !', ok_btn: 'OK',
            wel_title: 'Bienvenue dans le planificateur SnapHouse',
            wel_p: 'Vous dessinez sur la <strong>grille intérieure 60&nbsp;cm</strong> — comme WikiHouse Skylark. Matériau, niveaux et ouvertures ; le configurateur construit la maison 3D. <kbd>Ctrl</kbd>+<kbd>Z</kbd> annule.',
            wel_start: 'Commencer', wel_close: 'Fermer',
            gh_title: 'Aide plan', gh_sub: 'Étapes courtes jusqu’à l’aperçu 3D.',
            gh_close: 'Fermer', gh_draw: 'Tracer cloison',
            gh_s1h: 'Enveloppe &amp; niveaux', gh_s1p: '<strong>Système, portée (↕), longueur (↔)</strong> sous <strong>Maison</strong>. <strong>1 / 2 niveaux</strong> en haut à gauche.',
            gh_s2h: 'Matériau', gh_s2p: '<strong>OSB</strong> ou <strong>contreplaqué</strong>. Option sans dalle RDC.',
            gh_s3h: 'Pièces &amp; lumière', gh_s3p: 'Onglets <strong>Cloisons</strong> et <strong>Ouvertures</strong>. Onglet <strong>Toit</strong> : lucarnes.',
            gh_s4h: 'Stabilité', gh_s4p: 'Badges verts = <strong>contreventement</strong>. Deux niveaux : RDC critique.',
            gh_s5h: 'Construire 3D', gh_s5p: '<strong>Appliquer &amp; construire 3D</strong> envoie au configurateur. Export JSON.',
            roof: { saddle: 'Toit à deux pans', flat1: 'Toit plat (10°)', flat: 'Toit plat', flat10: 'Toit monopente 10°' },
            tool: { select: 'Déplacer', inner: 'Cloison', opening: 'Fen./Porte' },
            hint_tool: {
                select: 'Poignées blanches = grille 60&nbsp;cm; murs vers l’extérieur.',
                inner: '1er clic début, 2e fin — longueur et écartements.',
                opening: 'Type puis mur ou toit (deux pans : pas sur le faîtage).'
            },
            face_roof_f: 'Toit avant', face_roof_b: 'Toit arrière', face_roof: 'Plan de toit',
            coach_hide_slab: '<b>Remarque :</b> dalle RDC masquée — réglez pareil dans le configurateur 3D si besoin.',
            coach_roof: '<b>Toit :</b> lucarnes sur <strong>{rf}</strong> ou <strong>{rb}</strong> (deux pans) — <strong>pas</strong> sur le faîtage. Monopente/plat : une surface. Laisser 1er/dernier module libre.',
            coach_og: '<b>Étage :</b> redessiner les cloisons ou copier le RDC. Ouvertures par niveau.',
            coach_inner: '<b>Cloison :</b> 1er clic début, 2e fin · <kbd>Maj</kbd> = horizontal/vertical.',
            coach_opening_wall: '<b>Ouverture :</b> toucher la façade extérieure — grille 60&nbsp;cm.',
            coach_opening_cat: '<b>Fenêtres &amp; portes :</b> choisir le type dans le catalogue.',
            coach_tip_2st: '<b>Astuce :</b> <strong>2 niveaux</strong>, puis vider l’étage si vous ne gardez que le RDC.',
            brace_all_ok: 'Tous les murs : contreventement OK ✓',
            brace_wall_suffix: ' mur',
            wall_list_n: 'Mur {n}',
            lbl_slot: 'Slot',
            policy_missing: 'Fichier policy manquant (snaphouse_openings_policy_shared.js)',
            span_live_tpl: 'Portée ↕ {m} m intérieur<br>Système Skylark {sys}',
            cat_edge: 'Bord : {n} slot',
            cat_expert_need: 'Mode expert requis',
            cat_expert_mod: 'Module expert',
            north_lbl: ['Haut', 'Droite', 'Bas', 'Gauche'],
            ok_msg_tpl: 'Portée <strong>{span}</strong> · {mod} mod. longueur (↔) · <strong>{et}</strong> · {mat}{slab}<br><small style="color:#6e6e73">{iw} · {ops}</small>',
            ok_et1: '1 niveau', ok_etn: '{n} niveaux', ok_slab: ' · <span style="color:#c0392b">sans dalle RDC</span>',
            ok_iw: '{n} cloisons RDC', ok_ops: '{n} ouvertures', mat_osb: 'OSB', mat_ply: 'Contreplaqué'
        },
        es: {
            brandTitle: 'Editor de planta',
            t_sel: '▶ Mover', t_inner: '— Tabique', t_del: '🗑 Borrar', t_op: '🪟 Vent./Puerta',
            tip_sel: 'Mover (V): manijas en rejilla 60&nbsp;cm interior; muro exterior crece hacia fuera. ↔ Longitud · ↕ Luz. Arrastrar vacío = panorámica. Supr = borrar.',
            title_sel: 'Mover — medidas interiores y elementos',
            tip_inner: 'Tabique (W): primer clic inicio, segundo fin (rejilla 60&nbsp;cm). Mayús = ortogonal. Luego Mover (V) para editar.',
            tip_del: 'Borra tabique u hueco seleccionado (como Supr). Si no hay selección: pestaña Tabiques.',
            tip_op: 'Ventanas y puertas (O): tipo en panel, luego muro o cubierta.',
            grid: 'Rejilla', dims: 'Cotas', fit: '⊡ Ver todo', export: '↑ Exportar', help: '?',
            apply: '✓ Aplicar y construir 3D', tip_grid: 'Rejilla 60&nbsp;cm', tip_dim: 'Cotas',
            tip_fit: 'Tras mover o ampliar: encajar toda la planta en la vista (Espacio)',
            tip_fit_short: 'Ajustar vista (Espacio)',
            reset_house: '🗑 Borrar casa',
            tip_reset_house: 'Restablece medidas exteriores, tabiques y huecos. Deshacer: Ctrl+Z.',
            reset_house_confirm: '¿Restablecer la planta? Se perderán tabiques, huecos y medidas exteriores personalizadas. Deshacer: Ctrl+Z.',
            tip_export: 'Planta JSON', tip_help: 'Ayuda breve', tip_apply: 'Envía medidas, muros y huecos al configurador 3D.',
            undoTip: 'Deshacer: Ctrl+Z', redoTip: 'Rehacer: Ctrl+Y',
            ft_eg: 'PB', ft_og: 'P1', ft_roof: 'Cubierta',
            st1: '1 planta', st2: '2 plantas', st_del_og: 'Borrar P1',
            title_st1: 'Solo planta baja', title_st2: 'Baja + primera', title_st_del: 'Vaciar superior y una planta',
            compass: 'Girar norte', hint_default: 'Elija herramienta · Clic der. = cancelar · Supr = borrar',
            hint_toggle_tip: 'Mostrar u ocultar ayuda breve para la herramienta activa',
            hint_toggle_title: 'Ayuda',
            sh_title: 'Planta', sh_ctx: 'WikiHouse Skylark 250',
            coach: '<b>Navegación:</b> <strong>Casa</strong> = tamaño y sistema · <strong>Tabiques</strong> = muros y arriostramiento · <strong>Huecos</strong>. Rejilla 60&nbsp;cm.',
            tab_haus_m: 'Casa', tab_haus_s: 'Medidas, sistema, cubierta, plantas', tab_haus_title: 'Dimensiones exteriores, Skylark, cubierta, material',
            tab_plan_m: 'Tabiques', tab_plan_s: 'Muros interiores · arriostramiento', tab_plan_title: 'Dibujar tabiques; comprobar arriostramiento',
            tab_op_m: 'Ventanas y puertas', tab_op_s: 'Catálogo y colocados', tab_op_title: 'Colocar ventanas, puertas, lucernarios',
            lbl_material: 'Material', mat_ply: 'Contrachapado', chk_slab: 'Sin losa PB', chk_expert: 'Experto',
            lbl_sys: 'Sistema y medidas', lbl_system: 'Sistema', lbl_span: 'Luz ↕', lbl_len: 'Longitud ↔', lbl_roof: 'Cubierta',
            lbl_slope: 'Pendiente', slope_f: 'Delante', slope_b: 'Detrás', lbl_pult_og: 'Cubierta 1ª', pult_mx: 'M+XL', pult_sl: 'S+L',
            lbl_wh: 'Alturas muro', lbl_eg: 'PB', lbl_og: 'P1', pult_wh_hint: 'Cubierta: M+XL / S+L en luz pequeña.',
            lbl_in_w: 'Int. ↔', lbl_in_d: 'Int. ↕', lbl_wall: 'Muro',
            mc_len: 'Mod. ↔', mc_span: 'Mod. ↕', mc_et: 'Plantas', span_info: 'Luz<br>Sistema 250',
            brace: 'Arriostramiento', iw_head: 'Muros interiores', iw_draw: '+ Dibujar muro', wall_edit: 'Editar muro',
            lbl_fromx: 'Desde X', lbl_fromy: 'Desde Y', lbl_tox: 'Hasta X', lbl_toy: 'Hasta Y', del_wall: '× Borrar',
            foot_keys: '<kbd>V</kbd>·<kbd>W</kbd>·<kbd>O</kbd> herram. · <kbd>Espacio</kbd> encajar · <kbd>Esc</kbd> cancelar · <kbd>G</kbd> rejilla',
            cat_head: 'Catálogo — ', cat_ctx_wall: 'Muros exterior', cat_ctx_roof: 'Cubierta', cat_set: 'Colocados',
            cat_foot: 'Tipo → muro/cubierta. <kbd>O</kbd>',
            apply_h: 'Construir 3D', apply_btn: 'Aplicar y construir 3D',
            plan_mb_haus: 'Casa', plan_mb_walls: 'Tabiques', plan_mb_openings: 'Huecos', plan_mb_build: '3D', plan_mb_panel: 'Panel',
            og_copy: '↑ Copiar PB → P1',
            og_copy_title: 'Piso superior — copiar desde la planta baja:', og_copy_walls: 'Tabiques', og_copy_openings: 'Ventanas y puertas', og_copy_btn: 'Aplicar',
            st_zoom: 'Zoom', st_op: 'Huecos:',
            exp_title: 'Exportar planta', exp_sub: 'JSON para SnapHouse', exp_copy: 'Copiar', exp_dl: 'Descargar', exp_close: 'Cerrar',
            ok_title: '¡Planta aplicada!', ok_btn: 'OK',
            wel_title: 'Bienvenido al planificador SnapHouse',
            wel_p: 'Dibuja en la <strong>rejilla interior 60&nbsp;cm</strong> — como WikiHouse Skylark. Material, plantas y huecos; el configurador construye la casa 3D. <kbd>Ctrl</kbd>+<kbd>Z</kbd> deshace.',
            wel_start: 'Empezar', wel_close: 'Cerrar',
            gh_title: 'Ayuda', gh_sub: 'Pasos hasta la vista 3D.',
            gh_close: 'Cerrar', gh_draw: 'Dibujar tabique',
            gh_s1h: 'Envolvente y plantas', gh_s1p: '<strong>Sistema, luz (↕), longitud (↔)</strong> en <strong>Casa</strong>.',
            gh_s2h: 'Material', gh_s2p: '<strong>OSB</strong> o <strong>contrachapado</strong>. Sin losa PB si aplica.',
            gh_s3h: 'Espacios', gh_s3p: 'Pestañas <strong>Tabiques</strong> y <strong>Huecos</strong>. <strong>Cubierta</strong>: lucernarios.',
            gh_s4h: 'Estabilidad', gh_s4p: 'Verde = <strong>arriostramiento</strong>. Dos plantas: PB crítica.',
            gh_s5h: 'Construir 3D', gh_s5p: '<strong>Aplicar y construir 3D</strong> envía al configurador. Export JSON.',
            roof: { saddle: 'Cubierta a dos aguas', flat1: 'Cubierta plana (10°)', flat: 'Cubierta plana', flat10: 'Cubierta inclinada 10°' },
            tool: { select: 'Mover', inner: 'Tabique', opening: 'Vent./Puerta' },
            hint_tool: {
                select: 'Manijas blancas = rejilla 60&nbsp;cm; muros hacia fuera.',
                inner: 'Clic inicio y fin — longitud y separaciones.',
                opening: 'Tipo y luego muro o cubierta (no en la cumbrera).'
            },
            face_roof_f: 'Cubierta delantera', face_roof_b: 'Cubierta trasera', face_roof: 'Plano cubierta',
            coach_hide_slab: '<b>Nota:</b> losa PB oculta — igual en el configurador 3D si aplica.',
            coach_roof: '<b>Cubierta:</b> lucernarios en <strong>{rf}</strong> o <strong>{rb}</strong> (dos aguas) — <strong>no</strong> en la cumbrera. Inclinada/plana: una superficie. Dejar libre primer/último módulo.',
            coach_og: '<b>P1:</b> redibujar tabiques o copiar PB. Huecos por planta.',
            coach_inner: '<b>Tabique:</b> primer clic inicio, segundo fin · <kbd>Mayús</kbd> = horizontal/vertical.',
            coach_opening_wall: '<b>Hueco:</b> tocar la fachada exterior — rejilla 60&nbsp;cm.',
            coach_opening_cat: '<b>Ventanas y puertas:</b> elegir tipo en el catálogo.',
            coach_tip_2st: '<b>Consejo:</b> <strong>2 plantas</strong> y luego borrar P1 si solo necesita PB.',
            brace_all_ok: 'Todos los muros: arriostramiento OK ✓',
            brace_wall_suffix: ' muro',
            wall_list_n: 'Muro {n}',
            lbl_slot: 'Slot',
            policy_missing: 'Falta el archivo policy (snaphouse_openings_policy_shared.js)',
            span_live_tpl: 'Luz ↕ {m} m interior<br>Sistema Skylark {sys}',
            cat_edge: 'Borde: {n} slot',
            cat_expert_need: 'Modo experto necesario',
            cat_expert_mod: 'Módulo experto',
            north_lbl: ['Arriba', 'Derecha', 'Abajo', 'Izquierda'],
            wall_compass: ['N', 'E', 'S', 'O'],
            ok_msg_tpl: 'Luz <strong>{span}</strong> · {mod} mód. longitud (↔) · <strong>{et}</strong> · {mat}{slab}<br><small style="color:#6e6e73">{iw} · {ops}</small>',
            ok_et1: '1 planta', ok_etn: '{n} plantas', ok_slab: ' · <span style="color:#c0392b">sin losa PB</span>',
            ok_iw: '{n} tabiques PB', ok_ops: '{n} huecos', mat_osb: 'OSB', mat_ply: 'Contrachapado'
        },
        pl: {
            brandTitle: 'Edytor rzutu',
            t_sel: '▶ Przesuń', t_inner: '— Ściana działowa', t_del: '🗑 Usuń', t_op: '🪟 Okno/Drzwi',
            tip_sel: 'Przesuwanie (V): uchwyty na siatce 60&nbsp;cm od wewnątrz; ściana zewnętrzna rośnie na zewnątrz. ↔ Długość · ↕ Rozpiętość. Pusty obszar = przesuwanie widoku. Del = usuń.',
            title_sel: 'Przesuń — wymiary wewnętrzne i elementy',
            tip_inner: 'Ściana działowa (W): pierwszy klik start, drugi koniec (siatka 60&nbsp;cm). Shift = prostopadle. Potem Przesuń (V) do edycji.',
            tip_del: 'Usuwa zaznaczoną ścianę działową lub otwór (jak Del). Bez zaznaczenia: zakładka Ściany wewnętrzne.',
            tip_op: 'Okna i drzwi (O): typ w panelu, potem klik ściany lub dachu.',
            grid: 'Siatka', dims: 'Wymiary', fit: '⊡ Pokaż wszystko', export: '↑ Eksport', help: '?',
            apply: '✓ Zastosuj i zbuduj 3D', tip_grid: 'Siatka 60&nbsp;cm wł./wył.', tip_dim: 'Wymiary wł./wył.',
            tip_fit: 'Po przesunięciu lub zoomie: dopasuj cały rzut do widoku (Spacja)',
            tip_fit_short: 'Dopasuj widok (Spacja)',
            reset_house: '🗑 Usuń dom',
            tip_reset_house: 'Przywraca domyślne wymiary, ściany i otwory. Cofnij: Ctrl+Z.',
            reset_house_confirm: 'Zresetować rzut? Wszystkie ściany działowe, otwory i wymiary zewnętrzne wrócą do startu. Cofnij: Ctrl+Z.',
            tip_export: 'Rzut jako JSON', tip_help: 'Krótka pomoc', tip_apply: 'Wysyła wymiary, ściany i otwory do konfiguratora 3D.',
            undoTip: 'Cofnij: Ctrl+Z', redoTip: 'Ponów: Ctrl+Y',
            ft_eg: 'P0', ft_og: 'P1', ft_roof: 'Dach',
            st1: '1 kondygnacja', st2: '2 kondygnacje', st_del_og: 'Wyczyść P1',
            title_st1: 'Tylko parter', title_st2: 'Parter + piętro', title_st_del: 'Opróżnij górę i zostań przy 1 kondygnacji',
            compass: 'Obrót północy', hint_default: 'Wybierz narzędzie · Prawy klik = anuluj · Del = usuń',
            hint_toggle_tip: 'Pokaż lub ukryj krótką pomoc dla aktywnego narzędzia',
            hint_toggle_title: 'Pomoc',
            sh_title: 'Rzut', sh_ctx: 'WikiHouse Skylark 250',
            coach: '<b>Nawigacja:</b> <strong>Dom</strong> = wymiary i system · <strong>Ściany działowe</strong> i stateczność · <strong>Otwory</strong>. Siatka 60&nbsp;cm.',
            tab_haus_m: 'Dom', tab_haus_s: 'Wymiary, system, dach, kondygnacje', tab_haus_title: 'Wymiary zewnętrzne, Skylark, dach, materiał',
            tab_plan_m: 'Ściany wewn.', tab_plan_s: 'Ściany działowe · stateczność', tab_plan_title: 'Rysuj i edytuj ściany działowe',
            tab_op_m: 'Okna i drzwi', tab_op_s: 'Katalog i umieszczone', tab_op_title: 'Okna, drzwi, okna dachowe',
            lbl_material: 'Materiał', mat_ply: 'Sklejka', chk_slab: 'Bez stropu P0', chk_expert: 'Ekspert',
            lbl_sys: 'System i wymiary', lbl_system: 'System', lbl_span: 'Rozp. ↕', lbl_len: 'Długość ↔', lbl_roof: 'Dach',
            lbl_slope: 'Spadek', slope_f: 'Przód', slope_b: 'Tył', lbl_pult_og: 'Pult P1', pult_mx: 'M+XL', pult_sl: 'S+L',
            lbl_wh: 'Wysokości ścian', lbl_eg: 'P0', lbl_og: 'P1', pult_wh_hint: 'Pult P1: M+XL / S+L przy małej rozpiętości.',
            lbl_in_w: 'Wew. ↔', lbl_in_d: 'Wew. ↕', lbl_wall: 'Ściana',
            mc_len: 'Mod. ↔', mc_span: 'Mod. ↕', mc_et: 'Kondygn.', span_info: 'Rozpiętość<br>System 250',
            brace: 'Stateczność', iw_head: 'Ściany wewnętrzne', iw_draw: '+ Rysuj ścianę', wall_edit: 'Edytuj ścianę',
            lbl_fromx: 'Od X', lbl_fromy: 'Od Y', lbl_tox: 'Do X', lbl_toy: 'Do Y', del_wall: '× Usuń',
            foot_keys: '<kbd>V</kbd>·<kbd>W</kbd>·<kbd>O</kbd> narz. · <kbd>Spacja</kbd> dopasuj widok · <kbd>Esc</kbd> anuluj · <kbd>G</kbd> siatka',
            cat_head: 'Katalog — ', cat_ctx_wall: 'Ściany zewn.', cat_ctx_roof: 'Dach', cat_set: 'Umieszczone',
            cat_foot: 'Typ → ściana/dach. <kbd>O</kbd>',
            apply_h: 'Buduj 3D', apply_btn: 'Zastosuj i zbuduj 3D',
            plan_mb_haus: 'Dom', plan_mb_walls: 'Ściany', plan_mb_openings: 'Okna', plan_mb_build: '3D', plan_mb_panel: 'Panel',
            og_copy: '↑ Kopiuj P0 → P1',
            og_copy_title: 'Piętro — skopiuj z parteru:', og_copy_walls: 'Ściany wewnętrzne', og_copy_openings: 'Okna i drzwi', og_copy_btn: 'Zastosuj',
            st_zoom: 'Powiększenie', st_op: 'Otwory:',
            exp_title: 'Eksport rzutu', exp_sub: 'JSON dla SnapHouse', exp_copy: 'Kopiuj', exp_dl: 'Pobierz', exp_close: 'Zamknij',
            ok_title: 'Rzut zastosowany!', ok_btn: 'OK',
            wel_title: 'Witamy w planerze SnapHouse',
            wel_p: 'Rysujesz na <strong>siatce wewnętrznej 60&nbsp;cm</strong> — jak WikiHouse Skylark. Materiał, kondygnacje i otwory; konfigurator buduje dom 3D. <kbd>Ctrl</kbd>+<kbd>Z</kbd> cofa.',
            wel_start: 'Start', wel_close: 'Zamknij',
            gh_title: 'Pomoc', gh_sub: 'Krótkie kroki do podglądu 3D.',
            gh_close: 'Zamknij', gh_draw: 'Rysuj ścianę działową',
            gh_s1h: 'Obrys i kondygnacje', gh_s1p: '<strong>System, rozpiętość (↕), długość (↔)</strong> w <strong>Dom</strong>.',
            gh_s2h: 'Materiał', gh_s2p: '<strong>OSB</strong> lub <strong>sklejka</strong>. Bez stropu P0 gdy trzeba.',
            gh_s3h: 'Pomieszczenia', gh_s3p: 'Zakładki <strong>Ściany</strong> i <strong>Otwory</strong>. <strong>Dach</strong>: okna dachowe.',
            gh_s4h: 'Stateczność', gh_s4p: 'Zielone = <strong>stateczność</strong>. Dwie kondygnacje: parter kluczowy.',
            gh_s5h: 'Budowa 3D', gh_s5p: '<strong>Zastosuj i zbuduj 3D</strong> wysyła do konfiguratora. Eksport JSON.',
            roof: { saddle: 'Dach dwuspadowy', flat1: 'Dach płaski (10°)', flat: 'Dach płaski', flat10: 'Dach jednospadowy 10°' },
            tool: { select: 'Przesuń', inner: 'Ściana dz.', opening: 'Okno/Drzwi' },
            hint_tool: {
                select: 'Białe uchwyty = siatka 60&nbsp;cm; ściany na zewnątrz.',
                inner: 'Klik start i koniec — długość i odległości.',
                opening: 'Typ, potem ściana lub dach (nie na grzbiet).'
            },
            face_roof_f: 'Dach przód', face_roof_b: 'Dach tył', face_roof: 'Płaszczyzna dachu',
            coach_hide_slab: '<b>Uwaga:</b> strop P0 ukryty — ustaw tak samo w konfiguratorze 3D.',
            coach_roof: '<b>Dach:</b> okna dachowe na <strong>{rf}</strong> lub <strong>{rb}</strong> (dwuspadowy) — <strong>nie</strong> na grzbiet. Jednospadowy/płaski: jedna powierzchnia. Zostaw wolny pierwszy/ostatni moduł.',
            coach_og: '<b>P1:</b> narysuj ściany działowe lub skopiuj P0. Otwory osobno na kondygnację.',
            coach_inner: '<b>Ściana działowa:</b> pierwszy klik start, drugi koniec · <kbd>Shift</kbd> = poziom/pion.',
            coach_opening_wall: '<b>Otwór:</b> dotknij ściany zewnętrznej — siatka 60&nbsp;cm.',
            coach_opening_cat: '<b>Okna i drzwi:</b> wybierz typ w katalogu.',
            coach_tip_2st: '<b>Wskazówka:</b> <strong>2 kondygnacje</strong>, potem wyczyść P1, jeśli zostaje tylko parter.',
            brace_all_ok: 'Wszystkie ściany: stateczność OK ✓',
            brace_wall_suffix: ' ściana',
            wall_list_n: 'Ściana {n}',
            lbl_slot: 'Slot',
            policy_missing: 'Brak pliku policy (snaphouse_openings_policy_shared.js)',
            span_live_tpl: 'Rozpiętość ↕ {m} m wewn.<br>System Skylark {sys}',
            cat_edge: 'Odstęp: {n} slot',
            cat_expert_need: 'Wymagany tryb eksperta',
            cat_expert_mod: 'Moduł eksperta',
            north_lbl: ['Góra', 'Prawo', 'Dół', 'Lewo'],
            wall_compass: ['N', 'E', 'S', 'W'],
            ok_msg_tpl: 'Rozp. <strong>{span}</strong> · {mod} mod. długość (↔) · <strong>{et}</strong> · {mat}{slab}<br><small style="color:#6e6e73">{iw} · {ops}</small>',
            ok_et1: '1 kondygnacja', ok_etn: '{n} kondygnacje', ok_slab: ' · <span style="color:#c0392b">bez stropu P0</span>',
            ok_iw: '{n} ścian działowych P0', ok_ops: '{n} otworów', mat_osb: 'OSB', mat_ply: 'Sklejka'
        }
    };

    function normLang(c) {
        c = String(c || 'de').toLowerCase().slice(0, 2);
        return ({ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[c]) ? c : 'de';
    }

    g.SH_PLANNER_LOCALE = LOC;
    g.SH_PLANNER_LANG = normLang(g.SH_PLANNER_LANG);

    g.SH_plannerT = function (key, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var o = LOC[L] || LOC.de;
        return o[key] != null ? o[key] : (LOC.de[key] != null ? LOC.de[key] : key);
    };

    g.SH_plannerRoofLabel = function (val, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var o = (LOC[L] && LOC[L].roof) || LOC.de.roof;
        return o[val] || val;
    };

    g.SH_plannerFaceLabel = function (face, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var o = LOC[L] || LOC.de;
        if (face === 'roof-front') return o.face_roof_f;
        if (face === 'roof-back') return o.face_roof_b;
        if (face === 'roof') return o.face_roof;
        return face;
    };

    g.SH_plannerHintTool = function (tool, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var o = LOC[L] || LOC.de;
        var h = o.hint_tool || LOC.de.hint_tool;
        var d = LOC.de.hint_tool;
        return (h && h[tool]) || (d && d[tool]) || '';
    };

    g.SH_plannerToolStatus = function (tool, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var o = LOC[L] || LOC.de;
        var u = o.tool || LOC.de.tool;
        return (u && u[tool]) || tool;
    };

    function locPick(L, key) {
        var o = LOC[L] || LOC.de;
        var d = LOC.de;
        return o[key] != null ? o[key] : d[key];
    }

    g.SH_plannerCoachInnerHTML = function (state) {
        var L = normLang(g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        var d = LOC.de;
        if (state.hideGroundSlab) return locPick(L, 'coach_hide_slab') || d.coach_hide_slab;
        if (state.floor === 'roof') {
            var cr = locPick(L, 'coach_roof') || d.coach_roof;
            return String(cr).replace(/\{rf\}/g, t.face_roof_f).replace(/\{rb\}/g, t.face_roof_b);
        }
        if (state.floor === 'og' && state.storeys >= 2) return locPick(L, 'coach_og') || d.coach_og;
        if (state.tool === 'inner') return locPick(L, 'coach_inner') || d.coach_inner;
        if (state.tool === 'opening' && state.pendingCat) return locPick(L, 'coach_opening_wall') || d.coach_opening_wall;
        if (state.tool === 'opening') return locPick(L, 'coach_opening_cat') || d.coach_opening_cat;
        return locPick(L, 'coach_tip_2st') || d.coach_tip_2st;
    };

    g.SH_plannerOkMsgHtml = function (o, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        var et = o.storeys > 1 ? String(t.ok_etn || LOC.de.ok_etn).replace(/\{n\}/g, String(o.storeys)) : (t.ok_et1 || LOC.de.ok_et1);
        var matLbl = o.material === 'plywood' ? (t.mat_ply || LOC.de.mat_ply) : (t.mat_osb || LOC.de.mat_osb);
        var slabNote = o.hideGroundSlab ? (t.ok_slab || LOC.de.ok_slab) : '';
        var iw = String(t.ok_iw || LOC.de.ok_iw).replace(/\{n\}/g, String((o.floors && o.floors.eg && o.floors.eg.innerWalls) ? o.floors.eg.innerWalls.length : 0));
        var nEg = (o.floors && o.floors.eg && o.floors.eg.openings) ? o.floors.eg.openings.length : 0;
        var nOg = (o.floors && o.floors.og && o.floors.og.openings) ? o.floors.og.openings.length : 0;
        var nR = (o.roof && o.roof.openings) ? o.roof.openings.length : 0;
        var totalOps = nEg + nOg + nR;
        var ops = String(t.ok_ops || LOC.de.ok_ops).replace(/\{n\}/g, String(totalOps));
        var tpl = t.ok_msg_tpl || LOC.de.ok_msg_tpl;
        return String(tpl)
            .replace(/\{span\}/g, String(o.span))
            .replace(/\{mod\}/g, String(o.modules_depth))
            .replace(/\{et\}/g, et)
            .replace(/\{mat\}/g, matLbl)
            .replace(/\{slab\}/g, slabNote)
            .replace(/\{iw\}/g, iw)
            .replace(/\{ops\}/g, ops);
    };

    g.SH_plannerSpanLiveHtml = function (mm, sys, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        var m = (mm / 1000).toFixed(2);
        if (L === 'de') m = m.replace('.', ',');
        return String(t.span_live_tpl || LOC.de.span_live_tpl).replace(/\{m\}/g, m).replace(/\{sys\}/g, String(sys));
    };

    g.SH_plannerNorthLabel = function (idx, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        var arr = t.north_lbl || LOC.de.north_lbl;
        if (arr && arr[idx] != null) return arr[idx];
        return ['N', 'E', 'S', 'W'][idx] || '';
    };

    g.SH_plannerBraceWallSuffix = function (lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return t.brace_wall_suffix != null ? t.brace_wall_suffix : LOC.de.brace_wall_suffix;
    };

    g.SH_plannerPolicyMissingMsg = function (lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return t.policy_missing || LOC.de.policy_missing;
    };

    g.SH_plannerBraceAllOk = function (lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return t.brace_all_ok || LOC.de.brace_all_ok;
    };

    g.SH_plannerWallCompass = function (lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return t.wall_compass || LOC.de.wall_compass;
    };

    g.SH_plannerWallListName = function (n1based, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return String(t.wall_list_n || LOC.de.wall_list_n).replace(/\{n\}/g, String(n1based));
    };

    g.SH_plannerCatEdge = function (n, lang) {
        var L = normLang(lang || g.SH_PLANNER_LANG);
        var t = LOC[L] || LOC.de;
        return String(t.cat_edge || LOC.de.cat_edge).replace(/\{n\}/g, String(n));
    };

    function setText(id, text) {
        var el = document.getElementById(id);
        if (el && text != null) el.textContent = text;
    }
    function setHtml(id, html) {
        var el = document.getElementById(id);
        if (el && html != null) el.innerHTML = html;
    }
    function setTip(id, tip, title) {
        var el = document.getElementById(id);
        if (!el) return;
        if (tip != null) el.setAttribute('data-tip', tip);
        if (title != null) el.setAttribute('title', title);
    }

    g.SH_plannerApplyLocale = function (lang) {
        lang = normLang(lang);
        g.SH_PLANNER_LANG = lang;
        var t = LOC[lang] || LOC.de;

        // Nur im Grundriss-Editor-DOM (Iframe oder eigenes HTML). Im Haupt-Konfigurator
        // fehlen #sb-tab-haus / #st1 — sonst TypeError bei setLanguage → Event.
        if (!document.getElementById('sb-tab-haus') && !document.getElementById('st1')) {
            return;
        }

        var b = document.querySelector('.brand b');
        if (b) b.textContent = t.brandTitle;

        setHtml('t-sel', t.t_sel); setTip('t-sel', t.tip_sel, t.title_sel);
        setHtml('t-inner', t.t_inner); setTip('t-inner', t.tip_inner, '');
        setHtml('t-delwall', t.t_del); setTip('t-delwall', t.tip_del, '');
        setHtml('t-opening', t.t_op); setTip('t-opening', t.tip_op, '');

        var undoBtn = document.querySelector('#tb .tb-scroll .tb[onclick^="undo"]');
        var redoBtn = document.querySelector('#tb .tb-scroll .tb[onclick^="redo"]');
        if (undoBtn) undoBtn.setAttribute('data-tip', t.undoTip);
        if (redoBtn) redoBtn.setAttribute('data-tip', t.redoTip);

        setHtml('btn-grid', t.grid); setTip('btn-grid', t.tip_grid, '');
        setHtml('btn-dim', t.dims); setTip('btn-dim', t.tip_dim, '');
        var fitC = document.getElementById('btn-fit-center');
        if (fitC) {
            fitC.setAttribute('data-tip', t.tip_fit || LOC.de.tip_fit);
            fitC.setAttribute('title', t.tip_fit_short || t.tip_fit || LOC.de.tip_fit_short);
        }
        var tbR = document.getElementById('tb-reset-house');
        if (tbR) {
            tbR.setAttribute('data-tip', t.tip_reset_house || LOC.de.tip_reset_house);
            tbR.setAttribute('title', t.reset_house || LOC.de.reset_house);
        }
        var exBtn = document.querySelector('[onclick="showExport()"]');
        if (exBtn) { exBtn.textContent = t.export; exBtn.setAttribute('data-tip', t.tip_export); }
        var hBtn = document.querySelector('[onclick="openGuide()"]');
        if (hBtn) { hBtn.textContent = t.help; hBtn.setAttribute('data-tip', t.tip_help); }
        var apBtn = document.querySelector('.tb.pri[onclick="applyToConf()"]');
        if (apBtn) { apBtn.innerHTML = t.apply; apBtn.setAttribute('data-tip', t.tip_apply); }

        var pmH = document.getElementById('plan-mb-tab-haus');
        var pmP = document.getElementById('plan-mb-tab-plan');
        var pmO = document.getElementById('plan-mb-tab-oeffn');
        var pmB = document.getElementById('plan-mb-build');
        var pmT = document.getElementById('plan-mb-toggle-panel');
        if (pmH) pmH.textContent = t.plan_mb_haus || LOC.de.plan_mb_haus;
        if (pmP) pmP.textContent = t.plan_mb_walls || LOC.de.plan_mb_walls;
        if (pmO) pmO.textContent = t.plan_mb_openings || LOC.de.plan_mb_openings;
        if (pmB) pmB.textContent = t.plan_mb_build || t.apply_h || LOC.de.plan_mb_build;
        if (pmT) pmT.textContent = t.plan_mb_panel || LOC.de.plan_mb_panel;

        setHtml('ft-eg', t.ft_eg); setHtml('ft-og', t.ft_og); setHtml('ft-roof', t.ft_roof);
        setHtml('st1', t.st1); setHtml('st2', t.st2);
        var sd = document.getElementById('st-del-og');
        if (sd) { sd.textContent = t.st_del_og; sd.setAttribute('title', t.title_st_del); }
        var st1El = document.getElementById('st1');
        var st2El = document.getElementById('st2');
        if (st1El) st1El.setAttribute('title', t.title_st1);
        if (st2El) st2El.setAttribute('title', t.title_st2);

        var comp = document.getElementById('compass');
        if (comp) comp.setAttribute('title', t.compass);

        setText('hint', t.hint_default);
        var hTog = document.getElementById('hint-toggle');
        if (hTog) {
            hTog.setAttribute('data-tip', t.hint_toggle_tip || LOC.de.hint_toggle_tip);
            hTog.setAttribute('title', t.hint_toggle_title || LOC.de.hint_toggle_title);
        }
        setText('sh-title', t.sh_title);
        setText('sh-ctx', t.sh_ctx);
        setHtml('coach', t.coach);

        var th = document.getElementById('sb-tab-haus');
        if (th) {
            th.setAttribute('title', t.tab_haus_title);
            var mm = th.querySelector('.sb-tab-main'); var ss = th.querySelector('.sb-tab-sub');
            if (mm) mm.textContent = t.tab_haus_m; if (ss) ss.textContent = t.tab_haus_s;
        }
        var tp = document.getElementById('sb-tab-plan');
        if (tp) {
            tp.setAttribute('title', t.tab_plan_title);
            mm = tp.querySelector('.sb-tab-main'); ss = tp.querySelector('.sb-tab-sub');
            if (mm) mm.textContent = t.tab_plan_m; if (ss) ss.textContent = t.tab_plan_s;
        }
        var to = document.getElementById('sb-tab-oeffn');
        if (to) {
            to.setAttribute('title', t.tab_op_title);
            mm = to.querySelector('.sb-tab-main'); ss = to.querySelector('.sb-tab-sub');
            if (mm) mm.textContent = t.tab_op_m; if (ss) ss.textContent = t.tab_op_s;
        }

        var labs = document.querySelectorAll('#s-build-opts .sl');
        if (labs[0]) labs[0].textContent = t.lbl_material;
        var matO = document.getElementById('mat-osb');
        if (matO) matO.innerHTML = '<span class="mat-ball osb"></span>' + t.mat_osb;
        var matP = document.getElementById('mat-ply');
        if (matP) matP.innerHTML = '<span class="mat-ball ply"></span>' + t.mat_ply;
        function labelTextAfterInput(inputId, txt) {
            var inp = document.getElementById(inputId);
            if (!inp || !inp.parentElement || inp.parentElement.tagName !== 'LABEL') return;
            var lab = inp.parentElement, done = false;
            for (var ci = 0; ci < lab.childNodes.length; ci++) {
                if (lab.childNodes[ci].nodeType === 3) {
                    lab.childNodes[ci].textContent = ' ' + txt;
                    done = true;
                    break;
                }
            }
            if (!done) lab.appendChild(document.createTextNode(' ' + txt));
        }
        labelTextAfterInput('chk-hide-slab', t.chk_slab);
        labelTextAfterInput('chk-expert', t.chk_expert);

        var segs = document.querySelectorAll('#s-outer .sl');
        if (segs[0]) segs[0].textContent = t.lbl_sys;
        function lblFor(id, text) {
            var row = document.getElementById(id);
            if (!row) return;
            var lb = row.closest('.fr');
            if (lb) { var l = lb.querySelector('label'); if (l) l.textContent = text; }
        }
        lblFor('isys', t.lbl_system);
        lblFor('ispan', t.lbl_span);
        lblFor('ilen', t.lbl_len);
        lblFor('iroof', t.lbl_roof);
        var pr = document.getElementById('pult-row');
        if (pr) {
            var frs = pr.querySelectorAll('.fr label');
            if (frs[0]) frs[0].textContent = t.lbl_slope;
            if (document.getElementById('btn-gv')) document.getElementById('btn-gv').textContent = t.slope_f;
            if (document.getElementById('btn-gh')) document.getElementById('btn-gh').textContent = t.slope_b;
            if (frs[1]) frs[1].textContent = t.lbl_pult_og;
            if (document.getElementById('btn-ph0')) document.getElementById('btn-ph0').textContent = t.pult_mx;
            if (document.getElementById('btn-ph1')) document.getElementById('btn-ph1').textContent = t.pult_sl;
        }
        var whSl = document.querySelector('#s-outer .sl[style*="margin-top"]');
        if (whSl) whSl.textContent = t.lbl_wh;
        lblFor('wh-eg', t.lbl_eg);
        lblFor('wh-og', t.lbl_og);
        var pHint = document.getElementById('row-wh-pult-top');
        if (pHint) pHint.textContent = t.pult_wh_hint;
        lblFor('disp-inner-w', t.lbl_in_w);
        lblFor('disp-inner-d', t.lbl_in_d);
        lblFor('disp-thick', t.lbl_wall);

        var mcs = document.querySelectorAll('.mc span:last-child');
        if (mcs[0]) mcs[0].textContent = t.mc_len;
        if (mcs[1]) mcs[1].textContent = t.mc_span;
        if (mcs[2]) mcs[2].textContent = t.mc_et;
        var spi = document.getElementById('sp-info');
        if (spi) spi.innerHTML = t.span_info;

        var br = document.querySelector('#s-brace .sl');
        if (br) br.textContent = t.brace;
        var iw = document.querySelector('#sb-panel-plan .sb-scroll > .ss:nth-of-type(2) .sl');
        if (iw) {
            var wc = document.getElementById('wc');
            var n = wc ? wc.textContent : '0';
            iw.innerHTML = t.iw_head + ' (<span id="wc">' + n + '</span>)';
        }
        var ogTit = document.getElementById('og-copy-title');
        if (ogTit) ogTit.textContent = t.og_copy_title || '';
        var ogWl = document.getElementById('og-cpy-walls-lbl');
        if (ogWl) ogWl.textContent = t.og_copy_walls || '';
        var ogOl = document.getElementById('og-cpy-ops-lbl');
        if (ogOl) ogOl.textContent = t.og_copy_openings || '';
        var ogBtn = document.getElementById('og-cpy-btn');
        if (ogBtn) ogBtn.textContent = t.og_copy_btn || '';
        var iwDraw = document.querySelector('#sb-panel-plan .btn[onclick*="setTool(\'inner\')"]');
        if (iwDraw) iwDraw.innerHTML = t.iw_draw + ' <kbd>W</kbd>';

        var we = document.querySelector('#s-wall .sl');
        if (we) we.textContent = t.wall_edit;
        var wlabels = ['wx1', 'wy1', 'wx2', 'wy2'];
        var wtxt = [t.lbl_fromx, t.lbl_fromy, t.lbl_tox, t.lbl_toy];
        for (var wi = 0; wi < 4; wi++) lblFor(wlabels[wi], wtxt[wi]);
        var delB = document.querySelector('#s-wall .btn.danger');
        if (delB) delB.innerHTML = t.del_wall + ' <kbd>Entf</kbd>';

        var foot = document.querySelector('#sb-panel-plan .ss:last-child');
        if (foot && foot.querySelector('kbd')) foot.innerHTML = t.foot_keys;

        var catSl = document.querySelector('#s-cat .sl');
        var cctx = document.getElementById('cat-ctx');
        if (catSl && cctx) catSl.innerHTML = t.cat_head + '<span id="cat-ctx">' + cctx.textContent + '</span>';
        var opsl = document.querySelector('#s-ops .sl');
        if (opsl) {
            var oc = document.getElementById('op-cnt');
            var on = oc ? oc.textContent : '0';
            opsl.innerHTML = t.cat_set + ' (<span id="op-cnt">' + on + '</span>)';
        }
        var cf = document.querySelector('#sb-panel-oeffn .cat-foot');
        if (cf) cf.innerHTML = t.cat_foot;

        var abh = document.querySelector('#apply-box h4');
        if (abh) abh.textContent = t.apply_h;
        var abb = document.querySelector('#apply-box .btn.pri');
        if (abb) abb.textContent = t.apply_btn;

        var expH = document.querySelector('#exp-ov h2');
        if (expH) expH.textContent = t.exp_title;
        var expP = document.querySelector('#exp-ov .mb p');
        if (expP) expP.textContent = t.exp_sub;
        var eb = document.querySelectorAll('#exp-ov .mact .btn');
        if (eb[0]) eb[0].textContent = t.exp_copy;
        if (eb[1]) eb[1].textContent = t.exp_dl;
        if (eb[2]) eb[2].textContent = t.exp_close;

        var okH = document.querySelector('#ok-ov h2');
        if (okH) okH.textContent = t.ok_title;
        var okB = document.querySelector('#ok-ov .btn.pri');
        if (okB) okB.textContent = t.ok_btn;

        var wH = document.querySelector('.welcome-card h2');
        if (wH) wH.textContent = t.wel_title;
        var wP = document.querySelector('.welcome-card p');
        if (wP) wP.innerHTML = t.wel_p;
        var wBs = document.querySelectorAll('.welcome-card .btn');
        if (wBs[0]) wBs[0].textContent = t.wel_start;
        if (wBs[1]) wBs[1].textContent = t.wel_close;

        var gh = document.querySelector('.guide-head h2');
        if (gh) gh.textContent = t.gh_title;
        var gp = document.querySelector('.guide-head p');
        if (gp) gp.textContent = t.gh_sub;
        var steps = document.querySelectorAll('.gstep');
        if (steps[0]) { steps[0].querySelector('h4').textContent = t.gh_s1h; steps[0].querySelector('p').innerHTML = t.gh_s1p; }
        if (steps[1]) { steps[1].querySelector('h4').textContent = t.gh_s2h; steps[1].querySelector('p').innerHTML = t.gh_s2p; }
        if (steps[2]) { steps[2].querySelector('h4').textContent = t.gh_s3h; steps[2].querySelector('p').innerHTML = t.gh_s3p; }
        if (steps[3]) { steps[3].querySelector('h4').textContent = t.gh_s4h; steps[3].querySelector('p').innerHTML = t.gh_s4p; }
        if (steps[4]) { steps[4].querySelector('h4').textContent = t.gh_s5h; steps[4].querySelector('p').innerHTML = t.gh_s5p; }
        var gf = document.querySelectorAll('.guide-foot .btn');
        if (gf[0]) gf[0].textContent = t.gh_close;
        if (gf[1]) gf[1].textContent = t.gh_draw;

        document.documentElement.lang = lang;
        if (typeof window.fillRoofSelect === 'function') window.fillRoofSelect();
        if (typeof window.setTool === 'function' && window.S_PLANNER_LAST_TOOL) window.setTool(window.S_PLANNER_LAST_TOOL);
        else if (typeof window.setTool === 'function') window.setTool('select');
        if (typeof window.updateSpanDisplay === 'function') window.updateSpanDisplay();
        if (typeof window.updateBracing === 'function') window.updateBracing();
        if (typeof window.updateOpList === 'function') window.updateOpList();
        if (typeof window.buildCatalog === 'function') window.buildCatalog();
    };

    try {
        g.document.addEventListener('snaphouse:languageChanged', function (ev) {
            var lang = (ev && ev.detail && ev.detail.lang) || (g.SnapHouseI18N && g.SnapHouseI18N.currentLanguage) || 'de';
            if (typeof g.SH_plannerApplyLocale === 'function') g.SH_plannerApplyLocale(lang);
        });
    } catch (eLC) {}

})(typeof window !== 'undefined' ? window : this);
