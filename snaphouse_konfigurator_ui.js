// ============================================================================
// SnapHouse — UI SHELL v3.4 (+ Erweiterungen aus /alt)
// Auto-Build: wie alt V0 — kein globales Unterdrücken (Konfigurator baut nach Formular).
//
// PlayCanvas Script-Name: snapHouseOpenings (= Konfigurator-Shell, historisch).
// ============================================================================
var SHOpenings = pc.createScript('snapHouseOpenings');

window.SHO={wallReg:[],openMap:{},hovered:null,selected:null,panelOpen:null,
    projectMeta:{projectName:'',clientName:'',address:'',date:'',email:'',phone:'',notes:'',projectNumber:'',reference:''},
    konf:null,cam:null,matHov:null,matSel:null,rbTimer:null,
    toastTimer:null,liveTimer:null,_self:null,phase:2,
    onboarding:{firstBuildDone:false,nextStep:'geo'},
    roots:{scene:null,meadow:null,satellite:null,house:null,structure:null,openings:null,preview:null,helpers:null,uiHelpers:null}};
var SHO=window.SHO;

// Leichter Boot-Indikator (kein Polling/Timer, nur statusbasierte Updates).
function SHO_bootEnsure() {
    try {
        var ex = document.getElementById('sh-boot-overlay');
        if (ex) return ex;
        if (!document.body) return null;
        var o = document.createElement('div');
        o.id = 'sh-boot-overlay';
        o.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:rgba(245,243,238,0.97);padding:8px 12px;border-bottom:1px solid rgba(0,0,0,0.08);font:12px/1.35 system-ui,sans-serif;color:#1D1D1F;';
        o.innerHTML = '<div id="sh-boot-text" style="margin-bottom:6px;">SnapHouse startet... 0%</div>' +
            '<div style="height:4px;background:#E8E8ED;border-radius:999px;overflow:hidden;"><div id="sh-boot-bar" style="height:100%;width:0%;background:#2C5F2E;transition:width .2s ease;"></div></div>';
        document.body.appendChild(o);
        return o;
    } catch (e) { return null; }
}
function SHO_bootSet(pct, txt) {
    try {
        var o = SHO_bootEnsure();
        if (!o) return;
        var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        var bar = document.getElementById('sh-boot-bar');
        var text = document.getElementById('sh-boot-text');
        if (bar) bar.style.width = p + '%';
        if (text) text.textContent = (txt || 'SnapHouse startet...') + ' ' + p + '%';
    } catch (e) {}
}
function SHO_bootDone() {
    try {
        SHO_bootSet(100, 'SnapHouse bereit');
        var o = document.getElementById('sh-boot-overlay');
        if (!o) return;
        setTimeout(function() {
            o.style.transition = 'opacity .25s ease';
            o.style.opacity = '0';
            setTimeout(function() { if (o.parentNode) o.parentNode.removeChild(o); }, 280);
        }, 160);
    } catch (e) {}
}

// lang-listener wird in initialize gesetzt

// SHM_onSpawn: Wird von snaphouse_grid.js vollständig überschrieben.
// Hier nur als leerer Fallback falls grid.js noch nicht geladen.
window.SHM_onSpawn = window.SHM_onSpawn || function(e,cKey,rx,ry,px,py,pz){
    // Fallback: wallReg direkt befüllen wenn Grid noch nicht bereit
    if(cKey==='wall'||cKey==='corner'){
        if(window.SHO&&Array.isArray(SHO.wallReg)){
            var pk=Math.round(px*1000)+'_'+Math.round(py*1000)+'_'+Math.round(pz*1000);
            SHO.wallReg.push({posKey:pk,entity:e,px:px,py:py,pz:pz,ry:ry,isCorner:cKey==='corner'});
        }
    }
};

// Draggable global
window.makeDraggable=function(el){
    if(!el||el.dataset.drag)return; el.dataset.drag='1';
    var dx=0,dy=0,dr=false;
    function _canvasBlock(on){
        try{
            document.querySelectorAll('canvas').forEach(function(c){ c.style.pointerEvents = on ? 'none' : ''; });
        }catch(e){}
    }
    var h=el.querySelector('.sho-ct,.sho-pt,.sho2-sh')||el; h.style.cursor='grab';
    h.addEventListener('mousedown',function(e){if(e.button!==0)return;var r=el.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;dr=true;el.style.transition='none';h.style.cursor='grabbing';_canvasBlock(true);e.preventDefault();});
    document.addEventListener('mousemove',function(e){if(!dr)return;el.style.left=Math.max(0,Math.min(e.clientX-dx,innerWidth-el.offsetWidth))+'px';el.style.top=Math.max(0,Math.min(e.clientY-dy,innerHeight-el.offsetHeight))+'px';el.style.right='auto';el.style.bottom='auto';});
    document.addEventListener('mouseup',function(){if(!dr)return;dr=false;h.style.cursor='grab';el.style.transition='';_canvasBlock(false);});
};

function t(k){
    try{
        var I = window.SnapHouseI18N;
        if (I && I.translations) {
            var lc = String((window.SHO_LANG && window.SHO_LANG.code) || I.currentLanguage || 'de').toLowerCase().slice(0, 2);
            if (!({ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[lc])) lc = 'de';
            var row = I.translations[lc] || I.translations.de;
            if (row && row[k] != null && String(row[k]) !== '') return row[k];
        }
    } catch (e) {}
    return (window.SHL_t && window.SHL_t(k)) || k;
}

// ── Eingebettetes i18n-Wörterbuch ─────────────────────────────────────────────
// Wird von externem SHL_t (falls geladen) überschrieben.
// Keys sind sprachunabhängig; Sprache kommt aus window.SHO_LANG.code.
window.SHL_t = window.SHL_t || (function(){
    var _D = {
        de:{
            'dock.config':'Planer',           'dock.config_tip':'Grundriss-Editor: Maße, Innenwände, Öffnungen',
            'dock.openings':'Öffnungen',       'dock.openings_tip':'Fenster & Türen setzen',
            'dock.siteplan':'Lageplan',         'dock.siteplan_tip':'Satellitenansicht & Grundstück',
            'dock.info':'Info',                 'dock.info_tip':'Projektdaten',
            'dock.bom':'Stückliste',            'dock.bom_tip':'Stückliste & Kostenberechnung',
            'dock.templates':'Vorlagen',        'dock.templates_tip':'Musterhäuser · Laden · Speichern',
            'dock.help':'Hilfe',                'dock.help_tip':'WikiHouse-Regeln & Assistent',
            'shoc.lc_title':'Land, Sprache & Währung', 'shoc.lc_close':'Schließen',
            'panel.config':'Grundriss',         'panel.config_sub':'Plan zeichnen, dann „Übernehmen & Bauen“ im Editor',
            'panel.openings':'Fenster & Türen', 'panel.siteplan':'Lageplan',
            'panel.siteplan_sub':'Satellitenbild & Grundstück',
            'panel.info':'Projektdaten',        'panel.info_sub':'Live-Übersicht',
            'panel.bom':'Stückliste',           'panel.bom_sub':'Materialkalkulation aus WikiHouse-Daten',
            'panel.templates':'Vorlagen & Projekte',
            'panel.templates_sub':'Musterhäuser · Eigenes Projekt laden/speichern',
            'panel.help':'WikiHouse Hilfe',     'panel.help_sub':'Regeln · Assistent · Erklärungen',
            'tpl.presets':'\uD83C\uDFE0 Musterhäuser',
            'tpl.choose':'\uD83C\uDFE0 Musterhaus wählen',
            'tpl.choose_sub':'11 fertige Entwürfe zur Auswahl',
            'tpl.project':'\uD83D\uDCBE Projekt',
            'tpl.save':'\uD83D\uDCBE Projekt speichern (.snaphouse)',
            'tpl.load':'\uD83D\uDCC2 Projekt laden',
            'op.delete':'Öffnung löschen',      'op.click_to_del':'Auf Fenster/Tür klicken',
            'op.placed':'Platziert:',           'op.clear_all':'Alle löschen',
            'op.roof_note':'Dachziegel anklicken',
            'op.tool_hint':'Werkzeug wählen · Wand anklicken',
            'op.go_editor':'Zum Planer',
            'op.need_house':'Bitte zuerst im <strong>Planer</strong> ein Haus übernehmen und bauen. Danach Fenster und Türen hier setzen.',
            'price.label':'Richtpreis',
            'btn.save':'Speichern','btn.load':'Laden','order.btn':'Projekt anfragen',
            'ui.lang_lbl':'Sprache / Währung','ui.lang_curr_tip':'Sprache & Währung wählen',
            'ui.configurator_tag':'Konfigurator',
            'start.hint':'Baue dein eigenes Haus',
            'start.hint_sub':'Konfiguriere System, Größe und Dach in wenigen Schritten.',
            'start.b1':'Sofort visualisieren',
            'start.b2':'Richtpreis direkt sehen',
            'start.b3':'Materialliste automatisch erhalten',
            'start.btn_tpl':'Musterhaus wählen',
            'start.btn_new':'Eigenes Haus konfigurieren',
            'bom.open_calc':'📋 Vollständige Kalkulation öffnen',
            'bom.open_calc_sub':'Detaillierte Kostenrechnung · Drucken / PDF · Einstellungen',
            'bom.cost_summary':'Kostenzusammenfassung',
            'bom.mat_wood':'Material (Holz)',
            'bom.cnc':'CNC-Bearbeitung',
            'bom.total':'Gesamt (inkl. Montage)',
            'bom.col_block':'Block',
            'bom.col_qty':'Stk.',
            'bom.col_cost':'Kosten',
            'bom.types':'Typen',
            'bom.wall':'Wände','bom.roof':'Dach','bom.floor':'Böden',
            'bom.windows':'Fenster & Türen','bom.stair':'Treppen','bom.other':'Sonstiges',
            'bom.unknown_db':'⚠ Nicht in Datenbank',
            'bom.no_house':'⬜ Kein Haus gebaut — klicke „Haus bauen" um die Stückliste zu laden.',
            'bom.disclaimer':'Richtpreise aus WikiHouse-DB v0.2.2 · ohne Gewähr',
            'bom.blocks':'Blöcke',
            'help.bracing':'Aussteifung (Bracing)',
            'help.openings':'Fenster & Türen',
            'help.spans':'Spannweiten',
            'help.material':'Material & Aufbau',
            'help.storeys':'Mehrgeschossig',
            'help.errors':'Häufige Fehlermeldungen',
            'help.guides':'Quellen',
            'help.r_brace1':'1-geschossig: mind. 1,8 m (3 Module) zusammenhängende Vollwand pro Wand',
            'help.r_brace2':'1-geschossig alternativ: 2 × mind. 1,2 m (2 Module) Vollwand',
            'help.r_brace3':'2-geschossig EG: mind. 3,6 m (6 Module) oder 50 % der Wandlänge',
            'help.r_brace4':'2-geschossig alternativ: 2 × 2,4 m (4 Module) Vollwand',
            'help.r_brace5':'3-geschossig: Statiker erforderlich — nicht im Konfigurator planbar',
            'help.t_brace1':'Vollwand = Wandabschnitt ohne Fenster oder Türen. Ecken zählen als Vollwand.',
            'help.t_brace2':'Je mehr offene Wände, desto mehr Last auf verbleibenden Wandabschnitten.',
            'help.r_op1':'Zwischen zwei Öffnungen muss mind. 1 ganzes Wandmodul (600 mm) bleiben',
            'help.r_op2':'Öffnungen dürfen nicht über das Wandende hinausragen',
            'help.r_op3':'Startposition + Öffnungsbreite muss kleiner als Wandlänge sein',
            'help.r_op4':'Viele Dachfenster in einer Reihe beeinträchtigen die Aussteifung',
            'help.t_op1':'Fenster sind im WikiHouse-System bewusst schmal und hoch (weniger Wärmeverlust).',
            'help.t_op2':'Zu breite Öffnungen erfordern besondere Stürze — immer mit Statiker abstimmen.',
            'help.r_span1':'Dachmodule: max. Spannweite 3,0 m (Auflager bis Firstpfette)',
            'help.r_span2':'Firstpfette: max. 6,3 m (Stütze bis Stütze)',
            'help.r_span3':'Bodenmodule: Spannweite entspricht Gebäudebreite — je kleiner desto besser',
            'help.t_span1':'Spannweite beeinflusst Querschnitte — XXXS/XXS = kleiner, L/XL = größer.',
            'help.r_mat1':'Alle Wände und Böden: 18 mm Struktursperrholz (OSB3 oder WISA-Sperrholz)',
            'help.r_mat2':'Dämmung 250 mm (Skylark 250) oder 200 mm (Skylark 200)',
            'help.r_mat3':'Bodenoberkante: mind. 380 mm über Geländeoberkante (Feuchte / Hochwasser)',
            'help.t_mat1':'Alle Außenwände sind tragende Wände — keine darf entfernt werden.',
            'help.r_st1':'1 Geschoss: Standard-Regeln aus diesem Hilfe-Bereich',
            'help.r_st2':'2 Geschosse: Strengere Bracing-Anforderungen im EG (50% Vollwand)',
            'help.r_st3':'3+ Geschosse: Zwingend Statiker einbeziehen — keine Standardregeln',
            'help.t_st1':'Bei 2 Geschossen gilt: Öffnungen im EG besonders sorgfältig planen.',
            'help.err1_t':'„Öffnung ragt über das Wandende hinaus"',
            'help.err1_d':'Die gewählte Position ist zu weit am Rand. Wandlänge = Module × 600 mm. Position + Fensterbreite muss kleiner sein.',
            'help.err2_t':'„Zu wenig Vollwand (Bracing)"',
            'help.err2_d':'Nach dem Einsetzen dieser Öffnung wäre die verbleibende Vollwand zu kurz. Entweder kleinere Öffnung wählen, oder an einer anderen Stelle platzieren.',
            'help.err3_t':'„Zu nah an anderer Öffnung"',
            'help.err3_d':'Zwischen zwei Öffnungen muss mind. 1 Modul (600 mm) Vollwand bleiben.',
            'help.sources':'Regeln nach WikiHouse Design Guide + Guide for Structural Engineers. Alle Angaben sind Planungsrichtwerte. Eine amtliche Baugenehmigung und ein geprüfter Standsicherheitsnachweis durch einen zugelassenen Ingenieur sind erforderlich und nicht durch diesen Konfigurator ersetzbar.',
            'help.quickstart':'Schnellstart',
            'help.design':'Entwurf & System',
            'help.structure':'Konstruktion',
            'help.envelope':'Aufbau & Hülle',
            'help.manufacture':'Fertigung & Montage',
            'help.rules':'Regeln & Verantwortung',
            'help.ask_title':'Guide-Assistent',
            'help.ask_ph':'Frage zum WikiHouse-System stellen…',
            'help.ask_btn':'Assistent fragen',
            'help.mode_short':'Kurz erklaert',
            'help.mode_deep':'Fachlich genauer',
            'help.mode_guide':'Guide-Thema',
            'help.ctx_hint':'Kontext',
            'help.assistant_open':'Assistent oeffnen',
            'help.reload':'Guide neu laden',
            'help.ask_empty':'Bitte eine Frage eingeben',
            'help.reload_done':'Guide-Module nachgeladen',
            'help.quick_help':'Schnellhilfe',
            'help.learn_more':'Mehr erfahren',
            'help.open_guide':'Guide oeffnen',
            'help.ctx_roof':'Dach',
            'help.ctx_storey':'Geschosse',
            'help.ctx_dim':'Bemaßung',
            'help.ctx_face':'Flaeche',
            'help.ctx_expert':'Experte',
            'help.ctx_skylight':'Dachfenster',
            // Kalkulation Modal
            'kalk.title':'WikiHouse Skylark — Kalkulation',
            'kalk.sub':'Materialwahl · Stundensätze · Stückzahlen · Preisberechnung',
            'kalk.btn_print':'🖨 Drucken / PDF',
            'kalk.btn_close':'✕ Schließen',
            'kalk.s_wood':'🪵 Holzwerkstoff',
            'kalk.s_insul':'🧊 Dämmung',
            'kalk.s_fix':'🔩 Befestigung',
            'kalk.s_rates':'👷 Stundensätze & MwSt.',
            'kalk.wood_osb':'OSB (Platte)',
            'kalk.wood_sph':'Sperrholz (Platte)',
            'kalk.lbl_nails':'Nägel / Schrauben',
            'kalk.lbl_cnc':'CNC-Maschine',
            'kalk.lbl_cnc_kw':'CNC Leistung ⚡',
            'kalk.lbl_cnc_kw_tip':'Leistungsaufnahme CNC-Maschine in kW',
            'kalk.lbl_elec':'Strompreis ⚡',
            'kalk.lbl_elec_tip':'Strompreis netto je kWh',
            'kalk.lbl_labour':'Montage',
            'kalk.lbl_vat':'MwSt.',
            'kalk.unit_pl':'€/Pl.',
            'kalk.unit_sqm':'€/m²',
            'kalk.unit_pack':'€/Pack',
            'kalk.unit_h':'€/Std.',
            'kalk.unit_kwh':'€/kWh',
            'kalk.unit_pct':'%',
            'kalk.sum_pos':'Positionen',
            'kalk.sum_stk':'Stück gesamt',
            'kalk.sum_mat':'Material',
            'kalk.sum_mh':'Masch.-Zeit',
            'kalk.sum_mc':'Masch.-Kosten',
            'kalk.sum_ec':'Strom CNC ⚡',
            'kalk.sum_ah':'Mont.-Zeit',
            'kalk.sum_ac':'Mont.-Kosten',
            'kalk.sum_net':'Netto gesamt',
            'kalk.sum_gross':'★ Brutto gesamt',
            'kalk.btn_reset':'↺ Zurücksetzen',
            'kalk.btn_save':'💾 Einstellungen speichern',
            'kalk.btn_saved':'✓ Gespeichert!',
            'kalk.filter_search':'Bauteil suchen …',
            'kalk.filter_allseries':'Alle Serien',
            'kalk.filter_alltypes':'Alle Typen',
            'kalk.filter_sel':'Nur im Haus',
            'kalk.cnt_parts':'Bauteile',
            'kalk.col_qty':'Stück',
            'kalk.col_name':'Bezeichnung',
            'kalk.col_series':'Serie',
            'kalk.col_type':'Typ',
            'kalk.col_desc':'Beschreibung',
            'kalk.col_kg':'kg',
            'kalk.col_boards':'Platten',
            'kalk.col_insul':'Dämmung m²',
            'kalk.col_mh':'Masch. Std',
            'kalk.col_ah':'Mont. Std',
            'kalk.col_mat':'Material €',
            'kalk.col_mc':'Maschine €',
            'kalk.col_ac':'Montage €',
            'kalk.col_tot':'Ges./St. €',
            'kalk.col_pos':'Position €',
            'kalk.type_wall':'Wand',
            'kalk.type_floor':'Boden',
            'kalk.type_roof':'Dach',
            'kalk.type_stair':'Treppe',
            'kalk.type_win':'Fenster/Tür',
            'kalk.type_other':'Sonstiges',
            'kalk.empty':'Keine Bauteile gefunden',
            'kalk.btn_herrmann':'HERRMANN-Preise übernehmen',
            'kalk.btn_admin':'Preispflege',
            'kalk.sum_kg':'Gewicht (kg)',
            'kalk.sum_ekwh':'Strom (kWh)',
            'kalk.sum_stromc':'Stromkosten',
            'kalk.lbl_kwh_mh':'kWh / Masch.-Std.',
            'kalk.insul_mw':'Mineralwolle',
            'kalk.insul_hw':'Holzwolle',
            'kalk.insul_pe':'Polyester',
            'kalk.price_note':'Kundenwerte frei änderbar. Für Projektanfrage und HERRMANN-PDF gelten die kalkulatorischen Firmenpreise HERRMANN SARL.',
            'kalk.admin_title':'HERRMANN Preispflege',
            'kalk.admin_sub':'Firmenpreise prüfen und JSON für kalkulation/herrmann_preise.json exportieren.',
            'kalk.admin_editor':'Bearbeiter-Kürzel',
            'kalk.admin_note_lbl':'Notiz',
            'kalk.admin_check':'Preise prüfen',
            'kalk.admin_export':'JSON herunterladen',
            'kalk.admin_ready':'Bereit.',
            'kalk.col_ekwh':'Strom kWh',
            'kalk.col_strom_e':'Strom €',
            'kalk.serie_250':'Skylark 250',
            'kalk.serie_200':'Skylark 200',
            'kalk.serie_150':'Skylark 150',
            'kalk.active_osb':'Aktiv: OSB',
            'kalk.active_sph':'Aktiv: Sperrholz',
            'kalk.herrmann_status':'HERRMANN-Firmenpreise übernommen',
            'order.toast_print':'Druckansichten werden erzeugt …',
            'order.toast_popup':'Popup blockiert: Druckfenster nicht geöffnet',
            'order.mode_herrmann':'HERRMANN SARL Firmenpreise',
            'order.mode_custom':'Kunden-/Testkalkulation',
            'order.price_stand':'Preisstand',
            'order.editor_abbr':'Kürzel',
            'order.mode_custom_hint':'Werte wurden im Konfigurator eingegeben',
            'order.material_plywood':'Sperrholz',
            'order.material_pencil':'Bleistift',
            'order.material_outline':'Konturen',
            'kalk.tsd':'Tsd.',
            'kalk.admin_err_title':'Fehler',
            'kalk.admin_check_ok':'OK. Die Preisdatei ist vollständig. Speicherort: kalkulation/herrmann_preise.json',
            'kalk.admin_export_ok':'JSON wurde heruntergeladen. Bitte in PlayCanvas im Ordner kalkulation als herrmann_preise.json ersetzen.',
            'kalk.admin_export_fail':'JSON konnte nicht heruntergeladen werden.',
            'kalk.admin_err_validate':'Fehler bei der Prüfung',
            'vc.c_n':'N',
            'vc.c_s':'S',
            'vc.c_e':'O',
            'vc.c_w':'W',
            'vc.view':'Ansicht',
            'vc.tip_toggle':'Kamera-Steuerung ein- oder ausblenden',
            'vc.tip_3d':'3D-Ansicht',
            'vc.tip_top':'Grundriss von oben',
            'vc.tip_n':'Nordansicht',
            'vc.tip_s':'Südansicht',
            'vc.tip_e':'Ostansicht',
            'vc.tip_w':'Westansicht',
            'vc.lbl_top':'Oben',
            'vc.lbl_3d':'3D',
            // Config panel
            'cfg.sys':'Bausystem',
            'cfg.look':'Plattenoptik',
            'cfg.span':'Spannweite',
            'cfg.floors':'Etagen',
            'cfg.length':'Länge (× 600 mm)',
            'cfg.basefloor':'Boden bauen (FLOOR + END 0)',
            'cfg.roof':'Dachform',
            'cfg.wallh':'Wandhöhe je Etage',
            'cfg.slope':'Gefälle-Richtung',
            'cfg.openings_hdr':'Fenster & Türen',
            'cfg.sky_hdr':'☀ Dachfenster',
            // Roof types
            'roof.saddle':'Satteldach 42°',
            'roof.flat1':'Flachdach 1°',
            'roof.flat':'Plateau',
            'roof.flat10':'Pultdach 10°',
            // Build buttons
            'btn.build':'🏗️ Haus bauen',
            'btn.clear':'🗑️ Haus löschen',
            // Map panel
            'map.sat':'Satellitenansicht',
            'map.sat_label':'Satellitenbild einblenden',
            'map.esri':'ESRI World Imagery · kostenlos',
            'map.addr':'Adresse',
            'map.search_btn':'Suchen',
            'map.placeholder':'Adresse suchen um Karte zu laden',
            'map.orient':'Ausrichtung (Nord)',
            'map.load_btn':'🛰️ Satellitenbild laden',
            'map.move_btn':'✋ Verschieben',
            'map.sat_on':'Satellitenansicht aktiv — Adresse eingeben',
            'map.sat_off':'Satellitenansicht deaktiviert',
            'map.not_found':'❌ Adresse nicht gefunden',
            'map.addr_first':'Bitte zuerst Adresse suchen',
            'map.addr_ph':'Straße, Ort, PLZ…',
            'map.fixed_toast':'Karte fixiert ✓',
            'map.drag_toast':'Mit linker Maustaste ziehen zum Verschieben',
            'msg.addr_required':'Bitte Adresse eingeben',
            'map.fix_btn':'Fixieren (schließen)',
            // Info / NFO rows
            'nfo.system':'System',
            'nfo.span':'Spannweite',
            'nfo.length':'Länge',
            'nfo.floors':'Etagen',
            'nfo.roof':'Dach',
            'nfo.mat':'Material',
            'nfo.openings':'Öffnungen',
            'nfo.floor_area':'Grundfläche je Etage',
            'nfo.total_area':'Gesamtfläche',
            'nfo.roof_area':'Dachfläche',
            'nfo.wall_area':'Wandfläche (gesamt)',
            'nfo.opening_area':'Öffnungsfläche (gesamt)',
            'nfo.area_hdr':'Flächen',
            'nfo.config_hdr':'Konfiguration',
            'nfo.print_btn':'🖨 Drucken / PDF',
            'nfo.save_btn':'💾 Exportieren',
            // Confirmation dialog
            'dlg.title':'⚠️ Öffnungen werden gelöscht',
            'dlg.cancel':'Abbrechen',
            'dlg.rebuild':'Löschen & Neu bauen',
            'dlg.rebuild_msg_1':'Das Haus wird neu aufgebaut. Dabei werden alle ',
            'dlg.rebuild_msg_openings':'gesetzten Öffnungen',
            'dlg.rebuild_msg_2':' (Fenster, Türen, Dachfenster) unwiderruflich gelöscht.',
            // Statik panel
            'sta.title':'Vorstatik',
            'sta.sub':'Qualitative Vorprüfung nach WikiHouse-Prinzipien · DIN EN 1990',
            'sta.no_house':'Kein Gebäude analysiert',
            'sta.no_house_hint':'Klicke „Baue Module" um die strukturelle Vorprüfung zu starten.',
            'sta.walls':'Wände',
            'sta.openings_lbl':'Öffnungen',
            'sta.members':'Bauteile',
            'sta.loads':'Lastansätze',
            'sta.snow':'Schnee',
            'sta.wind':'Wind',
            'sta.dead':'Eigengewicht',
            'sta.live':'Nutzlast',
            'sta.hints':'⚠ Hinweise',
            'sta.no_crits':'✓ Keine kritischen Hinweise',
            'sta.location':'Standort · Deutschland',
            'sta.snow_zone':'Schneezone',
            'sta.wind_zone':'Windzone',
            'sta.terrain_lbl':'Terrain',
            'sta.usage':'Nutzung',
            'sta.loadmode':'Lastmodus',
            'sta.disclaimer':'Vorprüfung nach DIN EN 1990/1991/1995 · Kein amtlicher Standsicherheitsnachweis',
            'sta.heatmap':'Heatmap',
            'sta.heatmap_lbl':'Bracing-Score sichtbar machen',
            'sta.heatmap_sub':'Wände: grün/orange/rot je Aussteifung',
            'sta.neutral':'Noch kein Haus gebaut',
            'sta.ok':'Alle Prüfungen plausibel',
            'sta.warn':'Prüfhinweise vorhanden',
            'sta.fail':'Kritische Befunde — Statiker einbeziehen',
            'sta.ok_lbl':'OK',
            'sta.warn_lbl':'Prüfen',
            'sta.fail_lbl':'Kritisch',
            'sta.terrain_open':'Offenes Gelände',
            'sta.terrain_suburb':'Vorort',
            'sta.terrain_city':'Stadt',
            'sta.use_a':'Wohnen',
            'sta.use_b':'Büro',
            'sta.use_c':'Versammlung',
            'sta.mode_de':'DE-V2 – standortbezogen',
            'sta.mode_basic':'Basic – vereinfacht',
            'sta.x_dir':'X (Längsrichtung)',
            'sta.y_dir':'Y (Querrichtung)',
            'sta.set_count':'gesetzt',
            // Openings tabs
            'op.tab_win':'Fenster',
            'op.tab_door':'Türen',
            'op.tab_sky':'Dachfenster',
            'op.touch_hint':'Smartphone/Tablet: Öffnungstyp wählen und Wand kurz antippen. Auswahl-Menü: Wand oder Dach kurz gedrückt halten.',
            'op.face_front':'Vorne','op.face_back':'Hinten','op.face_right':'Rechts','op.face_left':'Links','op.face_roof_front':'Dach vorn','op.face_roof_back':'Dach hinten',
            // Dock
            // Project Meta & Save/Load
            'meta.title':'Projektinformationen',
            'meta.sub':'Angaben zum Projekt & Auftraggeber',
            'meta.project_name':'Projektname',
            'meta.client':'Auftraggeber / Bauherr',
            'meta.address':'Adresse / Standort',
            'meta.date':'Datum',
            'meta.email':'E-Mail',
            'meta.phone':'Telefon',
            'meta.notes':'Notizen',
            'meta.project_number':'Projektnummer',
            'meta.reference':'Aktenzeichen / Referenz',
            'meta.required':'Pflichtfeld',
            'meta.save_btn':'Speichern & weiter',
            'meta.skip_btn':'Überspringen',
            'meta.cancel_btn':'Abbrechen',
            'proj.save_title':'Projekt speichern',
            'proj.load_title':'Projekt laden',
            'proj.saved':'✔ Projekt gespeichert',
            'proj.loaded':'✔ Projekt geladen',
            'proj.load_error':'⚠ Datei konnte nicht geladen werden',
            'proj.no_meta':'Noch kein Projektname vergeben.',
            'proj.print_title':'Projektmappe drucken',
            // Dimensions
            'dim.off':'Maße aus',
            'dim.house':'Hausmaße',
            'dim.opening':'Öffnungsmaße',
            'dim.toggle_tip':'Bemaßung umschalten',
            'dock.nfo':'Übersicht',
            'dock.nfo_tip':'Flächen, Konfiguration & Stückliste'
        },
        en:{
            'dock.config':'Edit',               'dock.config_tip':'Floor plan editor: dimensions, partitions, openings',
            'dock.openings':'Openings',          'dock.openings_tip':'Place Windows & Doors',
            'dock.siteplan':'Site',              'dock.siteplan_tip':'Satellite View & Plot',
            'dock.info':'Info',                  'dock.info_tip':'Project Data',
            'dock.bom':'BOM',                    'dock.bom_tip':'Bill of Materials & Cost',
            'dock.templates':'Templates',        'dock.templates_tip':'Sample Houses · Load · Save',
            'dock.help':'Help',                  'dock.help_tip':'WikiHouse Rules & Assistant',
            'shoc.lc_title':'Country, language & currency', 'shoc.lc_close':'Close',
            'panel.config':'Floor plan',         'panel.config_sub':'Draw your plan, then Apply & Build in the editor',
            'panel.openings':'Windows & Doors',  'panel.siteplan':'Site Plan',
            'panel.siteplan_sub':'Satellite Image & Plot',
            'panel.info':'Project Data',         'panel.info_sub':'Live Overview',
            'panel.bom':'Bill of Materials',     'panel.bom_sub':'Material Calculation — WikiHouse Data',
            'panel.templates':'Templates & Projects',
            'panel.templates_sub':'Sample Houses · Load / Save Your Project',
            'panel.help':'WikiHouse Help',       'panel.help_sub':'Rules · Assistant · Explanations',
            'tpl.presets':'\uD83C\uDFE0 Sample Houses',
            'tpl.choose':'\uD83C\uDFE0 Choose Sample House',
            'tpl.choose_sub':'11 ready-made designs to choose from',
            'tpl.project':'\uD83D\uDCBE Project',
            'tpl.save':'\uD83D\uDCBE Save Project (.snaphouse)',
            'tpl.load':'\uD83D\uDCC2 Load Project',
            'op.delete':'Delete Opening',       'op.click_to_del':'Click on window / door',
            'op.placed':'Placed:',              'op.clear_all':'Clear all',
            'op.roof_note':'Click on roof tile',
            'op.tool_hint':'Choose tool · Click wall',
            'op.go_editor':'Open editor',
            'op.need_house':'First use <strong>Edit</strong> to apply and build your house. Then place windows and doors here.',
            'price.label':'Est. Price',
            'btn.save':'Save','btn.load':'Load','order.btn':'Project enquiry',
            'ui.lang_lbl':'Language / Currency','ui.lang_curr_tip':'Select language & currency',
            'ui.configurator_tag':'Configurator',
            'start.hint':'Build your own house',
            'start.hint_sub':'Configure system, size and roof in just a few steps.',
            'start.b1':'Visualize instantly',
            'start.b2':'See your estimated price',
            'start.b3':'Get your material list automatically',
            'start.btn_tpl':'Choose Sample House',
            'start.btn_new':'Configure Your Own House',
            'bom.open_calc':'📋 Open Full Calculation',
            'bom.open_calc_sub':'Detailed cost breakdown · Print / PDF · Settings',
            'bom.cost_summary':'Cost Summary',
            'bom.mat_wood':'Material (Wood)',
            'bom.cnc':'CNC Machining',
            'bom.total':'Total (incl. Assembly)',
            'bom.col_block':'Block',
            'bom.col_qty':'Qty.',
            'bom.col_cost':'Cost',
            'bom.types':'Types',
            'bom.wall':'Walls','bom.roof':'Roof','bom.floor':'Floors',
            'bom.windows':'Windows & Doors','bom.stair':'Stairs','bom.other':'Other',
            'bom.unknown_db':'⚠ Not in Database',
            'bom.no_house':'⬜ No house built — click "Build House" to load the BOM.',
            'bom.disclaimer':'Estimates from WikiHouse DB v0.2.2 · indicative only',
            'bom.blocks':'Blocks',
            'help.bracing':'Bracing',
            'help.openings':'Windows & Doors',
            'help.spans':'Spans',
            'help.material':'Material & Construction',
            'help.storeys':'Multi-Storey',
            'help.errors':'Common Error Messages',
            'help.guides':'Sources',
            'help.r_brace1':'1 storey: min. 1.8 m (3 modules) continuous solid wall per wall',
            'help.r_brace2':'1 storey alternative: 2 × min. 1.2 m (2 modules) solid wall',
            'help.r_brace3':'2 storey ground floor: min. 3.6 m (6 modules) or 50% of wall length',
            'help.r_brace4':'2 storey alternative: 2 × 2.4 m (4 modules) solid wall',
            'help.r_brace5':'3 storeys: structural engineer required — not configurable here',
            'help.t_brace1':'Solid wall = wall section without windows or doors. Corners count as solid wall.',
            'help.t_brace2':'The more open walls, the more load on remaining solid sections.',
            'help.r_op1':'Between two openings there must be at least 1 full wall module (600 mm)',
            'help.r_op2':'Openings must not extend beyond the wall end',
            'help.r_op3':'Start position + opening width must be less than wall length',
            'help.r_op4':'Many roof windows in a row reduce bracing performance',
            'help.t_op1':'WikiHouse windows are deliberately narrow and tall (less heat loss).',
            'help.t_op2':'Wide openings require special lintels — always consult a structural engineer.',
            'help.r_span1':'Roof modules: max. span 3.0 m (bearing to ridge)',
            'help.r_span2':'Ridge beam: max. 6.3 m (post to post)',
            'help.r_span3':'Floor modules: span equals building width — smaller is better',
            'help.t_span1':'Span affects section sizes — XXXS/XXS = smaller, L/XL = larger.',
            'help.r_mat1':'All walls and floors: 18 mm structural plywood (OSB3 or WISA)',
            'help.r_mat2':'Insulation 250 mm (Skylark 250) or 200 mm (Skylark 200)',
            'help.r_mat3':'Floor surface: min. 380 mm above ground level (moisture / flooding)',
            'help.t_mat1':'All external walls are load-bearing — none may be removed.',
            'help.r_st1':'1 storey: standard rules from this help section',
            'help.r_st2':'2 storeys: stricter bracing requirements on ground floor (50% solid)',
            'help.r_st3':'3+ storeys: structural engineer mandatory — no standard rules apply',
            'help.t_st1':'For 2 storeys: plan ground floor openings with extra care.',
            'help.err1_t':'"Opening extends beyond wall end"',
            'help.err1_d':'The chosen position is too close to the edge. Wall length = modules × 600 mm. Position + window width must be less.',
            'help.err2_t':'"Insufficient solid wall (bracing)"',
            'help.err2_d':'After placing this opening, the remaining solid wall would be too short. Choose a smaller opening or place it elsewhere.',
            'help.err3_t':'"Too close to another opening"',
            'help.err3_d':'There must be at least 1 module (600 mm) of solid wall between two openings.',
            'help.sources':'Rules per WikiHouse Design Guide + Guide for Structural Engineers. All values are planning estimates. Official building permits and a certified structural engineer\'s report are required and cannot be replaced by this configurator.',
            'help.quickstart':'Quick Start',
            'help.design':'Design & System',
            'help.structure':'Structure',
            'help.envelope':'Build & Envelope',
            'help.manufacture':'Manufacturing & Assembly',
            'help.rules':'Rules & Responsibility',
            'help.ask_title':'Guide Assistant',
            'help.ask_ph':'Ask a question about the WikiHouse system...',
            'help.ask_btn':'Ask assistant',
            'help.mode_short':'Short answer',
            'help.mode_deep':'Technical detail',
            'help.mode_guide':'Guide topic',
            'help.ctx_hint':'Context',
            'help.assistant_open':'Open assistant',
            'help.reload':'Reload guides',
            'help.ask_empty':'Please enter a question',
            'help.reload_done':'Guide modules reloaded',
            'help.quick_help':'Quick help',
            'help.learn_more':'Learn more',
            'help.open_guide':'Open guide',
            'help.ctx_roof':'Roof',
            'help.ctx_storey':'Storeys',
            'help.ctx_dim':'Dimensioning',
            'help.ctx_face':'Face',
            'help.ctx_expert':'Expert',
            'help.ctx_skylight':'Skylight',
            // Kalkulation Modal
            'kalk.title':'WikiHouse Skylark — Cost Calculator',
            'kalk.sub':'Material choice · Hourly rates · Quantities · Price calculation',
            'kalk.btn_print':'🖨 Print / PDF',
            'kalk.btn_close':'✕ Close',
            'kalk.s_wood':'🪵 Sheet material',
            'kalk.s_insul':'🧊 Insulation',
            'kalk.s_fix':'🔩 Fixings',
            'kalk.s_rates':'👷 Hourly rates & VAT',
            'kalk.wood_osb':'OSB (sheet)',
            'kalk.wood_sph':'Plywood (sheet)',
            'kalk.lbl_nails':'Nails / Screws',
            'kalk.lbl_cnc':'CNC machine',
            'kalk.lbl_cnc_kw':'CNC power ⚡',
            'kalk.lbl_cnc_kw_tip':'CNC machine power consumption in kW',
            'kalk.lbl_elec':'Electricity price ⚡',
            'kalk.lbl_elec_tip':'Net electricity price per kWh',
            'kalk.lbl_labour':'Assembly',
            'kalk.lbl_vat':'VAT',
            'kalk.unit_pl':'€/sheet',
            'kalk.unit_sqm':'€/m²',
            'kalk.unit_pack':'€/pack',
            'kalk.unit_h':'€/h',
            'kalk.unit_kwh':'€/kWh',
            'kalk.unit_pct':'%',
            'kalk.sum_pos':'Line items',
            'kalk.sum_stk':'Total pieces',
            'kalk.sum_mat':'Material',
            'kalk.sum_mh':'Machine time',
            'kalk.sum_mc':'Machine cost',
            'kalk.sum_ec':'CNC electricity ⚡',
            'kalk.sum_ah':'Assembly time',
            'kalk.sum_ac':'Assembly cost',
            'kalk.sum_net':'Net total',
            'kalk.sum_gross':'★ Gross total',
            'kalk.btn_reset':'↺ Reset',
            'kalk.btn_save':'💾 Save settings',
            'kalk.btn_saved':'✓ Saved!',
            'kalk.filter_search':'Search component …',
            'kalk.filter_allseries':'All series',
            'kalk.filter_alltypes':'All types',
            'kalk.filter_sel':'In house only',
            'kalk.cnt_parts':'components',
            'kalk.col_qty':'Qty',
            'kalk.col_name':'Name',
            'kalk.col_series':'Series',
            'kalk.col_type':'Type',
            'kalk.col_desc':'Description',
            'kalk.col_kg':'kg',
            'kalk.col_boards':'Sheets',
            'kalk.col_insul':'Insul. m²',
            'kalk.col_mh':'Mach. h',
            'kalk.col_ah':'Asm. h',
            'kalk.col_mat':'Material €',
            'kalk.col_mc':'Machine €',
            'kalk.col_ac':'Assembly €',
            'kalk.col_tot':'Unit total €',
            'kalk.col_pos':'Position €',
            'kalk.type_wall':'Wall',
            'kalk.type_floor':'Floor',
            'kalk.type_roof':'Roof',
            'kalk.type_stair':'Stair',
            'kalk.type_win':'Window/Door',
            'kalk.type_other':'Other',
            'kalk.empty':'No components found',
            'kalk.btn_herrmann':'Apply HERRMANN prices',
            'kalk.btn_admin':'Price maintenance',
            'kalk.sum_kg':'Weight (kg)',
            'kalk.sum_ekwh':'Electricity (kWh)',
            'kalk.sum_stromc':'Electricity cost',
            'kalk.lbl_kwh_mh':'kWh / machine h',
            'kalk.insul_mw':'Mineral wool',
            'kalk.insul_hw':'Wood fibre',
            'kalk.insul_pe':'Polyester',
            'kalk.price_note':'You may edit customer values. For order requests and HERRMANN PDFs, the HERRMANN SARL list prices apply.',
            'kalk.admin_title':'HERRMANN price maintenance',
            'kalk.admin_sub':'Edit list prices and export JSON for kalkulation/herrmann_preise.json.',
            'kalk.admin_editor':'Editor initials',
            'kalk.admin_note_lbl':'Note',
            'kalk.admin_check':'Validate prices',
            'kalk.admin_export':'Download JSON',
            'kalk.admin_ready':'Ready.',
            'kalk.col_ekwh':'Elec. kWh',
            'kalk.col_strom_e':'Elec. €',
            'kalk.serie_250':'Skylark 250',
            'kalk.serie_200':'Skylark 200',
            'kalk.serie_150':'Skylark 150',
            'kalk.active_osb':'Active: OSB',
            'kalk.active_sph':'Active: plywood',
            'kalk.herrmann_status':'HERRMANN list prices applied',
            'order.toast_print':'Generating print views …',
            'order.toast_popup':'Pop-up blocked: print window could not open',
            'order.mode_herrmann':'HERRMANN SARL list prices',
            'order.mode_custom':'Customer / test estimate',
            'order.price_stand':'Price date',
            'order.editor_abbr':'Initials',
            'order.mode_custom_hint':'Values entered in the configurator',
            'order.material_plywood':'Plywood',
            'order.material_pencil':'Pencil',
            'order.material_outline':'Outlines',
            'kalk.tsd':'k',
            'kalk.admin_err_title':'Error',
            'kalk.admin_check_ok':'OK. The price file is complete. Path: kalkulation/herrmann_preise.json',
            'kalk.admin_export_ok':'JSON downloaded. Replace kalkulation/herrmann_preise.json in your PlayCanvas project folder.',
            'kalk.admin_export_fail':'JSON download failed.',
            'kalk.admin_err_validate':'Validation error',
            'vc.c_n':'N',
            'vc.c_s':'S',
            'vc.c_e':'E',
            'vc.c_w':'W',
            'vc.view':'View',
            'vc.tip_toggle':'Show or hide camera controls',
            'vc.tip_3d':'3D view',
            'vc.tip_top':'Top plan view',
            'vc.tip_n':'North view',
            'vc.tip_s':'South view',
            'vc.tip_e':'East view',
            'vc.tip_w':'West view',
            'vc.lbl_top':'Top',
            'vc.lbl_3d':'3D',
            // Config panel
            'cfg.sys':'Build System',
            'cfg.look':'Panel Look',
            'cfg.span':'Span',
            'cfg.floors':'Storeys',
            'cfg.length':'Length (× 600 mm)',
            'cfg.basefloor':'Build base floor (FLOOR + END 0)',
            'cfg.roof':'Roof Type',
            'cfg.wallh':'Wall Height per Storey',
            'cfg.slope':'Slope Direction',
            'cfg.openings_hdr':'Windows & Doors',
            'cfg.sky_hdr':'☀ Skylights',
            // Roof types
            'roof.saddle':'Pitched Roof 42°',
            'roof.flat1':'Flat Roof 1°',
            'roof.flat':'Plateau',
            'roof.flat10':'Mono-pitch 10°',
            // Build buttons
            'btn.build':'🏗️ Build House',
            'btn.clear':'🗑️ Clear House',
            // Map panel
            'map.sat':'Satellite View',
            'map.sat_label':'Show Satellite Image',
            'map.esri':'ESRI World Imagery · free',
            'map.addr':'Address',
            'map.search_btn':'Search',
            'map.placeholder':'Search address to load map',
            'map.orient':'Orientation (North)',
            'map.load_btn':'🛰️ Load Satellite Image',
            'map.move_btn':'✋ Move',
            'map.sat_on':'Satellite view active — enter address',
            'map.sat_off':'Satellite view deactivated',
            'map.not_found':'❌ Address not found',
            'map.addr_first':'Please search address first',
            'map.addr_ph':'Street, city, ZIP…',
            'map.fixed_toast':'Map fixed ✓',
            'map.drag_toast':'Drag with left mouse button to move',
            'msg.addr_required':'Please enter address',
            'map.fix_btn':'Fix (close)',
            // Info / NFO rows
            'nfo.system':'System',
            'nfo.span':'Span',
            'nfo.length':'Length',
            'nfo.floors':'Storeys',
            'nfo.roof':'Roof',
            'nfo.mat':'Material',
            'nfo.openings':'Openings',
            'nfo.floor_area':'Floor Area per Storey',
            'nfo.total_area':'Total Floor Area',
            'nfo.roof_area':'Roof Area',
            'nfo.wall_area':'Wall Area (total)',
            'nfo.opening_area':'Opening Area (total)',
            'nfo.area_hdr':'Areas',
            'nfo.config_hdr':'Configuration',
            'nfo.print_btn':'🖨 Print / PDF',
            'nfo.save_btn':'💾 Export',
            // Confirmation dialog
            'dlg.title':'⚠️ Openings will be deleted',
            'dlg.cancel':'Cancel',
            'dlg.rebuild':'Delete & Rebuild',
            'dlg.rebuild_msg_1':'The house will be rebuilt. All ',
            'dlg.rebuild_msg_openings':'placed openings',
            'dlg.rebuild_msg_2':' (windows, doors, skylights) will be permanently deleted.',
            // Statik panel
            'sta.title':'Pre-Structural',
            'sta.sub':'Qualitative pre-check per WikiHouse principles · EN 1990',
            'sta.no_house':'No Building Analysed',
            'sta.no_house_hint':'Click "Build Modules" to start the structural pre-check.',
            'sta.walls':'Walls',
            'sta.openings_lbl':'Openings',
            'sta.members':'Members',
            'sta.loads':'Load Assumptions',
            'sta.snow':'Snow',
            'sta.wind':'Wind',
            'sta.dead':'Dead Load',
            'sta.live':'Live Load',
            'sta.hints':'⚠ Notices',
            'sta.no_crits':'✓ No critical notices',
            'sta.location':'Location · Germany',
            'sta.snow_zone':'Snow Zone',
            'sta.wind_zone':'Wind Zone',
            'sta.terrain_lbl':'Terrain',
            'sta.usage':'Usage',
            'sta.loadmode':'Load Mode',
            'sta.disclaimer':'Pre-check per EN 1990/1991/1995 · Not an official structural certification',
            'sta.heatmap':'Heatmap',
            'sta.heatmap_lbl':'Visualise Bracing Score',
            'sta.heatmap_sub':'Walls: green/orange/red by bracing score',
            'sta.neutral':'No house built yet',
            'sta.ok':'All checks plausible',
            'sta.warn':'Notices available',
            'sta.fail':'Critical findings — consult engineer',
            'sta.ok_lbl':'OK',
            'sta.warn_lbl':'Check',
            'sta.fail_lbl':'Critical',
            'sta.terrain_open':'Open Terrain',
            'sta.terrain_suburb':'Suburban',
            'sta.terrain_city':'Urban',
            'sta.use_a':'Residential',
            'sta.use_b':'Office',
            'sta.use_c':'Assembly',
            'sta.mode_de':'DE-V2 – site-specific',
            'sta.mode_basic':'Basic – simplified',
            'sta.x_dir':'X (Longitudinal)',
            'sta.y_dir':'Y (Transverse)',
            'sta.set_count':'placed',
            // Openings tabs
            'op.tab_win':'Windows',
            'op.tab_door':'Doors',
            'op.tab_sky':'Skylights',
            'op.touch_hint':'Phone/tablet: choose an opening type and tap the wall. Hold a wall or roof briefly to open the selection menu.',
            'op.face_front':'Front','op.face_back':'Back','op.face_right':'Right','op.face_left':'Left','op.face_roof_front':'Roof front','op.face_roof_back':'Roof back',
            // Dock
            // Project Meta & Save/Load
            'meta.title':'Project Information',
            'meta.sub':'Project & Client Details',
            'meta.project_name':'Project Name',
            'meta.client':'Client / Owner',
            'meta.address':'Address / Location',
            'meta.date':'Date',
            'meta.email':'Email',
            'meta.phone':'Phone',
            'meta.notes':'Notes',
            'meta.project_number':'Project Number',
            'meta.reference':'Reference / File ID',
            'meta.required':'Required',
            'meta.save_btn':'Save & continue',
            'meta.skip_btn':'Skip',
            'meta.cancel_btn':'Cancel',
            'proj.save_title':'Save Project',
            'proj.load_title':'Load Project',
            'proj.saved':'\u2714 Project saved',
            'proj.loaded':'\u2714 Project loaded',
            'proj.load_error':'\u26a0 Could not load file',
            'proj.no_meta':'No project name set yet.',
            'proj.print_title':'Print Project Dossier',
            // Dimensions
            'dim.off':'Dims off',
            'dim.house':'House dims',
            'dim.opening':'Opening dims',
            'dim.toggle_tip':'Toggle dimensions',
            'dock.nfo':'Overview',
            'dock.nfo_tip':'Areas, Configuration & BOM'
        },
        fr:{
            'dock.config':'Éditer',             'dock.config_tip':'Éditeur de plan : dimensions, cloisons, ouvertures',
            'dock.openings':'Ouvertures',        'dock.openings_tip':'Placer Fenêtres & Portes',
            'dock.siteplan':'Plan',              'dock.siteplan_tip':'Vue Satellite & Terrain',
            'dock.info':'Info',                  'dock.info_tip':'Données Projet',
            'dock.bom':'BOM',                    'dock.bom_tip':'Liste des Matériaux & Coûts',
            'dock.templates':'Modèles',          'dock.templates_tip':'Maisons Exemples · Charger · Sauver',
            'dock.help':'Aide',                  'dock.help_tip':'Règles WikiHouse & Assistant',
            'shoc.lc_title':'Pays, langue et devise', 'shoc.lc_close':'Fermer',
            'panel.config':'Plan',               'panel.config_sub':'Dessinez le plan, puis validez dans l’éditeur',
            'panel.openings':'Fenêtres & Portes','panel.siteplan':'Plan de Site',
            'panel.siteplan_sub':'Image Satellite & Terrain',
            'panel.info':'Données Projet',       'panel.info_sub':'Vue en direct',
            'panel.bom':'Liste des Matériaux',   'panel.bom_sub':'Calcul des matériaux — WikiHouse',
            'panel.templates':'Modèles & Projets',
            'panel.templates_sub':'Maisons Exemples · Charger/Sauver Votre Projet',
            'panel.help':'Aide WikiHouse',       'panel.help_sub':'Règles · Assistant · Explications',
            'tpl.presets':'\uD83C\uDFE0 Maisons Exemples',
            'tpl.choose':'\uD83C\uDFE0 Choisir une Maison Exemple',
            'tpl.choose_sub':'11 conceptions prêtes à l\'emploi',
            'tpl.project':'\uD83D\uDCBE Projet',
            'tpl.save':'\uD83D\uDCBE Sauver le Projet (.snaphouse)',
            'tpl.load':'\uD83D\uDCC2 Charger le Projet',
            'op.delete':'Supprimer Ouverture',  'op.click_to_del':'Cliquer sur fenêtre / porte',
            'op.placed':'Placé:',               'op.clear_all':'Tout effacer',
            'op.roof_note':'Cliquer sur tuile de toit',
            'op.tool_hint':'Choisir outil · Cliquer mur',
            'op.go_editor':'Ouvrir l’éditeur',
            'op.need_house':'Utilisez d’abord <strong>Éditer</strong> pour appliquer et construire la maison. Ensuite placez les ouvertures ici.',
            'price.label':'Prix estimatif',
            'btn.save':'Enregistrer','btn.load':'Charger','order.btn':'Demande de projet',
            'ui.lang_lbl':'Langue / Devise','ui.lang_curr_tip':'Choisir la langue & la devise',
            'ui.configurator_tag':'Configurateur',
            'start.hint':'Construisez votre maison',
            'start.hint_sub':'Configurez le système, la taille et le toit en quelques étapes.',
            'start.b1':'Visualisez immédiatement',
            'start.b2':'Voyez votre prix estimatif',
            'start.b3':'Obtenez votre liste de matériaux',
            'start.btn_tpl':'Choisir une maison exemple',
            'start.btn_new':'Configurer votre propre maison',
            'bom.open_calc':'📋 Ouvrir le calcul complet',
            'bom.open_calc_sub':'Détail des coûts · Imprimer / PDF · Paramètres',
            'bom.cost_summary':'Récapitulatif des coûts',
            'bom.mat_wood':'Matériau (Bois)',
            'bom.cnc':'Usinage CNC',
            'bom.total':'Total (montage inclus)',
            'bom.col_block':'Bloc',
            'bom.col_qty':'Qté',
            'bom.col_cost':'Coût',
            'bom.types':'Types',
            'bom.wall':'Murs','bom.roof':'Toit','bom.floor':'Planchers',
            'bom.windows':'Fenêtres & Portes','bom.stair':'Escaliers','bom.other':'Autre',
            'bom.unknown_db':'⚠ Non dans la base de données',
            'bom.no_house':'⬜ Aucune maison construite — cliquez sur « Construire » pour charger la BOM.',
            'bom.disclaimer':'Estimations WikiHouse DB v0.2.2 · à titre indicatif',
            'bom.blocks':'Blocs',
            'help.bracing':'Contreventement',
            'help.openings':'Fenêtres & Portes',
            'help.spans':'Portées',
            'help.material':'Matériaux & Construction',
            'help.storeys':'Multi-Niveaux',
            'help.errors':'Messages d\'erreur courants',
            'help.guides':'Sources',
            'help.r_brace1':'1 niveau : min. 1,8 m (3 modules) de mur plein continu par mur',
            'help.r_brace2':'1 niveau alternatif : 2 × min. 1,2 m (2 modules) de mur plein',
            'help.r_brace3':'2 niveaux RDC : min. 3,6 m (6 modules) ou 50 % de la longueur du mur',
            'help.r_brace4':'2 niveaux alternatif : 2 × 2,4 m (4 modules) de mur plein',
            'help.r_brace5':'3 niveaux : ingénieur en structure requis — non configurable ici',
            'help.t_brace1':'Mur plein = section sans fenêtres ni portes. Les coins comptent comme mur plein.',
            'help.t_brace2':'Plus il y a de murs ouverts, plus la charge sur les sections pleines est importante.',
            'help.r_op1':'Entre deux ouvertures il doit rester au moins 1 module de mur plein (600 mm)',
            'help.r_op2':'Les ouvertures ne doivent pas dépasser l\'extrémité du mur',
            'help.r_op3':'Position de départ + largeur de l\'ouverture doit être inférieure à la longueur du mur',
            'help.r_op4':'De nombreuses fenêtres de toit en rangée réduisent le contreventement',
            'help.t_op1':'Les fenêtres WikiHouse sont délibérément étroites et hautes (moins de pertes de chaleur).',
            'help.t_op2':'Les ouvertures larges nécessitent des linteaux spéciaux — toujours consulter un ingénieur.',
            'help.r_span1':'Modules de toit : portée max. 3,0 m (appui jusqu\'au faîtage)',
            'help.r_span2':'Poutre faîtière : max. 6,3 m (poteau à poteau)',
            'help.r_span3':'Modules de plancher : portée = largeur du bâtiment — plus petit est mieux',
            'help.t_span1':'La portée influe sur les sections — XXXS/XXS = plus petit, L/XL = plus grand.',
            'help.r_mat1':'Tous les murs et planchers : contreplaqué structurel 18 mm (OSB3 ou WISA)',
            'help.r_mat2':'Isolation 250 mm (Skylark 250) ou 200 mm (Skylark 200)',
            'help.r_mat3':'Plancher : min. 380 mm au-dessus du sol (humidité / inondation)',
            'help.t_mat1':'Tous les murs extérieurs sont porteurs — aucun ne peut être retiré.',
            'help.r_st1':'1 niveau : règles standard de cette section d\'aide',
            'help.r_st2':'2 niveaux : exigences de contreventement plus strictes au RDC (50% plein)',
            'help.r_st3':'3+ niveaux : ingénieur en structure obligatoire — aucune règle standard',
            'help.t_st1':'Pour 2 niveaux : planifier les ouvertures du RDC avec un soin particulier.',
            'help.err1_t':'« L\'ouverture dépasse l\'extrémité du mur »',
            'help.err1_d':'La position choisie est trop proche du bord. Longueur du mur = modules × 600 mm. Position + largeur fenêtre doit être inférieure.',
            'help.err2_t':'« Mur plein insuffisant (contreventement) »',
            'help.err2_d':'Après cette ouverture, le mur plein restant serait trop court. Choisir une ouverture plus petite ou la placer ailleurs.',
            'help.err3_t':'« Trop proche d\'une autre ouverture »',
            'help.err3_d':'Il doit rester au moins 1 module (600 mm) de mur plein entre deux ouvertures.',
            'help.sources':'Règles selon le WikiHouse Design Guide + Guide for Structural Engineers. Toutes les valeurs sont des estimations de planification. Un permis de construire officiel et un rapport d\'ingénieur en structure certifié sont requis et ne peuvent être remplacés par ce configurateur.',
            'help.quickstart':'Demarrage rapide',
            'help.design':'Conception & Systeme',
            'help.structure':'Construction',
            'help.envelope':'Montage & Enveloppe',
            'help.manufacture':'Fabrication & Assemblage',
            'help.rules':'Regles & Responsabilite',
            'help.ask_title':'Assistant Guide',
            'help.ask_ph':'Posez une question sur le systeme WikiHouse...',
            'help.ask_btn':'Demander a l assistant',
            'help.mode_short':'Version courte',
            'help.mode_deep':'Detail technique',
            'help.mode_guide':'Theme du guide',
            'help.ctx_hint':'Contexte',
            'help.assistant_open':'Ouvrir l assistant',
            'help.reload':'Recharger les guides',
            'help.ask_empty':'Veuillez saisir une question',
            'help.reload_done':'Modules guide recharges',
            'help.quick_help':'Aide rapide',
            'help.learn_more':'En savoir plus',
            'help.open_guide':'Ouvrir le guide',
            'help.ctx_roof':'Toit',
            'help.ctx_storey':'Niveaux',
            'help.ctx_dim':'Cotation',
            'help.ctx_face':'Face',
            'help.ctx_expert':'Expert',
            'help.ctx_skylight':'Fenetre de toit',
            // Kalkulation Modal
            'kalk.title':'WikiHouse Skylark — Calculateur de coûts',
            'kalk.sub':'Matériaux · Taux horaires · Quantités · Calcul des prix',
            'kalk.btn_print':'🖨 Imprimer / PDF',
            'kalk.btn_close':'✕ Fermer',
            'kalk.s_wood':'🪵 Panneau structurel',
            'kalk.s_insul':'🧊 Isolation',
            'kalk.s_fix':'🔩 Fixations',
            'kalk.s_rates':'👷 Taux horaires & TVA',
            'kalk.wood_osb':'OSB (panneau)',
            'kalk.wood_sph':'Contreplaqué (panneau)',
            'kalk.lbl_nails':'Clous / Vis',
            'kalk.lbl_cnc':'Machine CNC',
            'kalk.lbl_cnc_kw':'Puissance CNC ⚡',
            'kalk.lbl_cnc_kw_tip':'Consommation électrique de la machine CNC en kW',
            'kalk.lbl_elec':'Prix de l\'électricité ⚡',
            'kalk.lbl_elec_tip':'Prix net de l\'électricité par kWh',
            'kalk.lbl_labour':'Assemblage',
            'kalk.lbl_vat':'TVA',
            'kalk.unit_pl':'€/pan.',
            'kalk.unit_sqm':'€/m²',
            'kalk.unit_pack':'€/pack',
            'kalk.unit_h':'€/h',
            'kalk.unit_kwh':'€/kWh',
            'kalk.unit_pct':'%',
            'kalk.sum_pos':'Lignes',
            'kalk.sum_stk':'Total pièces',
            'kalk.sum_mat':'Matériaux',
            'kalk.sum_mh':'Temps machine',
            'kalk.sum_mc':'Coût machine',
            'kalk.sum_ec':'Électricité CNC ⚡',
            'kalk.sum_ah':'Temps assemblage',
            'kalk.sum_ac':'Coût assemblage',
            'kalk.sum_net':'Total HT',
            'kalk.sum_gross':'★ Total TTC',
            'kalk.btn_reset':'↺ Réinitialiser',
            'kalk.btn_save':'💾 Enregistrer les paramètres',
            'kalk.btn_saved':'✓ Enregistré !',
            'kalk.filter_search':'Rechercher un composant …',
            'kalk.filter_allseries':'Toutes les séries',
            'kalk.filter_alltypes':'Tous les types',
            'kalk.filter_sel':'Dans la maison seulement',
            'kalk.cnt_parts':'composants',
            'kalk.col_qty':'Qté',
            'kalk.col_name':'Désignation',
            'kalk.col_series':'Série',
            'kalk.col_type':'Type',
            'kalk.col_desc':'Description',
            'kalk.col_kg':'kg',
            'kalk.col_boards':'Panneaux',
            'kalk.col_insul':'Isol. m²',
            'kalk.col_mh':'H. mach.',
            'kalk.col_ah':'H. asm.',
            'kalk.col_mat':'Matériau €',
            'kalk.col_mc':'Machine €',
            'kalk.col_ac':'Assemblage €',
            'kalk.col_tot':'Total/U €',
            'kalk.col_pos':'Position €',
            'kalk.type_wall':'Mur',
            'kalk.type_floor':'Plancher',
            'kalk.type_roof':'Toit',
            'kalk.type_stair':'Escalier',
            'kalk.type_win':'Fenêtre/Porte',
            'kalk.type_other':'Autre',
            'kalk.empty':'Aucun composant trouvé',
            'kalk.btn_herrmann':'Appliquer tarifs HERRMANN',
            'kalk.btn_admin':'Gestion des prix',
            'kalk.sum_kg':'Poids (kg)',
            'kalk.sum_ekwh':'Électricité (kWh)',
            'kalk.sum_stromc':'Coût électricité',
            'kalk.lbl_kwh_mh':'kWh / h machine',
            'kalk.insul_mw':'Laine minérale',
            'kalk.insul_hw':'Fibre de bois',
            'kalk.insul_pe':'Polyester',
            'kalk.price_note':'Valeurs modifiables. Les demandes de commande et les PDF HERRMANN utilisent les tarifs HERRMANN SARL.',
            'kalk.admin_title':'Gestion des prix HERRMANN',
            'kalk.admin_sub':'Modifier les tarifs et exporter le JSON vers kalkulation/herrmann_preise.json.',
            'kalk.admin_editor':'Initiales',
            'kalk.admin_note_lbl':'Note',
            'kalk.admin_check':'Vérifier les prix',
            'kalk.admin_export':'Télécharger le JSON',
            'kalk.admin_ready':'Prêt.',
            'kalk.col_ekwh':'Élec. kWh',
            'kalk.col_strom_e':'Élec. €',
            'kalk.serie_250':'Skylark 250',
            'kalk.serie_200':'Skylark 200',
            'kalk.serie_150':'Skylark 150',
            'kalk.active_osb':'Actif : OSB',
            'kalk.active_sph':'Actif : contreplaqué',
            'kalk.herrmann_status':'Tarifs HERRMANN appliqués',
            'order.toast_print':'Génération des vues d’impression…',
            'order.toast_popup':'Pop-up bloqué : la fenêtre d’impression n’a pas pu s’ouvrir',
            'order.mode_herrmann':'Tarifs HERRMANN SARL',
            'order.mode_custom':'Devis client / test',
            'order.price_stand':'Date des prix',
            'order.editor_abbr':'Initiales',
            'order.mode_custom_hint':'Valeurs saisies dans le configurateur',
            'order.material_plywood':'Contreplaqué',
            'order.material_pencil':'Crayon',
            'order.material_outline':'Contours',
            'kalk.tsd':'k',
            'kalk.admin_err_title':'Erreur',
            'kalk.admin_check_ok':'OK. Fichier de prix complet. Emplacement : kalkulation/herrmann_preise.json',
            'kalk.admin_export_ok':'JSON téléchargé. Remplacez kalkulation/herrmann_preise.json dans le projet PlayCanvas.',
            'kalk.admin_export_fail':'Échec du téléchargement JSON.',
            'kalk.admin_err_validate':'Erreur de validation',
            'vc.c_n':'N',
            'vc.c_s':'S',
            'vc.c_e':'E',
            'vc.c_w':'O',
            'vc.view':'Vue',
            'vc.tip_toggle':'Afficher ou masquer les contrôles caméra',
            'vc.tip_3d':'Vue 3D',
            'vc.tip_top':'Vue de dessus',
            'vc.tip_n':'Vue nord',
            'vc.tip_s':'Vue sud',
            'vc.tip_e':'Vue est',
            'vc.tip_w':'Vue ouest',
            'vc.lbl_top':'Dessus',
            'vc.lbl_3d':'3D',
            // Config panel
            'cfg.sys':'Système de construction',
            'cfg.look':'Aspect du panneau',
            'cfg.span':'Portée',
            'cfg.floors':'Niveaux',
            'cfg.length':'Longueur (× 600 mm)',
            'cfg.basefloor':'Construire le plancher de base (FLOOR + END 0)',
            'cfg.roof':'Type de toit',
            'cfg.wallh':'Hauteur de mur par niveau',
            'cfg.slope':'Direction de pente',
            'cfg.openings_hdr':'Fenêtres & Portes',
            'cfg.sky_hdr':'☀ Lucarnes',
            // Roof types
            'roof.saddle':'Toit à deux pentes 42°',
            'roof.flat1':'Toit plat 1°',
            'roof.flat':'Plateau',
            'roof.flat10':'Toit monopente 10°',
            // Build buttons
            'btn.build':'🏗️ Construire la maison',
            'btn.clear':'🗑️ Effacer la maison',
            // Map panel
            'map.sat':'Vue Satellite',
            'map.sat_label':'Afficher l\'image satellite',
            'map.esri':'ESRI World Imagery · gratuit',
            'map.addr':'Adresse',
            'map.search_btn':'Rechercher',
            'map.placeholder':'Rechercher une adresse pour charger la carte',
            'map.orient':'Orientation (Nord)',
            'map.load_btn':'🛰️ Charger l\'image satellite',
            'map.move_btn':'✋ Déplacer',
            'map.sat_on':'Vue satellite active — entrer une adresse',
            'map.sat_off':'Vue satellite désactivée',
            'map.not_found':'❌ Adresse introuvable',
            'map.addr_first':'Veuillez d\'abord rechercher une adresse',
            'map.fix_btn':'Fixer (fermer)',
            'map.addr_ph':'Rue, ville, code postal…',
            'map.fixed_toast':'Carte fixée ✓',
            'map.drag_toast':'Glisser avec le bouton gauche pour déplacer',
            'msg.addr_required':'Veuillez saisir une adresse',
            // Info / NFO rows
            'nfo.system':'Système',
            'nfo.span':'Portée',
            'nfo.length':'Longueur',
            'nfo.floors':'Niveaux',
            'nfo.roof':'Toit',
            'nfo.mat':'Matériau',
            'nfo.openings':'Ouvertures',
            'nfo.floor_area':'Surface par niveau',
            'nfo.total_area':'Surface totale',
            'nfo.roof_area':'Surface du toit',
            'nfo.wall_area':'Surface des murs (total)',
            'nfo.opening_area':'Surface des ouvertures (total)',
            'nfo.area_hdr':'Surfaces',
            'nfo.config_hdr':'Configuration',
            'nfo.print_btn':'🖨 Imprimer / PDF',
            'nfo.save_btn':'💾 Exporter',
            // Confirmation dialog
            'dlg.title':'⚠️ Les ouvertures seront supprimées',
            'dlg.cancel':'Annuler',
            'dlg.rebuild':'Supprimer & Reconstruire',
            'dlg.rebuild_msg_1':'La maison sera reconstruite. Toutes les ',
            'dlg.rebuild_msg_openings':'ouvertures placées',
            'dlg.rebuild_msg_2':' (fenêtres, portes, lucarnes) seront supprimées définitivement.',
            // Statik panel
            'sta.title':'Pré-structure',
            'sta.sub':'Pré-vérification qualitative selon WikiHouse · EN 1990',
            'sta.no_house':'Aucun bâtiment analysé',
            'sta.no_house_hint':'Cliquez « Construire les modules » pour démarrer la pré-vérification.',
            'sta.walls':'Murs',
            'sta.openings_lbl':'Ouvertures',
            'sta.members':'Éléments',
            'sta.loads':'Hypothèses de charge',
            'sta.snow':'Neige',
            'sta.wind':'Vent',
            'sta.dead':'Poids propre',
            'sta.live':'Charge d\'exploitation',
            'sta.hints':'⚠ Avertissements',
            'sta.no_crits':'✓ Aucun avertissement critique',
            'sta.location':'Emplacement · Allemagne',
            'sta.snow_zone':'Zone neige',
            'sta.wind_zone':'Zone vent',
            'sta.terrain_lbl':'Terrain',
            'sta.usage':'Usage',
            'sta.loadmode':'Mode de charge',
            'sta.disclaimer':'Pré-vérification selon EN 1990/1991/1995 · Aucune certification structurelle officielle',
            'sta.heatmap':'Carte thermique',
            'sta.heatmap_lbl':'Visualiser le score de contreventement',
            'sta.heatmap_sub':'Murs : vert/orange/rouge selon le contreventement',
            'sta.neutral':'Aucune maison construite',
            'sta.ok':'Toutes les vérifications plausibles',
            'sta.warn':'Avertissements disponibles',
            'sta.fail':'Résultats critiques — consulter un ingénieur',
            'sta.ok_lbl':'OK',
            'sta.warn_lbl':'Vérifier',
            'sta.fail_lbl':'Critique',
            'sta.terrain_open':'Terrain ouvert',
            'sta.terrain_suburb':'Banlieue',
            'sta.terrain_city':'Urbain',
            'sta.use_a':'Résidentiel',
            'sta.use_b':'Bureau',
            'sta.use_c':'Assemblée',
            'sta.mode_de':'DE-V2 – spécifique au site',
            'sta.mode_basic':'Basic – simplifié',
            'sta.x_dir':'X (Longitudinal)',
            'sta.y_dir':'Y (Transverse)',
            'sta.set_count':'placées',
            // Openings tabs
            'op.tab_win':'Fenêtres',
            'op.tab_door':'Portes',
            'op.tab_sky':'Lucarnes',
            'op.touch_hint':'Mobile/tablette : choisir une ouverture puis toucher le mur. Maintenir brièvement mur ou toit pour ouvrir le menu.',
            'op.face_front':'Avant','op.face_back':'Arrière','op.face_right':'Droite','op.face_left':'Gauche','op.face_roof_front':'Toit avant','op.face_roof_back':'Toit arrière',
            // Dock
            // Project Meta & Save/Load
            'meta.title':'Informations du Projet',
            'meta.sub':'D\u00e9tails du projet & ma\u00eetre d\'ouvrage',
            'meta.project_name':'Nom du projet',
            'meta.client':'Client / Ma\u00eetre d\'ouvrage',
            'meta.address':'Adresse / Localisation',
            'meta.date':'Date',
            'meta.email':'E-mail',
            'meta.phone':'T\u00e9l\u00e9phone',
            'meta.notes':'Notes',
            'meta.project_number':'Num\u00e9ro de projet',
            'meta.reference':'R\u00e9f\u00e9rence / Dossier',
            'meta.required':'Obligatoire',
            'meta.save_btn':'Enregistrer & continuer',
            'meta.skip_btn':'Ignorer',
            'meta.cancel_btn':'Annuler',
            'proj.save_title':'Sauvegarder le projet',
            'proj.load_title':'Charger le projet',
            'proj.saved':'\u2714 Projet sauvegard\u00e9',
            'proj.loaded':'\u2714 Projet charg\u00e9',
            'proj.load_error':'\u26a0 Impossible de charger le fichier',
            'proj.no_meta':'Aucun nom de projet d\u00e9fini.',
            'proj.print_title':'Imprimer le dossier du projet',
            // Dimensions
            'dim.off':'Cotes inactives',
            'dim.house':'Cotes maison',
            'dim.opening':'Cotes ouvertures',
            'dim.toggle_tip':'Basculer les dimensions',
            'dock.nfo':'Aperçu',
            'dock.nfo_tip':'Surfaces, Configuration & BOM'
        },
        es:{
            'dock.config':'Editar', 'dock.config_tip':'Editor de planta: medidas, tabiques, huecos',
            'dock.openings':'Aperturas', 'dock.openings_tip':'Colocar Ventanas y Puertas',
            'dock.siteplan':'Plano', 'dock.siteplan_tip':'Vista satelital y parcela',
            'dock.nfo':'Resumen', 'dock.nfo_tip':'Superficies, Configuración y BOM',
            'dock.templates':'Plantillas', 'dock.templates_tip':'Casas modelo · Cargar · Guardar',
            'dock.help':'Ayuda', 'dock.help_tip':'Reglas WikiHouse y Asistente',
            'shoc.lc_title':'País, idioma y moneda', 'shoc.lc_close':'Cerrar',
            'panel.config':'Planta', 'panel.config_sub':'Dibuje la planta y pulse Aplicar y construir en el editor',
            'panel.openings':'Ventanas y Puertas', 'panel.siteplan':'Plano de parcela',
            'panel.siteplan_sub':'Imagen satelital y parcela',
            'panel.info':'Datos del proyecto', 'panel.info_sub':'Resumen en vivo',
            'panel.templates':'Plantillas y Proyectos', 'panel.help':'Ayuda WikiHouse',
            'price.label':'Precio orientativo',
            'btn.save':'Guardar', 'btn.load':'Cargar', 'order.btn':'Solicitud de proyecto',
            'btn.build':'🏗️ Construir casa', 'btn.clear':'🗑️ Borrar casa',
            'ui.lang_lbl':'Idioma / Moneda', 'ui.lang_curr_tip':'Elegir idioma y moneda',
            'ui.configurator_tag':'Configurador',
            'cfg.sys':'Sistema constructivo', 'cfg.look':'Acabado de panel',
            'cfg.span':'Luz', 'cfg.floors':'Plantas', 'cfg.length':'Longitud (× 600 mm)', 'cfg.basefloor':'Construir base (FLOOR + END 0)',
            'cfg.roof':'Tipo de cubierta', 'cfg.wallh':'Altura por planta',
            'cfg.slope':'Dirección de pendiente', 'cfg.openings_hdr':'Ventanas y Puertas',
            'roof.saddle':'Cubierta a dos aguas 42°', 'roof.flat1':'Cubierta plana 1°',
            'roof.flat':'Plataforma', 'roof.flat10':'Cubierta a un agua 10°',
            'map.sat':'Vista satelital', 'map.sat_label':'Mostrar imagen satelital',
            'map.addr':'Dirección', 'map.addr_ph':'Calle, ciudad, código postal…',
            'map.search_btn':'Buscar', 'map.placeholder':'Busca dirección para cargar el mapa',
            'map.orient':'Orientación (Norte)', 'map.load_btn':'🛰️ Cargar imagen satelital',
            'map.move_btn':'✋ Mover', 'map.fix_btn':'Fijar (cerrar)',
            'map.sat_on':'Vista satelital activa — introduce una dirección',
            'map.sat_off':'Vista satelital desactivada',
            'map.not_found':'❌ Dirección no encontrada', 'map.addr_first':'Busca primero una dirección',
            'map.fixed_toast':'Mapa fijado ✓', 'map.drag_toast':'Arrastrar con botón izquierdo para mover',
            'msg.addr_required':'Introduce una dirección',
            'nfo.system':'Sistema', 'nfo.span':'Luz', 'nfo.length':'Longitud',
            'nfo.floors':'Plantas', 'nfo.roof':'Cubierta', 'nfo.mat':'Material',
            'nfo.openings':'Aperturas',
            'dim.off':'Cotas desactivadas', 'dim.house':'Cotas de casa',
            'dim.opening':'Cotas de apertura', 'dim.toggle_tip':'Alternar cotas',
            'help.quickstart':'Inicio rapido',
            'help.design':'Diseno y sistema',
            'help.structure':'Construccion',
            'help.envelope':'Montaje y envolvente',
            'help.manufacture':'Fabricacion y montaje',
            'help.rules':'Reglas y responsabilidad',
            'help.ask_title':'Asistente de guias',
            'help.ask_ph':'Haz una pregunta sobre el sistema WikiHouse...',
            'help.ask_btn':'Preguntar al asistente',
            'help.mode_short':'Respuesta breve',
            'help.mode_deep':'Detalle tecnico',
            'help.mode_guide':'Tema de guia',
            'help.ctx_hint':'Contexto',
            'help.assistant_open':'Abrir asistente',
            'help.reload':'Recargar guias',
            'help.ask_empty':'Introduce una pregunta',
            'help.reload_done':'Modulos de guia recargados',
            'help.quick_help':'Ayuda rapida',
            'help.learn_more':'Mas informacion',
            'help.open_guide':'Abrir guia'
            ,'help.ctx_roof':'Cubierta'
            ,'help.ctx_storey':'Plantas'
            ,'help.ctx_dim':'Cotas'
            ,'help.ctx_face':'Cara'
            ,'help.ctx_expert':'Experto'
            ,'help.ctx_skylight':'Lucernario'
            ,'dock.info':'Info'
            ,'dock.info_tip':'Datos del proyecto'
            ,'dock.bom':'Lista de materiales'
            ,'dock.bom_tip':'Lista de materiales y coste'
            ,'panel.bom':'Lista de materiales'
            ,'panel.bom_sub':'Cálculo de materiales - datos WikiHouse'
            ,'panel.templates_sub':'Casas modelo · Cargar / Guardar tu proyecto'
            ,'panel.help_sub':'Reglas · Asistente · Explicaciones'
            ,'tpl.presets':'🏠 Casas modelo'
            ,'tpl.choose':'🏠 Elegir casa modelo'
            ,'tpl.choose_sub':'11 diseños listos para elegir'
            ,'tpl.project':'💾 Proyecto'
            ,'tpl.save':'💾 Guardar proyecto (.snaphouse)'
            ,'tpl.load':'📂 Cargar proyecto'
            ,'start.hint':'Construye tu propia casa'
            ,'start.hint_sub':'Configura sistema, tamaño y cubierta en pocos pasos.'
            ,'start.b1':'Visualiza al instante'
            ,'start.b2':'Ve tu precio estimado'
            ,'start.b3':'Obtén tu lista de materiales automáticamente'
            ,'start.btn_tpl':'Elegir casa modelo'
            ,'start.btn_new':'Configurar tu propia casa'
            ,'op.delete':'Eliminar apertura'
            ,'op.click_to_del':'Haz clic en ventana / puerta'
            ,'op.placed':'Colocadas:'
            ,'op.clear_all':'Eliminar todo'
            ,'op.roof_note':'Haz clic en una teja del techo'
            ,'op.tool_hint':'Elige herramienta · Haz clic en la pared'
            ,'op.go_editor':'Abrir editor'
            ,'op.need_house':'Primero use <strong>Editar</strong> para aplicar y construir la casa. Luego coloque ventanas y puertas aquí.'
            ,'op.tab_win':'Ventanas'
            ,'op.tab_door':'Puertas'
            ,'op.tab_sky':'Lucernarios'
            ,'op.touch_hint':'Móvil/tablet: elige una abertura y toca el muro. Mantén brevemente muro o cubierta para abrir el menú.'
            ,'op.face_front':'Frente'
            ,'op.face_back':'Trasera'
            ,'op.face_right':'Derecha'
            ,'op.face_left':'Izquierda'
            ,'op.face_roof_front':'Techo frontal'
            ,'op.face_roof_back':'Techo trasero'
            ,'cfg.sky_hdr':'☀ Lucernarios'
            ,'bom.open_calc':'📋 Abrir cálculo completo'
            ,'bom.open_calc_sub':'Desglose detallado · Imprimir / PDF · Ajustes'
            ,'bom.cost_summary':'Resumen de costes'
            ,'bom.mat_wood':'Material (madera)'
            ,'bom.cnc':'Mecanizado CNC'
            ,'bom.total':'Total (incl. montaje)'
            ,'bom.col_block':'Bloque'
            ,'bom.col_qty':'Cant.'
            ,'bom.col_cost':'Coste'
            ,'bom.types':'Tipos'
            ,'bom.wall':'Muros'
            ,'bom.roof':'Cubierta'
            ,'bom.floor':'Suelos'
            ,'bom.windows':'Ventanas y puertas'
            ,'bom.stair':'Escaleras'
            ,'bom.other':'Otros'
            ,'bom.unknown_db':'⚠ No está en la base de datos'
            ,'bom.no_house':'⬜ No hay casa construida - pulsa "Construir casa" para cargar la BOM.'
            ,'bom.disclaimer':'Precios estimados de WikiHouse DB v0.2.2 · orientativos'
            ,'bom.blocks':'Bloques'
            ,'kalk.title':'WikiHouse Skylark — Calculadora de costes'
            ,'kalk.sub':'Selección de material · Tarifas · Cantidades · Cálculo de precio'
            ,'kalk.btn_print':'🖨 Imprimir / PDF'
            ,'kalk.btn_close':'✕ Cerrar'
            ,'kalk.s_wood':'🪵 Tablero'
            ,'kalk.s_insul':'🧊 Aislamiento'
            ,'kalk.s_fix':'🔩 Fijaciones'
            ,'kalk.s_rates':'👷 Tarifas y IVA'
            ,'kalk.wood_osb':'OSB (tablero)'
            ,'kalk.wood_sph':'Contrachapado (tablero)'
            ,'kalk.lbl_nails':'Clavos / Tornillos'
            ,'kalk.lbl_cnc':'Máquina CNC'
            ,'kalk.lbl_cnc_kw':'Potencia CNC ⚡'
            ,'kalk.lbl_cnc_kw_tip':'Consumo eléctrico de la máquina CNC en kW'
            ,'kalk.lbl_elec':'Precio electricidad ⚡'
            ,'kalk.lbl_elec_tip':'Precio neto de electricidad por kWh'
            ,'kalk.lbl_labour':'Montaje'
            ,'kalk.lbl_vat':'IVA'
            ,'kalk.unit_pl':'€/tab.'
            ,'kalk.unit_sqm':'€/m²'
            ,'kalk.unit_pack':'€/paq.'
            ,'kalk.unit_h':'€/h'
            ,'kalk.unit_kwh':'€/kWh'
            ,'kalk.unit_pct':'%'
            ,'kalk.sum_pos':'Partidas'
            ,'kalk.sum_stk':'Piezas totales'
            ,'kalk.sum_mat':'Material'
            ,'kalk.sum_mh':'Tiempo máquina'
            ,'kalk.sum_mc':'Coste máquina'
            ,'kalk.sum_ec':'Electricidad CNC ⚡'
            ,'kalk.sum_ah':'Tiempo montaje'
            ,'kalk.sum_ac':'Coste montaje'
            ,'kalk.sum_net':'Total neto'
            ,'kalk.sum_gross':'★ Total bruto'
            ,'kalk.btn_reset':'↺ Restablecer'
            ,'kalk.btn_save':'💾 Guardar ajustes'
            ,'kalk.btn_saved':'✓ ¡Guardado!'
            ,'kalk.filter_search':'Buscar componente …'
            ,'kalk.filter_allseries':'Todas las series'
            ,'kalk.filter_alltypes':'Todos los tipos'
            ,'kalk.filter_sel':'Solo en la casa'
            ,'kalk.cnt_parts':'componentes'
            ,'kalk.col_qty':'Cant.'
            ,'kalk.col_name':'Nombre'
            ,'kalk.col_series':'Serie'
            ,'kalk.col_type':'Tipo'
            ,'kalk.col_desc':'Descripción'
            ,'kalk.col_kg':'kg'
            ,'kalk.col_boards':'Tableros'
            ,'kalk.col_insul':'Aisl. m²'
            ,'kalk.col_mh':'H. maq.'
            ,'kalk.col_ah':'H. mont.'
            ,'kalk.col_mat':'Material €'
            ,'kalk.col_mc':'Máquina €'
            ,'kalk.col_ac':'Montaje €'
            ,'kalk.col_tot':'Total/u €'
            ,'kalk.col_pos':'Partida €'
            ,'kalk.type_wall':'Muro'
            ,'kalk.type_floor':'Suelo'
            ,'kalk.type_roof':'Cubierta'
            ,'kalk.type_stair':'Escalera'
            ,'kalk.type_win':'Ventana/Puerta'
            ,'kalk.type_other':'Otro'
            ,'kalk.empty':'No se encontraron componentes'
            ,'kalk.btn_herrmann':'Aplicar precios HERRMANN'
            ,'kalk.btn_admin':'Mantenimiento de precios'
            ,'kalk.sum_kg':'Peso (kg)'
            ,'kalk.sum_ekwh':'Electricidad (kWh)'
            ,'kalk.sum_stromc':'Coste eléctrico'
            ,'kalk.lbl_kwh_mh':'kWh / h máq.'
            ,'kalk.insul_mw':'Lana mineral'
            ,'kalk.insul_hw':'Fibra de madera'
            ,'kalk.insul_pe':'Poliéster'
            ,'kalk.price_note':'Valores de cliente editables. Pedidos y PDF HERRMANN usan la lista de precios HERRMANN SARL.'
            ,'kalk.admin_title':'Mantenimiento de precios HERRMANN'
            ,'kalk.admin_sub':'Editar precios y exportar JSON a kalkulation/herrmann_preise.json.'
            ,'kalk.admin_editor':'Iniciales'
            ,'kalk.admin_note_lbl':'Nota'
            ,'kalk.admin_check':'Comprobar precios'
            ,'kalk.admin_export':'Descargar JSON'
            ,'kalk.admin_ready':'Listo.'
            ,'kalk.col_ekwh':'El. kWh'
            ,'kalk.col_strom_e':'El. €'
            ,'kalk.serie_250':'Skylark 250'
            ,'kalk.serie_200':'Skylark 200'
            ,'kalk.serie_150':'Skylark 150'
            ,'kalk.active_osb':'Activo: OSB'
            ,'kalk.active_sph':'Activo: madera contrachapada'
            ,'kalk.herrmann_status':'Precios HERRMANN aplicados'
            ,'order.toast_print':'Generando vistas de impresión…'
            ,'order.toast_popup':'Pop-up bloqueado: no se pudo abrir la impresión'
            ,'order.mode_herrmann':'Precios de lista HERRMANN SARL'
            ,'order.mode_custom':'Cálculo cliente / prueba'
            ,'order.price_stand':'Fecha de precios'
            ,'order.editor_abbr':'Iniciales'
            ,'order.mode_custom_hint':'Valores introducidos en el configurador'
            ,'order.material_plywood':'Madera contrachapada'
            ,'order.material_pencil':'Lápiz'
            ,'order.material_outline':'Contornos'
            ,'kalk.tsd':'k'
            ,'kalk.admin_err_title':'Error'
            ,'kalk.admin_check_ok':'OK. Archivo de precios completo. Ruta: kalkulation/herrmann_preise.json'
            ,'kalk.admin_export_ok':'JSON descargado. Sustituya kalkulation/herrmann_preise.json en el proyecto PlayCanvas.'
            ,'kalk.admin_export_fail':'No se pudo descargar el JSON.'
            ,'kalk.admin_err_validate':'Error de validación'
            ,'vc.c_n':'N'
            ,'vc.c_s':'S'
            ,'vc.c_e':'E'
            ,'vc.c_w':'O'
            ,'vc.view':'Vista'
            ,'vc.tip_toggle':'Mostrar u ocultar controles de cámara'
            ,'vc.tip_3d':'Vista 3D'
            ,'vc.tip_top':'Vista en planta'
            ,'vc.tip_n':'Vista norte'
            ,'vc.tip_s':'Vista sur'
            ,'vc.tip_e':'Vista este'
            ,'vc.tip_w':'Vista oeste'
            ,'vc.lbl_top':'Planta'
            ,'vc.lbl_3d':'3D'
            ,'nfo.floor_area':'Superficie por planta'
            ,'nfo.total_area':'Superficie total'
            ,'nfo.roof_area':'Superficie de cubierta'
            ,'nfo.wall_area':'Superficie de muros (total)'
            ,'nfo.opening_area':'Superficie de aperturas (total)'
            ,'nfo.area_hdr':'Superficies'
            ,'nfo.config_hdr':'Configuración'
            ,'nfo.print_btn':'🖨 Imprimir / PDF'
            ,'nfo.save_btn':'💾 Exportar'
            ,'dlg.title':'⚠️ Se eliminarán las aperturas'
            ,'dlg.cancel':'Cancelar'
            ,'dlg.rebuild':'Eliminar y reconstruir'
            ,'dlg.rebuild_msg_1':'La casa se reconstruirá. Todas las '
            ,'dlg.rebuild_msg_openings':'aperturas colocadas'
            ,'dlg.rebuild_msg_2':' (ventanas, puertas y lucernarios) se eliminarán permanentemente.'
            ,'meta.title':'Información del proyecto'
            ,'meta.sub':'Datos del proyecto y del cliente'
            ,'meta.project_name':'Nombre del proyecto'
            ,'meta.client':'Cliente / Propietario'
            ,'meta.address':'Dirección / Ubicación'
            ,'meta.date':'Fecha'
            ,'meta.email':'Correo electrónico'
            ,'meta.phone':'Teléfono'
            ,'meta.notes':'Notas'
            ,'meta.project_number':'Número de proyecto'
            ,'meta.reference':'Referencia / Expediente'
            ,'meta.required':'Obligatorio'
            ,'meta.save_btn':'Guardar y continuar'
            ,'meta.skip_btn':'Saltar'
            ,'meta.cancel_btn':'Cancelar'
            ,'proj.save_title':'Guardar proyecto'
            ,'proj.load_title':'Cargar proyecto'
            ,'proj.saved':'✔ Proyecto guardado'
            ,'proj.loaded':'✔ Proyecto cargado'
            ,'proj.load_error':'⚠ No se pudo cargar el archivo'
            ,'proj.no_meta':'Aún no hay nombre de proyecto.'
            ,'proj.print_title':'Imprimir dossier del proyecto'
            ,'map.esri':'ESRI World Imagery · gratis'
            ,'sta.title':'Preestructural'
            ,'sta.sub':'Prechequeo cualitativo según WikiHouse · EN 1990'
            ,'sta.no_house':'No se ha analizado ningún edificio'
            ,'sta.no_house_hint':'Pulsa "Construir módulos" para iniciar el prechequeo estructural.'
            ,'sta.walls':'Muros'
            ,'sta.openings_lbl':'Aperturas'
            ,'sta.members':'Elementos'
            ,'sta.loads':'Hipótesis de carga'
            ,'sta.snow':'Nieve'
            ,'sta.wind':'Viento'
            ,'sta.dead':'Peso propio'
            ,'sta.live':'Sobrecarga de uso'
            ,'sta.hints':'⚠ Avisos'
            ,'sta.no_crits':'✓ Sin avisos críticos'
            ,'sta.location':'Ubicación · Alemania'
            ,'sta.snow_zone':'Zona de nieve'
            ,'sta.wind_zone':'Zona de viento'
            ,'sta.terrain_lbl':'Terreno'
            ,'sta.usage':'Uso'
            ,'sta.loadmode':'Modo de carga'
            ,'sta.disclaimer':'Prechequeo según EN 1990/1991/1995 · No es una certificación estructural oficial'
            ,'sta.heatmap':'Mapa térmico'
            ,'sta.heatmap_lbl':'Visualizar puntuación de arriostramiento'
            ,'sta.heatmap_sub':'Muros: verde/naranja/rojo según arriostramiento'
            ,'sta.neutral':'Aún no hay casa construida'
            ,'sta.ok':'Todas las comprobaciones son plausibles'
            ,'sta.warn':'Hay avisos'
            ,'sta.fail':'Hallazgos críticos - consultar ingeniero'
            ,'sta.ok_lbl':'OK'
            ,'sta.warn_lbl':'Revisar'
            ,'sta.fail_lbl':'Crítico'
            ,'sta.terrain_open':'Terreno abierto'
            ,'sta.terrain_suburb':'Suburbano'
            ,'sta.terrain_city':'Urbano'
            ,'sta.use_a':'Residencial'
            ,'sta.use_b':'Oficina'
            ,'sta.use_c':'Asamblea'
            ,'sta.mode_de':'DE-V2 - específico de emplazamiento'
            ,'sta.mode_basic':'Basic - simplificado'
            ,'sta.x_dir':'X (Longitudinal)'
            ,'sta.y_dir':'Y (Transversal)'
            ,'sta.set_count':'colocadas'
            ,'help.bracing':'Arriostramiento'
            ,'help.openings':'Ventanas y puertas'
            ,'help.spans':'Luces'
            ,'help.material':'Material y construcción'
            ,'help.storeys':'Varias plantas'
            ,'help.errors':'Mensajes de error frecuentes'
            ,'help.guides':'Fuentes'
            ,'help.r_brace1':'1 planta: mín. 1,8 m (3 módulos) de muro macizo continuo por fachada'
            ,'help.r_brace2':'Alternativa 1 planta: 2 × mín. 1,2 m (2 módulos) de muro macizo'
            ,'help.r_brace3':'2 plantas PB: mín. 3,6 m (6 módulos) o 50 % de longitud de muro'
            ,'help.r_brace4':'Alternativa 2 plantas: 2 × 2,4 m (4 módulos) de muro macizo'
            ,'help.r_brace5':'3 plantas: se requiere ingeniero estructural - no configurable aquí'
            ,'help.t_brace1':'Muro macizo = tramo sin ventanas ni puertas. Las esquinas cuentan como muro macizo.'
            ,'help.t_brace2':'Cuantos más muros abiertos, mayor carga sobre los tramos macizos restantes.'
            ,'help.r_op1':'Entre dos aperturas debe quedar al menos 1 módulo completo de muro (600 mm)'
            ,'help.r_op2':'Las aperturas no deben sobresalir del extremo del muro'
            ,'help.r_op3':'Posición inicial + ancho de apertura debe ser menor que la longitud del muro'
            ,'help.r_op4':'Muchas ventanas de techo en línea reducen el arriostramiento'
            ,'help.t_op1':'En WikiHouse las ventanas son deliberadamente estrechas y altas (menos pérdida térmica).'
            ,'help.t_op2':'Las aperturas anchas requieren dinteles especiales - consultar siempre a un ingeniero.'
            ,'help.r_span1':'Módulos de cubierta: luz máxima 3,0 m (apoyo a cumbrera)'
            ,'help.r_span2':'Viga de cumbrera: máx. 6,3 m (pilar a pilar)'
            ,'help.r_span3':'Módulos de suelo: la luz equivale al ancho del edificio - cuanto menor, mejor'
            ,'help.t_span1':'La luz afecta al tamaño de las secciones - XXXS/XXS = menor, L/XL = mayor.'
            ,'help.r_mat1':'Todos los muros y suelos: contrachapado estructural 18 mm (OSB3 o WISA)'
            ,'help.r_mat2':'Aislamiento 250 mm (Skylark 250) o 200 mm (Skylark 200)'
            ,'help.r_mat3':'Cota de suelo: mín. 380 mm sobre rasante (humedad / inundación)'
            ,'help.t_mat1':'Todos los muros exteriores son portantes - no se puede retirar ninguno.'
            ,'help.r_st1':'1 planta: reglas estándar de esta sección de ayuda'
            ,'help.r_st2':'2 plantas: requisitos de arriostramiento más estrictos en planta baja (50% macizo)'
            ,'help.r_st3':'3+ plantas: ingeniero estructural obligatorio - no hay reglas estándar'
            ,'help.t_st1':'Para 2 plantas: planificar con especial cuidado las aperturas en planta baja.'
            ,'help.err1_t':'"La apertura sobresale del extremo del muro"'
            ,'help.err1_d':'La posición elegida está demasiado cerca del borde. Longitud del muro = módulos × 600 mm. Posición + ancho de ventana debe ser menor.'
            ,'help.err2_t':'"Muro macizo insuficiente (arriostramiento)"'
            ,'help.err2_d':'Después de colocar esta apertura, el muro macizo restante sería demasiado corto. Elige una apertura menor o colócala en otro lugar.'
            ,'help.err3_t':'"Demasiado cerca de otra apertura"'
            ,'help.err3_d':'Debe quedar al menos 1 módulo (600 mm) de muro macizo entre dos aperturas.'
            ,'help.sources':'Reglas según WikiHouse Design Guide + Guide for Structural Engineers. Todos los valores son orientativos de planificación. Se requiere licencia oficial y cálculo estructural certificado por un ingeniero autorizado; este configurador no lo sustituye.'
        }
    };
    // Ensure all locales are key-complete (prevents missing-label glitches).
    // Primary source is EN, then DE for any remaining holes.
    (function syncLocaleKeys(){
        var base = _D.en || {};
        Object.keys(_D).forEach(function(loc){
            if(!_D[loc]) _D[loc] = {};
            Object.keys(base).forEach(function(k){
                if(_D[loc][k] === undefined) _D[loc][k] = base[k];
            });
        });
        var deBase = _D.de || {};
        Object.keys(_D).forEach(function(loc){
            Object.keys(deBase).forEach(function(k){
                if(_D[loc][k] === undefined) _D[loc][k] = deBase[k];
            });
        });
    })();
    (function mergePlLocale(){
        var plMap = window.__SH_PL_I18N;
        if (!plMap || typeof plMap !== 'object') return;
        _D.pl = _D.pl || {};
        var base = _D.en || {};
        Object.keys(base).forEach(function(k){
            if (_D.pl[k] === undefined)
                _D.pl[k] = plMap[k] !== undefined ? plMap[k] : base[k];
        });
    })();

    return function(key){
        var lang=(window.SHO_LANG&&window.SHO_LANG.code)||'de';
        var d=_D[lang]||_D.de;
        var v=d[key];
        if(v!==undefined) return v;
        if(lang!=='en'&&_D.en&&_D.en[key]!==undefined) return _D.en[key];
        if(lang!=='de'&&_D.de[key]!==undefined) return _D.de[key];
        return null;
    };
})();

// ── ÖFFNUNGS-KATALOG ────────────────────────────────────────────────────────
// ============================================================================
// SH_CAT — Skylark Blockkatalog (korrigiert nach Skylark_200/250_blocks.pdf)
// GLB-Namen: SKYLARK{sys}_WINDOW_{wallH}{variant}.glb  (kein _ zwischen wallH und variant)
// Varianten 1/2 = kleine Öffnungshöhe (Brüstung ~1032mm)
// Varianten 3/4 = große Öffnungshöhe  (Brüstung 432–732mm je Wandhöhe)
// ============================================================================
var SH_CAT=(function(){
    var L=[];
    // a(sys, type, wallH, variant, glbBaseName, blockMm, openW, openH, label, hint)
    function a(sys,type,wH,v,glb,bMm,oW,oH,lbl,hint){
        L.push({id:type+'-'+sys+'-'+wH+'-'+v,system:sys,type:type,wallH:wH,
            glbName:'SKYLARK'+sys+'_'+glb+'.glb',
            blockMm:bMm,spanCells:Math.max(1,Math.round(bMm/600)),
            openW:oW,openH:oH,label:lbl,hint:hint});
    }

    // ── Skylark 250 — Fenster (alle 4 Varianten, alle Wandhöhen) ─────────────
    // label = WikiHouse-Blockname (Anzeige); hint = Wandhöhen-Stufe; Maße = openW × openH
    a('250','window','S', 1,'WINDOW_S1',  600, 528, 900,'WINDOW-S1','S');
    a('250','window','S', 2,'WINDOW_S2', 1200,1128, 900,'WINDOW-S2','S');
    a('250','window','S', 3,'WINDOW_S3',  600, 528,1500,'WINDOW-S3','S');
    a('250','window','S', 4,'WINDOW_S4', 1200,1128,1500,'WINDOW-S4','S');
    a('250','window','M', 1,'WINDOW_M1',  600, 528,1200,'WINDOW-M1','M');
    a('250','window','M', 2,'WINDOW_M2', 1200,1128,1200,'WINDOW-M2','M');
    a('250','window','M', 3,'WINDOW_M3',  600, 528,1800,'WINDOW-M3','M');
    a('250','window','M', 4,'WINDOW_M4', 1200,1128,1800,'WINDOW-M4','M');
    a('250','window','L', 1,'WINDOW_L1',  600, 528,1500,'WINDOW-L1','L');
    a('250','window','L', 2,'WINDOW_L2', 1200,1128,1500,'WINDOW-L2','L');
    a('250','window','L', 3,'WINDOW_L3',  600, 528,1800,'WINDOW-L3','L');
    a('250','window','L', 4,'WINDOW_L4', 1200,1128,1800,'WINDOW-L4','L');
    a('250','window','XL',1,'WINDOW_XL1', 600, 528,1800,'WINDOW-XL1','XL');
    a('250','window','XL',2,'WINDOW_XL2',1200,1128,1800,'WINDOW-XL2','XL');
    a('250','window','XL',3,'WINDOW_XL3', 600, 528,2100,'WINDOW-XL3','XL');
    a('250','window','XL',4,'WINDOW_XL4',1200,1128,2100,'WINDOW-XL4','XL');

    // ── Skylark 250 — Türen (alle Wandhöhen, beide Breiten) ──────────────────
    a('250','door','S', 1,'DOOR_S1', 1200,1128,1932,'1128mm','S');
    a('250','door','S', 2,'DOOR_S2', 2400,2328,1932,'2328mm','S');
    a('250','door','M', 1,'DOOR_M1', 1200,1128,2232,'1128mm','M');
    a('250','door','M', 2,'DOOR_M2', 2400,2328,2232,'2328mm','M');
    a('250','door','L', 1,'DOOR_L1', 1200,1128,2532,'1128mm','L');
    a('250','door','L', 2,'DOOR_L2', 2400,2328,2532,'2328mm','L');
    a('250','door','XL',1,'DOOR_XL1',1200,1128,2832,'1128mm','XL');
    a('250','door','XL',2,'DOOR_XL2',2400,2328,2832,'2328mm','XL');

    // ── Skylark 200 — Fenster (alle 4 Varianten, S/M/L/XL) ───────────────────
    a('200','window','S', 1,'WINDOW_S1',  600, 528, 900,'WINDOW-S1','S');
    a('200','window','S', 2,'WINDOW_S2', 1200,1128, 900,'WINDOW-S2','S');
    a('200','window','S', 3,'WINDOW_S3',  600, 528,1500,'WINDOW-S3','S');
    a('200','window','S', 4,'WINDOW_S4', 1200,1128,1500,'WINDOW-S4','S');
    a('200','window','M', 1,'WINDOW_M1',  600, 528,1200,'WINDOW-M1','M');
    a('200','window','M', 2,'WINDOW_M2', 1200,1128,1200,'WINDOW-M2','M');
    a('200','window','M', 3,'WINDOW_M3',  600, 528,1800,'WINDOW-M3','M');
    a('200','window','M', 4,'WINDOW_M4', 1200,1128,1800,'WINDOW-M4','M');
    a('200','window','L', 1,'WINDOW_L1',  600, 528,1500,'WINDOW-L1','L');
    a('200','window','L', 2,'WINDOW_L2', 1200,1128,1500,'WINDOW-L2','L');
    a('200','window','L', 3,'WINDOW_L3',  600, 528,1800,'WINDOW-L3','L');
    a('200','window','L', 4,'WINDOW_L4', 1200,1128,1800,'WINDOW-L4','L');
    a('200','window','XL',1,'WINDOW_XL1', 600, 528,1800,'WINDOW-XL1','XL');
    a('200','window','XL',2,'WINDOW_XL2',1200,1128,1800,'WINDOW-XL2','XL');
    a('200','window','XL',3,'WINDOW_XL3', 600, 528,2100,'WINDOW-XL3','XL');
    a('200','window','XL',4,'WINDOW_XL4',1200,1128,2100,'WINDOW-XL4','XL');

    // ── Skylark 200 — Türen (alle Wandhöhen, beide Breiten) ──────────────────
    a('200','door','S', 1,'DOOR_S1', 1200,1128,1932,'1128mm','S');
    a('200','door','S', 2,'DOOR_S2', 2400,2328,1932,'2328mm','S');
    a('200','door','M', 1,'DOOR_M1', 1200,1128,2232,'1128mm','M');
    a('200','door','M', 2,'DOOR_M2', 2400,2328,2232,'2328mm','M');
    a('200','door','L', 1,'DOOR_L1', 1200,1128,2532,'1128mm','L');
    a('200','door','L', 2,'DOOR_L2', 2400,2328,2532,'2328mm','L');
    a('200','door','XL',1,'DOOR_XL1',1200,1128,2832,'1128mm','XL');
    a('200','door','XL',2,'DOOR_XL2',2400,2328,2832,'2328mm','XL');

    // ── Dachfenster (Skylights) — je 1 Typ pro Spannweite, immer 1200mm breit ─
    // SK250: Spannweiten XXS(3m) / XS(3.6m) / S(4.2m) / M(4.8m) / L(5.4m)
    a('250','skylight','XXS',1,'SKYLIGHT_XXS',1200,1128,0,'Dachfenster','42°');
    a('250','skylight','XS', 1,'SKYLIGHT_XS', 1200,1128,0,'Dachfenster','42°');
    a('250','skylight','S',  1,'SKYLIGHT_S',  1200,1128,0,'Dachfenster','42°');
    a('250','skylight','M',  1,'SKYLIGHT_M',  1200,1128,0,'Dachfenster','42°');
    a('250','skylight','L',  1,'SKYLIGHT_L',  1200,1128,0,'Dachfenster','42°');
    // SK200: Spannweiten XXXS(2.4m) / XXS(3m) / XS(3.6m) / S(4.2m)
    a('200','skylight','XXXS',1,'SKYLIGHT_XXXS',1200,1128,0,'Dachfenster','42°');
    a('200','skylight','XXS', 1,'SKYLIGHT_XXS', 1200,1128,0,'Dachfenster','42°');
    a('200','skylight','XS',  1,'SKYLIGHT_XS',  1200,1128,0,'Dachfenster','42°');
    a('200','skylight','S',   1,'SKYLIGHT_S',   1200,1128,0,'Dachfenster','42°');

    return{
        all:L,
        forWall:function(s,h,tp){return L.filter(function(e){return e.system===s&&e.wallH===h&&e.type===tp;});},
        forSky: function(s,sp){return L.filter(function(e){return e.system===s&&e.type==='skylight'&&e.wallH===sp;});}
    };
})();

// ── CSS ─────────────────────────────────────────────────────────────────────
function SHO_CSS(){
    if(document.getElementById('sho-v30'))return;
    var css=
        // ── Design tokens ──────────────────────────────────────────────────────
        ':root{'+
        '  --sha:#2F6B46;--sha-2:#1e4a2f;--shw:#C8A96E;--shd:#0f172a;--shr:18px;'+
        '  --off-white:#f8fafc;--light-gray:#e2e8f0;--mid-gray:#64748b;'+
        '  --panel-bg:rgba(255,255,255,0.985);--panel-border:rgba(15,23,42,0.07);'+
        '  --panel-shadow:0 22px 55px rgba(15,23,42,0.11);'+
        '  --sh-space-1:4px;--sh-space-2:8px;--sh-space-3:12px;--sh-space-4:16px;'+
        '  --sh-radius-sm:10px;--sh-radius-md:12px;--sh-radius-lg:18px;'+
        '  --sh-font-ui:-apple-system,BlinkMacSystemFont,"Segoe UI","DM Sans",Roboto,sans-serif;'+
        '}'+
        '#kf-ui,#kf-panel,#kf-build,#kf-outline,[id^="kf-"]{display:none!important;}'+
        // ── Topbar (v7.19-UI: 3-Spalten LEFT|CENTER|RIGHT) ─────────────────────
        '#sho-topbar{position:fixed;top:12px;left:14px;right:14px;height:64px;z-index:9100;display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:var(--panel-bg);backdrop-filter:saturate(1.15) blur(18px);-webkit-backdrop-filter:saturate(1.15) blur(18px);border:1px solid var(--panel-border);border-radius:var(--shr);pointer-events:auto;box-shadow:var(--panel-shadow);}'+
        // v7.19-UI: LEFT (Herrmann + SnapHouse Brand) | RIGHT (Buttons + WikiHouse)
        '#sho-tl{display:flex;align-items:center;gap:12px;flex:0 1 auto;}'+
        '#sho-tr{display:flex;align-items:center;gap:10px;flex:0 0 auto;margin-left:auto;}'+
        '#sho-tc{position:absolute;left:48%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;min-width:120px;padding:0 14px;}'+
        '#sho-order-btn{height:38px;padding:0 18px;border-radius:999px;border:1px solid rgba(44,95,46,0.24);background:linear-gradient(180deg,rgba(44,95,46,0.12),rgba(44,95,46,0.07));color:#24552A;font-size:0.72rem;font-weight:850;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,0.85),0 7px 18px rgba(33,76,51,0.10);transition:all .16s;font-family:var(--sh-font-ui);}'+
        '#sho-order-btn:hover{background:#fff;border-color:rgba(44,95,46,0.42);box-shadow:0 10px 24px rgba(33,76,51,0.16);transform:translateY(-1px);}'+
        // ── Logos ──────────────────────────────────────────────────────────────
        '.sho-logo{font-size:1.2rem;font-weight:800;letter-spacing:-0.02em;color:var(--shd);font-family:var(--sh-font-ui);}'+
        '.sho-brand-sep{width:1px;height:24px;background:#E0E0E5;margin:0 2px;}'+
        // v7.19-UI: Logos einheitlich 40px Höhe, proportional, immer sichtbar
        '.sho-partner-logo{height:36px;max-height:36px;max-width:130px;object-fit:contain;display:block;flex-shrink:0;opacity:1;background:transparent;}'+
        // Canvas-Glas-Badge (HERRMANN) — sichtbar neben dem 3D-Modell, ohne Mesh in der Szene
        '#sh-canvas-brand-wrap{position:fixed;left:12px;bottom:50px;z-index:8500;pointer-events:none;font-family:var(--sh-font-ui);max-width:min(280px,calc(100vw - 24px));}'+
        '#sh-canvas-brand-wrap a{pointer-events:auto;display:flex;align-items:center;gap:10px;padding:10px 14px 10px 13px;background:rgba(255,255,255,0.82);backdrop-filter:saturate(1.12) blur(16px);-webkit-backdrop-filter:saturate(1.12) blur(16px);border-radius:16px;border:1px solid rgba(44,95,46,0.3);box-shadow:0 10px 36px rgba(15,23,42,0.12),inset 0 1px 0 rgba(255,255,255,0.92);text-decoration:none;color:#0f172a;position:relative;overflow:hidden;transition:transform 0.2s ease,box-shadow 0.22s ease;}'+
        '#sh-canvas-brand-wrap a:hover{transform:translateY(-3px);box-shadow:0 14px 42px rgba(44,95,46,0.18);}'+
        '#sh-canvas-brand-wrap .sh-cb-accent{position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,#1e4a2f,#3a7a3c);border-radius:16px 0 0 16px;}'+
        '#sh-canvas-brand-wrap img{height:36px;max-width:118px;object-fit:contain;flex-shrink:0;display:block;}'+
        '#sh-canvas-brand-wrap .sh-cb-lines{display:flex;flex-direction:column;gap:1px;min-width:0;}'+
        '#sh-canvas-brand-wrap .sh-cb-tag{font-size:8px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#2C5F2E;}'+
        '#sh-canvas-brand-wrap .sh-cb-sub{font-size:10px;font-weight:600;color:#64748b;line-height:1.25;}'+
        'body.sho-mobile #sh-canvas-brand-wrap{left:8px;bottom:44px;max-width:min(240px,calc(100vw - 16px));}'+
        'body.sho-mobile #sh-canvas-brand-wrap a{padding:8px 10px 8px 11px;gap:8px;}'+
        'body.sho-mobile #sh-canvas-brand-wrap img{height:28px;max-width:92px;}'+
        '.sho-logo-text{font-size:0.82rem;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#1D1D1F;white-space:nowrap;line-height:1;}'+
        '.sho-logo em{font-style:italic;color:var(--sha);}'+
        '.sho-logo-tag{font-size:0.56rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--mid-gray);}'+
        // ── Badge ──────────────────────────────────────────────────────────────
        '.sho-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;background:rgba(44,95,46,0.09);border:1px solid rgba(44,95,46,0.22);border-radius:20px;font-size:0.67rem;font-weight:600;color:var(--sha);}'+
        '.sho-dot{width:5px;height:5px;border-radius:50%;background:var(--sha);flex-shrink:0;}'+
        // ── Language / Currency chip ────────────────────────────────────────────
        '#sho-lang-curr{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;background:rgba(245,247,250,0.9);border:1px solid rgba(15,23,42,0.10);cursor:pointer;transition:0.18s;user-select:none;min-width:0;}'+
        '#sho-lang-curr:hover{background:#fff;border-color:rgba(47,107,70,0.34);box-shadow:0 6px 16px rgba(15,23,42,0.08);}'+
        '#sho-flag-img{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;border-radius:4px;background:#E0E6EE;border:1px solid #C8D0DC;flex-shrink:0;font-size:0.62rem;font-weight:800;color:#1D1D1F;letter-spacing:0.04em;padding:0 3px;}'+
        '#sho-lang-curr .curr-code{font-size:0.7rem;font-weight:700;color:#1D1D1F;}'+
        '#sh-lc-popup{position:fixed;z-index:29000;background:#fff;border-radius:12px;padding:14px;'+
        '  box-shadow:0 8px 32px rgba(0,0,0,0.16);border:1px solid #E5E5EA;min-width:220px;'+
        '  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '#sh-lc-popup h3{font-size:0.78rem;font-weight:700;color:#1D1D1F;margin:0 0 10px;}'+
        '#sh-lc-popup select{width:100%;padding:6px 8px;border:1.5px solid #ddd;border-radius:8px;'+
        '  font-size:0.8rem;background:#fff;outline:none;cursor:pointer;margin-bottom:10px;}'+
        '#sh-lc-popup select:focus{border-color:#2C5F2E;}'+
        '.sh-lc-close{width:100%;padding:7px;background:#F5F5F7;border:none;border-radius:8px;'+
        '  font-size:0.75rem;font-weight:600;cursor:pointer;color:#1D1D1F;transition:0.15s;}'+
        '.sh-lc-close:hover{background:#EAEAF0;}'+
        // Projekt Speichern/Laden Buttons (v7.19-UI: einheitlich 40px)
        '#sho-proj-btns{display:flex;align-items:center;gap:6px;padding-right:10px;border-right:1px solid #E8E8ED;}'+
        '.sho-proj-btn{height:38px;padding:0 13px;background:rgba(255,255,255,0.88);border:1px solid rgba(15,23,42,0.12);border-radius:10px;'+
        '  font-size:13px;font-weight:650;color:#243041;cursor:pointer;transition:all 0.16s;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '.sho-proj-btn:hover{background:#fff;border-color:rgba(47,107,70,0.32);box-shadow:0 7px 18px rgba(15,23,42,0.10);transform:translateY(-1px);}'+
        '.sho-proj-btn.save{color:#2C5F2E;background:rgba(44,95,46,0.07);border-color:rgba(44,95,46,0.22);}'+
        '.sho-proj-btn.save:hover{background:rgba(44,95,46,0.14);}'+
        '#sho-camdbg-btn{display:none!important;min-width:48px;font-size:12px;font-weight:850;letter-spacing:0.05em;color:#1f2937;background:#fff7ed;border-color:#fed7aa;}'+
        '#sho-camdbg-btn:hover{background:#ffedd5;border-color:#fdba74;color:#9a3412;}'+
        '#sho-camdbg-panel{position:fixed;right:14px;top:84px;z-index:21450;width:min(420px,calc(100vw - 28px));max-height:calc(100vh - 110px);overflow:auto;background:rgba(255,255,255,0.985);border:1px solid rgba(15,23,42,0.10);border-radius:18px;box-shadow:0 24px 70px rgba(15,23,42,0.22);font-family:var(--sh-font-ui);display:none;pointer-events:auto;}'+
        '#sho-camdbg-panel.on{display:block;}'+
        '.sho-camdbg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;border-bottom:1px solid rgba(15,23,42,0.08);background:linear-gradient(180deg,#fff,#f8fafc);}'+
        '.sho-camdbg-title{font-size:0.88rem;font-weight:900;color:#111827;}.sho-camdbg-sub{font-size:0.67rem;color:#64748b;margin-top:2px;line-height:1.35;}'+
        '.sho-camdbg-close{width:28px;height:28px;border-radius:50%;border:1px solid rgba(15,23,42,0.10);background:#fff;color:#64748b;font-weight:900;cursor:pointer;}'+
        '.sho-camdbg-body{padding:12px 14px;display:flex;flex-direction:column;gap:10px;}'+
        '.sho-camdbg-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'+
        '.sho-camdbg-row{display:grid;grid-template-columns:72px 1fr 58px;gap:8px;align-items:center;font-size:0.72rem;color:#475569;}'+
        '.sho-camdbg-row input[type=range]{width:100%;accent-color:#2C5F2E;}.sho-camdbg-row input[type=number]{width:58px;border:1px solid #d1d5db;border-radius:8px;padding:5px 6px;font-size:0.72rem;}'+
        '.sho-camdbg-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'+
        '.sho-camdbg-actions button{height:36px;border-radius:10px;border:1px solid rgba(44,95,46,0.24);background:#fff;color:#24552A;font-size:0.74rem;font-weight:850;cursor:pointer;}'+
        '.sho-camdbg-actions button.primary{background:#2C5F2E;color:#fff;border-color:#2C5F2E;}'+
        '#sho-camdbg-output{margin:0;white-space:pre-wrap;background:#0f172a;color:#dcfce7;border-radius:12px;padding:10px;font-size:0.68rem;line-height:1.45;max-height:220px;overflow:auto;}'+
        'body.sho-mobile #sho-camdbg-btn{height:30px;min-width:40px;padding:0 8px;font-size:0.60rem;}'+
        'body.sho-mobile #sho-camdbg-panel{left:8px;right:8px;top:112px;width:auto;max-height:calc(100vh - 124px);}'+
        'body.sho-mobile.sho-landscape #sho-camdbg-panel{top:88px;max-height:calc(100vh - 96px);}'+
        // ── Price chip ─────────────────────────────────────────────────────────
        '.sho-pchip{display:flex;flex-direction:column;align-items:flex-end;padding-right:12px;border-right:1px solid var(--light-gray);}'+
        '.sho-plbl{font-size:0.54rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--mid-gray);}'+
        '.sho-pval{font-size:1.0rem;font-weight:800;color:var(--shd);line-height:1.1;}'+
        '.sho-pval span{color:var(--sha);}'+
        // ── Dock ───────────────────────────────────────────────────────────────
        '#sho-dock{position:fixed;left:14px;top:94px;z-index:9100;display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--panel-bg);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--panel-border);border-radius:18px;padding:10px 7px;pointer-events:auto;box-shadow:var(--panel-shadow);}'+
        '.sho-db{width:60px;height:58px;border-radius:12px;background:transparent;border:1px solid transparent;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:24px;color:rgba(21,24,28,0.66);transition:all 0.16s;position:relative;pointer-events:auto;}'+
        '.sho-db.sho-next-step{border-color:rgba(44,95,46,0.48);box-shadow:0 0 0 3px rgba(44,95,46,0.14);animation:sho-next-pulse 1.25s ease-in-out infinite;}'+
        '@keyframes sho-next-pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.05);}}'+
        '.sho-db:hover{background:rgba(47,107,70,0.09);color:var(--sha);border-color:rgba(47,107,70,0.18);}'+
        '.sho-db.on{background:linear-gradient(180deg,rgba(47,107,70,0.16),rgba(47,107,70,0.10));border-color:rgba(47,107,70,0.38);color:var(--sha-2);box-shadow:inset 0 1px 0 rgba(255,255,255,0.75),0 7px 14px rgba(33,76,51,0.14);}'+
        '.sho-dlbl{font-size:9px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;line-height:1;color:inherit;}'+
        '.sho-dsep{width:36px;height:1px;background:rgba(0,0,0,0.08);margin:2px 0;}'+
        '.sho-dtip{position:absolute;left:calc(100% + 11px);top:50%;transform:translateY(-50%);background:rgba(29,29,31,0.95);color:#fff;font-size:11px;font-weight:500;padding:5px 11px;border-radius:7px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity 0.12s;z-index:9200;}'+
        '.sho-db:hover .sho-dtip{opacity:1;}'+
        // ── Panel ──────────────────────────────────────────────────────────────
        '#sho-panel{position:fixed;left:90px;top:84px;z-index:9090;width:320px;max-height:calc(100vh - 112px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--panel-bg);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--panel-border);border-radius:var(--shr);box-shadow:var(--panel-shadow);pointer-events:auto;opacity:0;transform:translateX(-6px);transition:opacity 0.18s ease,transform 0.18s ease,width 0.18s ease;display:none;}'+
        '#sho-panel.sho-help-pos{left:calc(50vw - 340px);top:10vh;width:680px;resize:both;overflow:auto;min-width:420px;min-height:340px;max-width:min(92vw,980px);}'+
        '#sho-panel.on{opacity:1;transform:translateX(0);display:block;}'+
        '.sho-pi{padding:14px 14px;position:relative;}'+
        '.sho-pdrag{display:flex;align-items:center;justify-content:center;height:14px;margin:-2px -2px 8px;cursor:grab;opacity:0.25;touch-action:none;-webkit-tap-highlight-color:transparent;}'+
        '.sho-pdrag:active{cursor:grabbing;}'+
        '.sho-pdrag span{display:block;width:28px;height:2.5px;background:#1D1D1F;border-radius:2px;}'+
        // ── Panel title ────────────────────────────────────────────────────────
        '.sho-pt{font-size:1.05rem;font-weight:700;line-height:1.2;color:var(--shd);margin-bottom:2px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '.sho-pt em{font-style:italic;color:var(--sha);}'+
        '.sho-ps{font-size:0.65rem;font-weight:400;color:var(--mid-gray);padding-left:0;margin-bottom:12px;line-height:1.5;}'+
        '.sho-mobile-planer-hint{display:none;font-size:0.62rem;line-height:1.45;color:#355146;background:rgba(44,95,46,0.08);border:1px solid rgba(44,95,46,0.2);border-radius:10px;padding:8px 10px;margin:0 0 10px;}'+
        '.sho-pc{position:absolute;top:13px;right:13px;width:26px;height:26px;border-radius:50%;background:rgba(0,0,0,0.05);border:none;cursor:pointer;font-size:12px;color:var(--mid-gray);display:flex;align-items:center;justify-content:center;transition:0.15s;}'+
        '.sho-pc:hover{background:rgba(44,95,46,0.1);color:var(--sha);}'+
        // ── Group ──────────────────────────────────────────────────────────────
        '.sho-grp{background:rgba(255,255,255,0.76);border:1px solid rgba(15,23,42,0.08);border-radius:12px;padding:10px 10px;margin-bottom:8px;box-shadow:0 2px 9px rgba(15,23,42,0.04);}'+
        '.sho-geo-grid{display:grid;grid-template-columns:repeat(2,minmax(180px,1fr));gap:8px;align-items:start;}'+
        '.sho-geo-span2{grid-column:1 / -1;}'+
        '.sho-geo-grid .sho-grp{margin-bottom:0;padding:8px 9px;}'+
        '.sho-geo-grid .sho-r2{margin-bottom:4px;}'+
        '.sho-geo-grid .sho-sel{margin-bottom:4px;}'+
        // ── Group title ────────────────────────────────────────────────────────
        '.sho-gtit{font-size:0.62rem;font-weight:760;text-transform:uppercase;letter-spacing:0.08em;color:#315A44;margin-bottom:6px;}'+
        '.sho-sel{width:100%;padding:7px 9px;background:rgba(246,248,252,0.95);color:var(--shd);border:1px solid rgba(15,23,42,0.12);border-radius:10px;font-size:0.74rem;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin-bottom:5px;cursor:pointer;-webkit-appearance:none;appearance:none;transition:0.14s;}'+
        '.sho-sel:focus{outline:none;border-color:rgba(47,107,70,0.56);box-shadow:0 0 0 3px rgba(47,107,70,0.14);}'+
        '.sho-r2{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:6px;}'+
        '.sho-bs{padding:8px 6px;background:rgba(248,250,252,0.95);border:1px solid rgba(15,23,42,0.10);border-radius:10px;font-size:0.74rem;font-weight:620;color:#5B6677;cursor:pointer;text-align:center;transition:0.14s;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '.sho-bs:hover{background:#fff;border-color:rgba(47,107,70,0.28);}'+
        '.sho-bs.on{background:linear-gradient(180deg,rgba(47,107,70,0.14),rgba(47,107,70,0.09));border-color:rgba(47,107,70,0.45);color:var(--sha-2);box-shadow:0 6px 14px rgba(33,76,51,0.14);}'+
        '.sho-geo-shell{display:flex;flex-direction:column;gap:8px;}'+
        '.sho-geo-main{display:grid;grid-template-columns:1.1fr 0.9fr;gap:8px;}'+
        '.sho-geo-stack{display:flex;flex-direction:column;gap:8px;}'+
        '.sho-inline-hint{font-size:0.62rem;color:#607184;line-height:1.35;}'+
        '.sho-nfo-shell{display:flex;flex-direction:column;gap:10px;}'+
        '.sho-nfo-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'+
        '.sho-nfo-kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'+
        '.sho-nfo-kpi{border:1px solid rgba(16,24,40,0.09);background:linear-gradient(180deg,#ffffff,#f7faf8);border-radius:11px;padding:8px 9px;}'+
        '.sho-nfo-kpi-v{font-size:0.95rem;font-weight:800;color:#1f2937;line-height:1.2;}'+
        '.sho-nfo-kpi-l{font-size:0.60rem;color:#6b7280;text-transform:uppercase;letter-spacing:.06em;margin-top:2px;}'+
        '.sho-nfo-card{border:1px solid rgba(16,24,40,0.08);border-radius:11px;background:#fff;padding:9px 10px;}'+
        '.sho-nfo-title{font-size:0.66rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#334155;margin-bottom:6px;}'+
        '.sho-nfo-row{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(0,0,0,0.06);font-size:0.71rem;}'+
        '.sho-nfo-row:last-child{border-bottom:none;}'+
        '.sho-nfo-row-l{color:#6E6E73;}'+
        '.sho-nfo-row-v{font-weight:700;color:#111827;text-align:right;}'+
        '@media (max-width: 900px){.sho-nfo-actions,.sho-nfo-kpis{grid-template-columns:1fr;}}'+
        '.sho-matgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:2px;}'+
        '.sho-mc{border:1.5px solid transparent;border-radius:12px;cursor:pointer;text-align:center;padding:10px 8px;transition:all 0.14s;background:linear-gradient(180deg,rgba(255,255,255,0.78),rgba(246,248,252,0.9));font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '.sho-mc:hover{background:#fff;border-color:rgba(44,95,46,0.24);box-shadow:0 6px 14px rgba(0,0,0,0.08);}'+
        '.sho-mc.on{background:rgba(44,95,46,0.08);border-color:rgba(44,95,46,0.38);box-shadow:0 8px 16px rgba(33,76,51,0.12);}'+
        '.sho-mball{width:54px;height:54px;border-radius:50%;margin:0 auto 7px;border:1px solid rgba(0,0,0,0.10);background-size:cover;background-position:center;box-shadow:inset -8px -10px 14px rgba(0,0,0,0.22),inset 8px 10px 14px rgba(255,255,255,0.35),0 6px 10px rgba(15,23,42,0.18);}'+
        '.sho-mball.osb{background-image:radial-gradient(circle at 28% 28%,rgba(255,255,255,0.36),rgba(255,255,255,0) 35%),linear-gradient(135deg,#c58c45 0%,#a36a2f 55%,#cf9950 100%);}'+
        '.sho-mball.plywood{background-image:radial-gradient(circle at 28% 28%,rgba(255,255,255,0.35),rgba(255,255,255,0) 35%),linear-gradient(135deg,#d8ad66 0%,#bd8c46 55%,#e0b96f 100%);}'+
        '.sho-mc-lbl{font-size:0.66rem;font-weight:700;color:var(--shd);}'+
        '.sw-osb{background:linear-gradient(135deg,#C4873B,#A86A28 50%,#C9913F);}'+
        '.sw-ply{background:linear-gradient(135deg,#D4A04E,#B88534 50%,#D6A552);}'+
        '.sw-pnc{background:linear-gradient(135deg,#EDEAE3,#D8D4CE 50%,#EDE8E0);}'+
        '.sw-out{background:linear-gradient(135deg,#F5F4F2,#E0DEDB 50%,#F5F4F2);}'+
        '.sho-flr{display:flex;align-items:center;gap:5px;margin-bottom:4px;}'+
        '.sho-flbl{font-size:0.64rem;color:#6E6E73;min-width:46px;flex-shrink:0;}'+
        '.sho-rng-w{display:flex;align-items:center;gap:7px;}'+
        'input[type=range].sho-rng{flex:1;accent-color:var(--sha);cursor:pointer;background:transparent;border:none;padding:0;}'+
        '.sho-rngv{font-size:0.7rem;font-weight:600;color:var(--sha);white-space:nowrap;min-width:90px;text-align:right;}'+
        '.sho-sys-info{font-size:0.68rem;color:#6E6E73;background:rgba(44,95,46,0.05);border:1px solid rgba(44,95,46,0.14);border-radius:8px;padding:6px 10px;margin-bottom:6px;line-height:1.5;}'+
        '.sho-sys-info strong{color:var(--sha);}'+
        '.sho-actionbar{position:sticky;bottom:-1px;z-index:5;background:linear-gradient(180deg,rgba(255,255,255,0.10),rgba(255,255,255,0.98) 24%);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding-top:8px;border-top:1px solid rgba(15,23,42,0.08);}'+
        '#sho-panel.sho-panel-geo{max-height:calc(100vh - 88px);}'+
        '#sho-panel.sho-panel-geo .sho-pi{padding:9px 11px 10px;}'+
        '#sho-panel.sho-panel-geo .sho-pdrag{height:10px;margin:-2px -2px 5px;}'+
        '#sho-panel.sho-panel-geo .sho-pc{top:9px;right:9px;width:24px;height:24px;font-size:11px;}'+
        '#sho-panel.sho-panel-geo .sho-pt{font-size:0.92rem;margin-bottom:0;line-height:1.15;}'+
        '#sho-panel.sho-panel-geo .sho-ps{font-size:0.58rem;margin-bottom:7px;line-height:1.35;}'+
        '#sho-panel.sho-panel-geo .sho-geo-shell{gap:5px;}'+
        '#sho-panel.sho-panel-geo .sho-geo-main{gap:6px;}'+
        '#sho-panel.sho-panel-geo .sho-geo-stack{gap:5px;}'+
        '#sho-panel.sho-panel-geo .sho-grp{padding:6px 8px;margin-bottom:5px;border-radius:10px;}'+
        '#sho-panel.sho-panel-geo .sho-gtit{font-size:0.54rem;margin-bottom:3px;letter-spacing:0.07em;}'+
        '#sho-panel.sho-panel-geo .sho-gtit-tight{margin-top:3px !important;}'+
        '#sho-panel.sho-panel-geo #sho-gg{margin-top:3px;}'+
        '#sho-panel.sho-panel-geo .sho-sel{padding:5px 8px;font-size:0.68rem;margin-bottom:3px;border-radius:8px;}'+
        '#sho-panel.sho-panel-geo .sho-r2{gap:4px;margin-bottom:3px;}'+
        '#sho-panel.sho-panel-geo .sho-bs{padding:6px 4px;font-size:0.65rem;border-radius:8px;min-height:0;}'+
        '#sho-panel.sho-panel-geo .sho-matgrid{gap:5px;margin-bottom:0;}'+
        '#sho-panel.sho-panel-geo .sho-mc{padding:6px 5px;border-radius:10px;}'+
        '#sho-panel.sho-panel-geo .sho-mball{width:42px;height:42px;margin-bottom:3px;}'+
        '#sho-panel.sho-panel-geo .sho-mc-lbl{font-size:0.58rem;}'+
        '#sho-panel.sho-panel-geo .sho-inline-hint{font-size:0.55rem;margin-top:1px;line-height:1.3;}'+
        '#sho-panel.sho-panel-geo .sho-flr{margin-bottom:2px;}'+
        '#sho-panel.sho-panel-geo .sho-flr.sho-flr-gap{margin-top:3px;}'+
        '#sho-panel.sho-panel-geo .sho-flbl{min-width:38px;font-size:0.57rem;}'+
        '#sho-panel.sho-panel-geo .sho-rng-w{gap:5px;}'+
        '#sho-panel.sho-panel-geo .sho-rngv{font-size:0.65rem;min-width:82px;}'+
        '#sho-panel.sho-panel-geo .sho-sys-info{padding:4px 7px;margin-bottom:3px;font-size:0.6rem;line-height:1.35;}'+
        '#sho-panel.sho-panel-geo .sho-geo-hint{font-size:0.58rem !important;line-height:1.32 !important;padding:1px 0 0 !important;}'+
        '#sho-panel.sho-panel-geo .sho-geo-quick{font-size:0.6rem !important;line-height:1.32 !important;}'+
        '#sho-panel.sho-panel-geo label[style*="display:flex"]{gap:6px !important;padding:3px 0 !important;font-size:0.68rem !important;}'+
        '#sho-panel.sho-panel-geo label input[type=checkbox]{width:14px !important;height:14px !important;}'+
        '#sho-panel.sho-panel-geo .sho-actionbar{padding-top:5px;margin-top:0;gap:6px !important;}'+
        '#sho-panel.sho-panel-geo .sho-geo-btn-build{padding:7px 0 !important;font-size:0.74rem !important;border-radius:9px !important;}'+
        '#sho-panel.sho-panel-geo .sho-geo-btn-clear{padding:6px 0 !important;font-size:0.68rem !important;border-radius:9px !important;}'+
        '#sho-grundriss-wrap{height:min(90vh,calc(100vh - 92px));min-height:520px;border-radius:12px;overflow:hidden;border:1px solid rgba(15,23,42,0.09);background:#e8eaed;}'+
        '#sho-grundriss-if{display:block;width:100%;height:100%;min-height:360px;border:0;background:#f5f5f7;}'+
        '.sho-live{display:inline-flex;align-items:center;gap:4px;font-size:0.57rem;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:var(--sha);background:rgba(44,95,46,0.08);border:1px solid rgba(44,95,46,0.18);border-radius:100px;padding:2px 7px;margin-left:6px;}'+
        '.sho-live-dot{width:5px;height:5px;border-radius:50%;background:var(--sha);animation:sho-pulse 1.5s infinite;}'+
        // ── Kontext-Popup ──────────────────────────────────────────────────────
        '#sho-ctx{position:fixed;right:14px;top:84px;z-index:9090;width:320px;max-height:calc(100vh - 104px);overflow:hidden;background:var(--panel-bg);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--panel-border);border-radius:var(--shr);box-shadow:var(--panel-shadow);pointer-events:auto;transform:translateX(8px);opacity:0;transition:transform 0.18s ease,opacity 0.15s ease,width 0.18s ease;display:none;}'+
        '#sho-ctx.on{transform:translateX(0);opacity:1;display:block;}'+
        '#sho-ci{padding:16px 15px;position:relative;}'+
        '.sho-ct{font-size:1.0rem;font-weight:700;color:var(--shd);margin-bottom:2px;border-left:3px solid var(--sha);padding-left:9px;cursor:grab;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}'+
        '.sho-cs{font-size:0.64rem;color:var(--mid-gray);padding-left:12px;margin-bottom:11px;}'+
        '.sho-cc{position:absolute;top:11px;right:11px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,0.05);border:none;cursor:pointer;font-size:12px;color:#6E6E73;display:flex;align-items:center;justify-content:center;transition:0.12s;}'+
        '.sho-cc:hover{background:rgba(44,95,46,0.1);color:var(--sha);}'+
        '.sho-tabs{display:flex;gap:2px;margin-bottom:11px;background:rgba(0,0,0,0.04);border-radius:8px;padding:2px;}'+
        '.sho-tab{flex:1;padding:5px 2px;border:none;border-radius:6px;background:transparent;font-size:0.66rem;font-weight:600;color:#6E6E73;cursor:pointer;transition:0.12s;font-family:"DM Sans",sans-serif;}'+
        '.sho-tab.on{background:#fff;color:var(--shd);box-shadow:0 1px 4px rgba(0,0,0,0.08);}'+
        '.sho-cards{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:11px;}'+
        '.sho-card{background:#F5F5F7;border:1.5px solid transparent;border-radius:10px;padding:10px 7px;cursor:pointer;transition:all 0.14s ease;text-align:center;position:relative;}'+
        '.sho-card:hover{background:#fff;border-color:rgba(44,95,46,0.2);box-shadow:0 3px 12px rgba(0,0,0,0.07);transform:translateY(-1px);}'+
        '.sho-card.on{background:rgba(44,95,46,0.07);border-color:rgba(44,95,46,0.3);}'+
        '.sho-cico{font-size:20px;line-height:1;margin-bottom:4px;}'+
        '.sho-ctit{font-size:0.7rem;font-weight:600;color:var(--shd);margin-bottom:1px;}'+
        '.sho-csub{font-size:0.6rem;color:#6E6E73;}'+
        '.sho-cdim{font-size:0.56rem;color:var(--sha);margin-top:2px;font-weight:500;}'+
        '.sho-cbadge{position:absolute;top:4px;right:4px;background:var(--sha);color:#fff;font-size:0.54rem;font-weight:700;padding:2px 5px;border-radius:100px;}'+
        '.sho-acts{display:flex;gap:6px;margin-top:3px;}'+
        '.sho-bins{flex:2;padding:9px;background:var(--shd);color:#fff;border:none;border-radius:8px;font-size:0.78rem;font-weight:600;cursor:pointer;font-family:"DM Sans",sans-serif;transition:0.12s;}'+
        '.sho-bins:hover{background:var(--sha);}'+
        '.sho-brem{flex:1;padding:9px;background:rgba(200,60,40,0.07);color:#c43c28;border:1px solid rgba(200,60,40,0.16);border-radius:8px;font-size:0.78rem;font-weight:600;cursor:pointer;font-family:"DM Sans",sans-serif;transition:0.12s;}'+
        '.sho-corner{background:rgba(200,169,110,0.08);border:1px solid rgba(200,169,110,0.26);border-radius:9px;padding:14px;text-align:center;}'+
        '.sho-nope{text-align:center;padding:16px;color:#6E6E73;font-size:0.72rem;}'+
        '#sho-tip{position:fixed;pointer-events:none;z-index:9300;background:var(--shd);color:#fff;font-size:0.66rem;font-weight:500;padding:5px 11px;border-radius:8px;opacity:0;transition:opacity 0.1s;box-shadow:0 3px 12px rgba(0,0,0,0.25);border-left:3px solid var(--sha);white-space:nowrap;}'+
        '#sho-tip.on{opacity:1;}'+
        '#sho-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(14px);background:rgba(21,24,28,0.92);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:0.78rem;font-weight:560;padding:10px 20px;border-radius:14px;opacity:0;pointer-events:none;box-shadow:0 16px 36px rgba(16,24,40,0.30);z-index:9400;transition:all 0.2s ease;white-space:nowrap;}'+
        '#sho-toast.on{opacity:1;transform:translateX(-50%) translateY(0);}'+
        // Phase-Indikator
        '#sho-phase-ind{position:fixed;bottom:56px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;background:#ffffff;border:1.5px solid #E0E0E5;border-radius:100px;padding:5px 14px;z-index:9100;font-size:0.68rem;color:#6E6E73;font-weight:500;box-shadow:0 2px 8px rgba(0,0,0,0.07);}'+
        '.sho-pi-dot{width:6px;height:6px;border-radius:50%;background:rgba(0,0,0,0.15);}'+
        '.sho-pi-dot.on{background:var(--sha);}'+
        '@keyframes sho-pulse{0%,100%{opacity:1;}50%{opacity:0.45;}}'+
        '@keyframes sho-fadeUp{from{opacity:0;transform:translateY(28px);}to{opacity:1;transform:translateY(0);}}'+
        'body{pointer-events:auto;}canvas{pointer-events:auto;}'+
        // Leaflet map tooltip
        '.sh-map-tooltip{background:rgba(61,107,79,0.9)!important;border:none!important;color:#fff!important;font-size:10px!important;font-weight:700!important;border-radius:4px!important;padding:2px 6px!important;}'+
        // Öffnungen Panel
        '.sho-op-shell{display:flex;flex-direction:column;gap:8px;}'+
        '.sho-op-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:rgba(244,246,250,0.85);border:1px solid rgba(214,220,230,0.9);}'+
        '.sho-op-filters{display:flex;gap:6px;flex-wrap:wrap;}'+
        '.sho-op-chip{padding:5px 10px;border-radius:999px;border:1px solid rgba(31,41,55,0.16);background:#fff;color:#374151;font-size:0.64rem;font-weight:700;cursor:pointer;transition:all .14s;}'+
        '.sho-op-chip:hover{border-color:rgba(44,95,46,0.36);color:#1f5130;}'+
        '.sho-op-chip.on{background:rgba(44,95,46,0.10);border-color:rgba(44,95,46,0.42);color:#1f5130;}'+
        '.sho-op-chip.sho-op-neutral{margin-left:auto;background:rgba(31,41,55,0.06);border-color:rgba(31,41,55,0.18);color:#374151;}'+
        '.sho-op-mode{font-size:0.62rem;font-weight:800;border-radius:999px;padding:4px 8px;border:1px solid rgba(0,0,0,0.08);white-space:nowrap;}'+
        '.sho-op-mode.neutral{background:rgba(100,116,139,0.08);color:#475569;}'+
        '.sho-op-mode.insert{background:rgba(44,95,46,0.10);color:#1f5130;border-color:rgba(44,95,46,0.26);}'+
        '.sho-op-mode.delete{background:rgba(192,57,43,0.10);color:#A72B24;border-color:rgba(192,57,43,0.28);}'+
        '.sho-op-section{display:block;}'+
        '.sho-op-section.hidden{display:none;}'+
        '.sho-op-face{font-size:0.67rem;font-weight:700;color:#1d2939;}'+
        '.sho-op-count{font-size:0.63rem;color:#6b7280;}'+
        '.sho-op-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:0;}'+
        '.sho-op-card{border-radius:11px;padding:8px 6px;cursor:pointer;text-align:center;transition:all 0.14s;user-select:none;border:1.5px solid transparent;background:linear-gradient(180deg,rgba(255,255,255,0.85),rgba(246,248,252,0.9));}'+
        '.sho-op-card:hover{background:#fff!important;border-color:rgba(0,0,0,0.15)!important;transform:translateY(-1px);box-shadow:0 6px 12px rgba(0,0,0,0.08);}'+
        '.sho-op-card.on{box-shadow:0 0 0 3px rgba(34,136,204,0.12);}'+
        '.sho-op-card.door.on{box-shadow:0 0 0 3px rgba(200,120,48,0.12);}'+
        '.sho-op-ico{display:flex;justify-content:center;margin-bottom:6px;}'+
        '.sho-op-title{font-size:0.66rem;font-weight:700;color:#1D1D1F;line-height:1.2;}'+
        '.sho-op-sub{font-size:0.56rem;color:#6E6E73;line-height:1.2;}'+
        '.sho-op-er-btn{transition:all 0.14s;cursor:pointer;user-select:none;border-radius:10px;}'+
        '.sho-op-er-btn:hover{background:rgba(192,57,43,0.05)!important;}'+
        '@media (max-width: 900px){.sho-op-grid{grid-template-columns:repeat(2,1fr);}}'+
        // ── STATIK PANEL CSS ────────────────────────────────────────────────
        '.shs-header{display:flex;align-items:center;gap:8px;margin-bottom:12px;}'+
        '.shs-status-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:100px;font-size:0.62rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;}'+
        '.shs-ok{background:rgba(34,197,94,0.12);color:#16a34a;border:1px solid rgba(34,197,94,0.28);}'+
        '.shs-warn{background:rgba(245,158,11,0.12);color:#d97706;border:1px solid rgba(245,158,11,0.28);}'+
        '.shs-fail{background:rgba(239,68,68,0.12);color:#dc2626;border:1px solid rgba(239,68,68,0.28);}'+
        '.shs-neutral{background:rgba(107,114,128,0.1);color:#6b7280;border:1px solid rgba(107,114,128,0.2);}'+
        '.shs-cards{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-bottom:8px;}'+
        '.shs-card{background:rgba(0,0,0,0.024);border:1.5px solid transparent;border-radius:10px;padding:9px 6px;text-align:center;transition:0.14s;}'+
        '.shs-card.ok{border-color:rgba(34,197,94,0.24);background:rgba(34,197,94,0.06);}'+
        '.shs-card.warn{border-color:rgba(245,158,11,0.28);background:rgba(245,158,11,0.07);}'+
        '.shs-card.fail{border-color:rgba(239,68,68,0.28);background:rgba(239,68,68,0.07);}'+
        '.shs-card-ico{font-size:16px;line-height:1;margin-bottom:3px;}'+
        '.shs-card-lbl{font-size:0.6rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#6E6E73;margin-bottom:2px;}'+
        '.shs-card-val{font-size:0.62rem;font-weight:700;}'+
        '.shs-card-val.ok{color:#16a34a;}.shs-card-val.warn{color:#d97706;}.shs-card-val.fail{color:#dc2626;}.shs-card-val.neutral{color:#6b7280;}'+
        '.shs-card-sub{font-size:0.56rem;color:#9ca3af;margin-top:1px;line-height:1.3;}'+
        '.shs-loads{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px;}'+
        '.shs-load-item{background:rgba(0,0,0,0.024);border-radius:8px;padding:7px 8px;display:flex;align-items:center;justify-content:space-between;}'+
        '.shs-load-lbl{font-size:0.61rem;color:#6E6E73;font-weight:500;}'+
        '.shs-load-val{font-size:0.72rem;font-weight:700;color:var(--shd);font-family:"DM Sans",monospace;}'+
        '.shs-load-unit{font-size:0.55rem;color:#9ca3af;margin-left:2px;}'+
        '.shs-check-row{padding:7px 9px;border-radius:8px;margin-bottom:4px;position:relative;overflow:hidden;}'+
        '.shs-check-row.ok{background:rgba(34,197,94,0.05);}'+
        '.shs-check-row.warn{background:rgba(245,158,11,0.07);}'+
        '.shs-check-row.fail{background:rgba(239,68,68,0.07);}'+
        '.shs-check-comp{font-size:0.68rem;font-weight:600;color:var(--shd);margin-bottom:1px;}'+
        '.shs-check-msg{font-size:0.61rem;color:#6E6E73;line-height:1.4;}'+
        '.shs-check-pill{position:absolute;top:6px;right:7px;font-size:0.54rem;font-weight:700;padding:2px 6px;border-radius:100px;text-transform:uppercase;}'+
        '.shs-check-pill.ok{background:rgba(34,197,94,0.15);color:#16a34a;}'+
        '.shs-check-pill.warn{background:rgba(245,158,11,0.18);color:#d97706;}'+
        '.shs-check-pill.fail{background:rgba(239,68,68,0.15);color:#dc2626;}'+
        '.shs-bar-outer{height:3px;background:rgba(0,0,0,0.07);border-radius:2px;margin-top:4px;overflow:hidden;}'+
        '.shs-bar-inner{height:100%;border-radius:2px;transition:width 0.4s ease;}'+
        '.shs-dir-row{display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid rgba(0,0,0,0.05);}'+
        '.shs-dir-lbl{font-size:0.62rem;color:#6E6E73;font-weight:500;}'+
        '.shs-dir-val{font-size:0.62rem;font-weight:700;}'+
        '.shs-input-row{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:5px;}'+
        '.shs-norm-note{font-size:0.58rem;color:#9ca3af;line-height:1.5;font-family:"DM Sans",sans-serif;padding:6px 8px;background:rgba(0,0,0,0.024);border-radius:6px;border-left:2px solid rgba(44,95,46,0.25);}'+
        '.shs-export-btns{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px;}'+
        '.shs-btn-primary{padding:9px 6px;background:var(--shd);color:#fff;border:none;border-radius:9px;font-size:0.71rem;font-weight:600;cursor:pointer;font-family:"DM Sans",sans-serif;transition:0.14s;text-align:center;}'+
        '.shs-btn-primary:hover{background:var(--sha);}'+
        '.shs-btn-secondary{padding:9px 6px;background:rgba(44,95,46,0.08);color:var(--sha);border:1px solid rgba(44,95,46,0.2);border-radius:9px;font-size:0.71rem;font-weight:600;cursor:pointer;font-family:"DM Sans",sans-serif;transition:0.14s;text-align:center;}'+
        '.shs-btn-secondary:hover{background:rgba(44,95,46,0.15);}'+
        '.shs-empty{text-align:center;padding:28px 12px;color:#9ca3af;font-size:0.72rem;line-height:1.6;}'+
        '.shs-empty-ico{font-size:2rem;margin-bottom:8px;opacity:0.4;}'+
        // Dock-Badge für Statik Status
        '.sho-db-badge{position:absolute;top:6px;right:6px;width:8px;height:8px;border-radius:50%;border:1.5px solid #fff;}'+
        '.sho-db-badge.ok{background:#16a34a;}.sho-db-badge.warn{background:#d97706;}.sho-db-badge.fail{background:#dc2626;}'+
        // Ampel-Widget komplett ausblenden (nicht benötigt)
        '#sh-ampel{display:inline-flex!important;}#sh-ampel~#sh-ampel{display:none!important;}';
    var s=document.createElement('style');s.id='sho-v30';s.textContent=css;document.head.appendChild(s);

    // ── Responsive / Mobile CSS ───────────────────────────────────────────────
    (function(){
        if(document.getElementById('sho-resp-css')) return;
        var rs = document.createElement('style');
        rs.id  = 'sho-resp-css';
        rs.textContent = [

            /* ── TABLET portrait + landscape (601–1024px) ──────────────────── */
            'body.sho-tablet #sho-topbar{height:56px;padding:0 12px;left:10px;right:10px;top:10px;border-radius:14px;}',
            'body.sho-tablet .sho-logo{font-size:1.05rem;}',
            'body.sho-tablet .sho-logo-tag{display:none;}',
            'body.sho-tablet .sho-pchip{display:none;}',
            'body.sho-tablet #sho-order-btn{height:34px;padding:0 13px;font-size:0.64rem;}',
            // v7.19-UI: Tablet – Logos kleiner, min-width reduzieren
            'body.sho-tablet .sho-partner-logo{height:30px;max-height:30px;}',
            'body.sho-tablet .sho-logo-tag{display:none;}',
            'body.sho-tablet #sho-dock{top:82px;left:10px;}',
            'body.sho-tablet .sho-db{width:58px;height:58px;min-width:58px;min-height:58px;}',
            'body.sho-tablet .sho-dlbl{font-size:9px;}',
            'body.sho-tablet #sho-panel{top:72px;left:76px;width:min(480px,calc(100vw - 96px));max-height:calc(100vh - 88px);-webkit-overflow-scrolling:touch;}',
            'body.sho-tablet #sho-panel.sho-help-pos{right:10px!important;left:auto!important;top:72px!important;width:min(560px,calc(100vw - 20px))!important;}',
            'body.sho-tablet #sho-ctx{top:72px;right:10px;width:min(420px,calc(100vw - 20px));max-height:calc(100vh - 80px);-webkit-overflow-scrolling:touch;}',
            'body.sho-tablet #sho-grundriss-wrap{min-height:min(70vh,620px);}',
            'body.sho-tablet .sho-btn{min-height:44px;padding:8px 14px;font-size:0.72rem;}',
            'body.sho-tablet #sho-proj-btns{display:none;}',
            'body.sho-tablet #sho-wh-logo,body.sho-tablet #sho-wh-text{display:none!important;}',
            'body.sho-tablet .sho-geo-main{grid-template-columns:1fr;}',
            'body.sho-tablet #sho-lang-curr{padding:4px 7px;}',

            /* ── MOBILE base (≤600px) ───────────────────────────────────────── */
            /* Topbar — slim, hide non-essential */
            'body.sho-mobile #sho-topbar{height:58px;padding:0 8px;gap:5px;left:max(8px,env(safe-area-inset-left,0px));right:max(8px,env(safe-area-inset-right,0px));top:max(8px,env(safe-area-inset-top,0px));border-radius:12px;}',
            'body.sho-mobile #sho-tl{gap:8px;}',
            'body.sho-mobile .sho-logo{font-size:0.86rem;}',
            'body.sho-mobile .sho-logo-tag{display:none;}',
            'body.sho-mobile .sho-badge{display:none;}',
            'body.sho-mobile #sho-tc{display:flex;position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9400;min-width:0;padding:0;pointer-events:auto;}',
            'body.sho-mobile #sho-order-btn{height:34px;padding:0 16px;font-size:0.66rem;letter-spacing:0.07em;background:rgba(255,255,255,0.94);box-shadow:0 10px 24px rgba(33,76,51,0.16);position:relative;}',
            'body.sho-mobile .sho-pchip{display:flex;padding-right:6px;border-right:none;min-width:64px;align-items:flex-end;}',
            'body.sho-mobile .sho-plbl{display:none;}',
            'body.sho-mobile .sho-pval{font-size:0.78rem;line-height:1.05;white-space:nowrap;}',
            'body.sho-mobile .sho-partner-logo{height:22px;max-height:22px;max-width:82px;}',
            'body.sho-mobile .sho-logo-text{font-size:0.65rem;}',
            'body.sho-mobile .sho-brand-sep{display:none;}',
            'body.sho-mobile #sho-proj-btns{display:none;}',
            'body.sho-mobile #sho-lang-curr{padding:4px 6px;gap:5px;}',
            'body.sho-mobile #sho-lang-curr .curr-code{font-size:0.62rem;}',
            'body.sho-mobile #sho-flag-img{min-width:22px;height:16px;font-size:0.56rem;}',
            'body.sho-mobile #sho-lang-curr div span[data-i18n="ui.lang_lbl"]{display:none;}',
            'body.sho-mobile #sho-wh-logo,body.sho-mobile #sho-wh-text{display:none!important;}',
            'body.sho-mobile .sho-geo-main{grid-template-columns:1fr;}',

            /* Dock — bottom nav bar */
            'body.sho-mobile.sho-portrait #sho-dock{',
            '  left:0!important;right:0!important;top:auto!important;',
            '  bottom:0;width:100%;',
            '  flex-direction:row;justify-content:flex-start;align-items:center;overflow-x:auto;',
            '  border-radius:0;padding:3px 8px 4px;gap:5px;',
            '  border-top:1.5px solid #E0E0E5;border-left:none;',
            '  border-right:none;border-bottom:none;',
            '  box-shadow:0 -2px 12px rgba(0,0,0,0.08);',
            '  /* safe area for notch phones */',
            '  padding-bottom:max(6px,env(safe-area-inset-bottom,6px));',
            '}',
            'body.sho-mobile.sho-portrait .sho-db{width:54px;height:50px;min-width:54px;min-height:48px;border-radius:10px;flex:0 0 auto;}',
            'body.sho-mobile.sho-portrait .sho-dlbl{font-size:8px;}',
            'body.sho-mobile.sho-portrait .sho-dsep{display:none;}',
            'body.sho-mobile.sho-portrait .sho-dtip{display:none;}',

            /* Panel — bottom sheet */
            'body.sho-mobile.sho-portrait #sho-panel{',
            '  left:0!important;right:0!important;top:auto!important;',
            '  bottom:62px;width:100%!important;',
            '  max-height:64vh;',
            '  border-radius:18px 18px 0 0;',
            '  transform:translateY(calc(100% + 62px));',
            '  transition:transform 0.28s cubic-bezier(0.4,0,0.2,1),opacity 0.2s;',
            '  display:block!important;opacity:1;',
            '}',
            'body.sho-mobile.sho-portrait #sho-panel.on{transform:translateY(0);}',
            'body.sho-mobile.sho-portrait #sho-panel.sho-help-pos{left:0!important;right:0!important;top:auto!important;width:100%!important;}',
            /* Panel: nur #sho-pbody scrollt (Touch) */
            'body.sho-mobile.sho-portrait .sho-pi{padding-bottom:34px;padding-top:10px;display:flex;flex-direction:column;flex:1;min-height:0;max-height:100%;}',
            'body.sho-mobile #sho-panel{overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-overflow-scrolling:touch;}',
            'body.sho-mobile #sho-pbody{flex:1 1 auto;min-height:120px;max-height:none;overflow-y:auto!important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;}',
            'body.sho-mobile .sho-mobile-planer-hint{display:block!important;}',
            'body.sho-mobile.sho-portrait #sho-panel{max-height:min(78vh,calc(100dvh - 118px))!important;}',

            /* Context panel (openings) — bottom sheet */
            'body.sho-mobile.sho-portrait #sho-ctx{',
            '  left:0!important;right:0!important;top:auto!important;',
            '  bottom:62px;width:100%!important;max-width:100%!important;',
            '  border-radius:18px 18px 0 0;',
            '}',

            /* Toast + phase indicator above dock */
            'body.sho-mobile.sho-portrait #sho-toast{bottom:96px;}',

            /* Make all panel buttons finger-friendly */
            'body.sho-mobile .sho-db{min-height:44px;min-width:44px;}',
            'body.sho-mobile select,.sho-mobile input[type=range]{min-height:40px;font-size:16px!important;}',
            'body.sho-mobile .sho-grp button{min-height:44px;}',
            'body.sho-mobile input[type=checkbox]{width:20px!important;height:20px!important;}',

            /* ── MOBILE landscape (≤900px AND max-height≤450px) ─────────────── */
            /* Keep side dock, compress topbar, panel slides from left */
            'body.sho-mobile.sho-landscape #sho-topbar{height:44px;padding:0 10px;}',
            'body.sho-mobile.sho-landscape #sho-tc{top:52px;}',
            'body.sho-mobile.sho-landscape #sho-order-btn{height:30px;padding:0 13px;font-size:0.61rem;}',
            'body.sho-mobile.sho-landscape #sho-dock{',
            '  left:0!important;top:44px!important;',
            '  bottom:0;width:52px;height:auto;',
            '  flex-direction:column;justify-content:flex-start;',
            '  border-radius:0;border-right:1.5px solid #E0E0E5;',
            '  border-top:none;border-left:none;border-bottom:none;',
            '  padding:6px 4px;gap:2px;',
            '}',
            'body.sho-mobile.sho-landscape .sho-db{width:46px;height:46px;border-radius:8px;}',
            'body.sho-mobile.sho-landscape .sho-dsep{width:28px;}',
            'body.sho-mobile.sho-landscape .sho-dtip{display:none;}',
            'body.sho-mobile.sho-landscape #sho-panel{',
            '  left:54px!important;top:44px!important;bottom:0;',
            '  width:min(280px,55vw)!important;max-height:calc(100vh - 44px);',
            '  border-radius:0;transform:translateX(-8px);',
            '}',
            'body.sho-mobile.sho-landscape #sho-panel.sho-help-pos{left:54px!important;right:auto!important;top:44px!important;width:min(340px,62vw)!important;}',
            'body.sho-mobile.sho-landscape #sho-ctx{left:54px!important;right:auto!important;top:44px!important;bottom:0!important;width:min(340px,62vw)!important;max-height:calc(100vh - 44px);border-radius:0;}',
            'body.sho-mobile .sho-geo-grid{grid-template-columns:1fr;}',
            'body.sho-mobile.sho-landscape #sho-panel.on{transform:translateX(0);}',

            'body.sho-mobile #sho-grundriss-wrap{min-height:min(58vh,480px);}',
            'body.sho-mobile #sho-panel .sho-btn{min-height:44px;padding:8px 14px;font-size:0.72rem;}',
            'body.sho-mobile #sho-panel.sho-panel-geo .sho-bs{min-height:40px;padding:8px 6px;font-size:0.68rem;}',
            'body.sho-mobile #sho-panel.sho-panel-geo .sho-sel{min-height:40px;padding:8px 10px;font-size:0.72rem;}',

        ].join('');
        document.head.appendChild(rs);
    }());

}

// ── HERRMANN Glas-Badge über dem Canvas (statt / zusätzlich zur 3D-Plane auf der Drehscheibe) ─
function SHO_installCanvasBrandBadge(){
    if (document.getElementById('sh-canvas-brand-wrap')) return;
    try {
        var sc = window.SH_CONFIG && window.SH_CONFIG.SCENE;
        if (sc && sc.showCanvasBrandBadge === false) return;
    } catch (e0) {}
    var C = (window.SH_CONFIG && window.SH_CONFIG.COMPANY) || {};
    var href = C.website || 'https://www.herrmann-sarl.fr';
    var wrap = document.createElement('div');
    wrap.id = 'sh-canvas-brand-wrap';
    wrap.setAttribute('aria-label', 'HERRMANN');
    wrap.innerHTML =
        '<a id="sh-canvas-brand-link" href="'+href+'" target="_blank" rel="noopener noreferrer">' +
        '<span class="sh-cb-accent" aria-hidden="true"></span>' +
        '<img id="sh-canvas-brand-img" alt="HERRMANN" />' +
        '<span class="sh-cb-lines"><span class="sh-cb-tag">WikiHouse Skylark</span>' +
        '<span class="sh-cb-sub">Planung · Modulhaus · HERRMANN</span></span></a>';
    document.body.appendChild(wrap);
    function syncImg(){
        var top = document.getElementById('sho-h-logo');
        var img = document.getElementById('sh-canvas-brand-img');
        if (!img) return;
        if (top && top.src && String(top.src).length > 12) {
            img.src = top.src;
            img.style.display = '';
        } else {
            img.style.display = 'none';
        }
    }
    syncImg();
    setTimeout(syncImg, 120);
    setTimeout(syncImg, 900);
}
window.SHO_installCanvasBrandBadge = SHO_installCanvasBrandBadge;

// ── UI AUFBAUEN ──────────────────────────────────────────────────────────────
function SHO_UI(self){
    // Guard: nie doppelt aufbauen
        if(document.getElementById('sho-dock')){
        // Dock existiert schon — nur Events neu binden
        document.getElementById('sho-dock').querySelectorAll('.sho-db').forEach(function(b){
            b.onclick=function(){
                var s=this.getAttribute('data-s');
                if(s==='tpl' && window.SH_showTemplatesModal){
                    SHO_closePanel();
                    window.SH_showTemplatesModal();
                    return;
                }
                SHO.panelOpen===s?SHO_closePanel():SHO_openPanel(self,s);
            };
        });
        return;
    }
    // Topbar
    var tb=document.createElement('div');tb.id='sho-topbar';
    // v7.19-UI: Logos als Base64 eingebettet – kein PlayCanvas-Asset nötig, kein Qualitätsverlust
    var _SHO_H_LOGO='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABkCAIAAABM5OhcAAABCGlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGA8wQAELAYMDLl5JUVB7k4KEZFRCuwPGBiBEAwSk4sLGHADoKpv1yBqL+viUYcLcKakFicD6Q9ArFIEtBxopAiQLZIOYWuA2EkQtg2IXV5SUAJkB4DYRSFBzkB2CpCtkY7ETkJiJxcUgdT3ANk2uTmlyQh3M/Ck5oUGA2kOIJZhKGYIYnBncAL5H6IkfxEDg8VXBgbmCQixpJkMDNtbGRgkbiHEVBYwMPC3MDBsO48QQ4RJQWJRIliIBYiZ0tIYGD4tZ2DgjWRgEL7AwMAVDQsIHG5TALvNnSEfCNMZchhSgSKeDHkMyQx6QJYRgwGDIYMZAKbWPz9HbOBQAAAWdklEQVR4nO2ce1RUR57Hf1V17+1386YBQQUMqKBiABOj5hiNiiZEE0yymdXkZM6JxomeMU4mGyczO3/sJs4mc2Z3NolmzJ64nuNBE58rZAAnvhXCqBCDoICMqBDeTTf9oLvvo/aPO7YtDZg9k6tMtj5/cOhbv6r6VfX31q+qbt1GlFJgML5v8P12gPHDhAmLoQlMWAxNYMJiaAITFkMTmLAYmsCExdAEJiyGJjBhMTSBCYuhCUxYDE1gwmJoAhMWQxOYsBiawITF0AQmLIYmMGExNIEJi6EJTFgMTWDCYmgCExZDE5iwGJrAhMXQBCYshiYwYTE0gQmLoQlMWAxNYMJiaAJ3Lytrbm4+fPgwAEiSlJeXt3DhwtDUo0ePnj9/nuM4ACgsLMzIyAAAURR37drV29uL8TD3gCRJU6dOLSwsVD+WlpbW19erJQQxmUyJiYnTp09PTU0dkj20RhVKqdFoTEpKmjZtWnp6+hD7qqqqkydP8jyvOjZ37ty5c+cOsTl48GBzczMhRP341FNPPfDAA0Ns7Hb7rl27AoEAQkiW5fT09KKiovDWlZSUNDQ0cBwny3JycvILL7yAEFKTFEXZu3fv9evXEUKxsbGrVq1SvWpvb9+7d68kSarl008/nZaWFixQ7X9KKUJoWMe+T+g95NChQ1ar1WKx8Dy/adOmIambNm3ied5isVit1oMHD6oXPR5Pbm6u0Wi0DocgCKtXrw6WsGrVKp1OpyZZbhEVFWWz2TIyMt58802n0xle4xD7yMhIm802adKkn/3sZ319faH2W7ZsIYSo9nq9ftGiRT6fL9Tgxo0bmZmZJpNJLdBqtR46dCi8H/bs2WM2m9VyTCbT5MmTv/3223Cz1atXC4JgtVrNZnNCQkJ1dXUwKRAIFBQU6PV6o9GYm5vr8XjU62fPno2JiVEL1+v169evD+9/NXVYx75H7mko5DjOdAtBEIakCoIQTA0dRQwGg3rRaDQGb9lh0el0phDMZrPBYEAIIYQcDsfHH3/829/+lob8bFNojWazWbXHGCOEBgYGPvnkky1btoTa8zwftI+MjKyrqzt9+nSoAwcOHOju7lblEt4QFVmWDx8+HKzaarX29vYeOXJklOZYLJZAIPDBBx9IkhRM1ev1aqrBYAheJIQEq46IiCgtLa2trR22/8Md+365p6Hwb4FSajAYNmzYoNPpghfVUBhuyXHc66+/PmXKFLfb/cc//rGsrIwQotPpDh48uHHjxujo6PDyX3311fz8fI/Hc/z48YMHD2KM9Xp9aWnppk2bEhMTh3XJ7/d/9tlnCxcuVOXucrn2799PCKGUjnIDXL16taqqSo1ciqJgjBVFKS8vX7169bDhXoXn+aNHj54+ffqxxx4btZ9ugzF2Op0fffTR9u3bRylZI8aQsEYfjRRF0ev1b7755l1vNUopxvixxx6bOXMmACxbtqygoKCxsRFj7PV67Xb7EGGpOnj44YcXL14MAMuXL7969WpNTQ0hxOv1tre3hwsLY0wIURTl+PHjTU1NmZmZAHDs2LHGxkZCiNls9vl8oaNLKEeOHHE4HDqdzmKx5OXlHT16lOf56urqy5cvZ2VljdQiSqnf7//www/nzp2rivKuKIoiCEJ5eXllZWX4XFBrxtCqUFGU0Q0opR6P5zuWJoqi+o/JZIqJiVEURRWcXq8f1j6oA57nbTab6gwhJDIyMtwNk8lUUFCAMbbb7Xv37gUAWZZ37doliqLJZFqxYoU6boXX4vf7S0tLCSGiKGZlZb3xxhtGoxEAHA5HWVnZSK02Go3p6emEkLNnz1ZUVHyX5lNKU1NTBUHwer1bt24dSeXacX9GLEEQjh07tmbNGrX31bHq66+/Dp94BcEYezyeDRs26PX64HdGKV27dm1+fn64vWojSVJtbe3ly5c5jvP5fLNmzUpISBi2fNVeluWGhoaLFy+q9rNnzx4/fny4pSiKS5cuvXjxYlNTkxpem5qaqqurAWDmzJlz5szZvXv3sLWcP3++vr6eEBIIBObPn5+TkzN16tSvvvqKEPLFF1+89tproRMmFUVRrFbr+vXr33jjDXXQWrBgQeh8YFhEUVy5cuWZM2dOnTp17NixI0eOLFu2bPQs3y/3R1iEkGvXrjU1NYVeFARhpBsdABBCoiiWlpaGqgohFNxrCLWUJOk3v/mNzWaz2+1ff/210+lECOXk5PzqV78Kj6SqrLdu3VpSUuJwOC5evGi32zHGU6ZM+fWvfz2s1mVZHj9+/LJlyxobG2/cuHH48OH6+nq3200IeeGFFywWy0ijb3l5udfrFQQhIiJiwYIFCKGCgoLKykqdTtfY2FhdXT1//vzwXOoa8PDhw0eOHDl//vz+/ftXr149bPmhJCcnr127trKyUhTFbdu2LV68+F7OtO5bKFQX0qHcdfKEEAqu0oOETzgQQpTSEydOFBcXf/nllwMDAwCQm5tbXFw8efLkkQqvqqoqLi6uqKiw2+2U0pycnM8//zwnJ2cUf55//nk1UH744YfqfD89PX3p0qXBKDwEh8Nx5MgRjuNEUczLy1NnVIsXL46OjqaUDg4OlpSUDJtRURSj0aiOZ5TSTz/9tK+v764qCQQCS5YseeSRRwCgurq6rKxslIDwvXN/Riy/319YWPiTn/wkdHzaunVraWnpSI1XFMVisWzbts1qtYbmGnaXDyE0adIkQRA6OztdLhchpK6u7ne/+90777wzUhCZOHGi0Wjs7Ox0Op08z9fX12/ZsuX99983mUzD2ouimJmZ+eijj5aUlLS0tCCEFEV5+umnjUajLMvDZjlx4kRra6s66583b566B5aYmDht2rTTp0/zPH/8+PHu7u74+PjwvIFAYO7cuUuWLDl06NClS5d279591ym8oigIoVdeeaWqqkqSpG3btr300kvqInT0jN8L90dYiqIkJyfPmjUr9GJJSckobVY3EebMmRM+CwkvXBCE999/Pz8//9q1az//+c/PnTtHKd2xY0dGRsaaNWvCS0YI/fKXvywoKGhtbX3rrbcqKysppcXFxRkZGRs3bhzJHwB4/vnnKyoqVFXFxcUNu4EetC8rKxNFUa/XC4Kwc+fOffv2qVX39PRwHIcxbmtrO3ny5LPPPjtsdoTQunXrjh496vV6P/nkE6PRyHHcXVWyaNGiBQsWlJeXf/PNN3v27OE47t5M5O9bKAy/rUe60UMZfUsi1EzdBszOzn733XctFgsAYIy3bdvW0dExbBZ1F3vq1KnvvfeeGpsEQdixY0dbW9soFc2fPz8rK8vtdrvd7gULFkyaNGkky+vXr586dUodZmRZbm1trauru3TpUl1dXU9Pj2ojy/Lod1deXt7y5ctlWe7q6mptbf0ucyae5zds2GAymSRJqqqqUp8j3TXX384Y2scaHXXyXlJSoq7PVdT4OG/evOCzudAk9Z+ZM2cWFhbu2rVLr9dfv359z549r7/+enj5wfA6efLkZ555Zvv27Xq9/ubNmzt37nz77bdH8spoNG7cuHHfvn08z7/88suj+F9RUdHd3a0G+pSUFKPRGKwRIdTd3e1wODiOq6qqamlpGekpHkJozZo1ZWVlLpfru+vjoYceKigo2L9//0hbLVrwdyMsdXvzpz/9aehFSZIyMzMrKipC1RbOj3/849LSUq/Xy3Hc7t27V61aFRcXN7r9gQMHnE4nx3F79+598cUXU1JSRjIuLCwMX5kOQRTFL774Ql1VREZGFhcXJycnhxoUFxdv3ryZ47i+vr7y8vJRHg9nZ2cXFRX94Q9/uOuUIAjGeP369WoMvWcLw3saCmVZ9t0iPNJLkhRMDQ2Lfr/f5/OpfwfD8Pv9QUtRFFVLv98fGlBmzJhRUFDgcrkkSaqvr9+5c+foNWZkZCxfvtzj8UiS1NzcvGPHjuCumGrs9/tH2hYBAEVRgsWqbly4cKG6ulqWZZfLlZ+fn5GRYbyTJ554IiYmxuv1iqK4b98+r9cbbI5aXWj5a9asSUhI8Hg8amogEAitWu2oIT08Y8aMlStXut3uIY5pxz0dsVJSUoqKiiilgUAgfCWfk5Pz7LPPCoKAEAqOEBzHFRQUZGdnhwc7AJBlOSkpKZg0b948AOB5nuO40Oc2agQRRZFSKsuyx+MRRZHn+dAahwwhr7zyysDAgCzLsiyrX5XBYJg6depzzz0nCIIgCCM9QASApKSkoqIi9TlgUlISANjt9oKCAp7nZVl+6aWXwrMkJiauW7eutraWEMLzfF9fn9FonD17trpkMZvNoWvAtLS0zZs3Hzt2TC0wtAdiY2NXrFghiqIsyxMmTAitYu3atQMDA6raEEKqY9qBRrnzfqio6/DvPkf5v9qHM/pj6b/dfgzy/1FYjHvAGHoIzfghwYTF0AQmLIYmMGExNIEJi6EJTFgMTWDCYmgCExZDE/7uheUfdLM93lD8g25ZvtevToTz9y2syzUVNWf2MGEF6Wq7UlmxzTc4eL8dGZPHZkQx4HP1KIpksMQJOqOiKAG/FxQZESLozOozNFkW5cAgITg7d4kieRBnQhgDgCwFKFU4Xq/IAUXyAQAgDECBUkA8YAJAOU4HAIpCB909ot9rssbzOiMAUEqlgBdzOkI4tSgAINzto9KyFKCyj1KqUMQJZkIwAFCqyOIg0L8ejkBER7g7Tj9LkuQd6KRUMVpsvKADAEkSqSLzgh4AgNJAYJDjdJgQAFAUSZYCvGC8XSOlHB8skEqiD2GOSj4AGtI0goiOyn6ftz87b5mOB1kSCfedXj/UiDH3rLC7/UrD2Z0cL+gMxoH+3syHXzSZzVWH35Wo0WTWRdtSpzy0Sm+0tF3+U0vNXs4QR2WZEmHGgvXWyHhFoRcq3vN7uh955r22q+daavYRgrBol7EFEIlInqUj1OMZyF24xj/orj2x3efsNEfEuJ3dE6c9mZr1mN/nOfXZhujE7JmPb8QYXz3/uc8nZc/9UdC3y5X/bW+v1ZkTnP39RrM1dWZRQsoUZ39Hw9EtoqIDhBVZSpv5zPjMOcEs/b03L53ajjDiiG7QOzBj/tpoW1rdn0u9fc2zCl5HCAL+wRP7/nnK7NUpadMB4PK5z7quVOQs/ZfI2HEAcKlyj9fTn//4OvV2kvyec2X/mjTtueu1+6giIskJRKBIZ4yYYE2c1lm3m+ijESBREtNzf5Qyaea9/vJCGFsj1qDH2XB624SsZcmZ8xEmfR0tEsVUGrTF27If/ydR9NWUvfNtS1XatMWK5LHET8l6dB0CQAhxvAAAbkeHy94OCLddPTcuPc+WMi0Q8H71P/+clvdccuoMzHHN5/YE/C5FgSvVeyAw8NCTmwW9xd5x+eKx35uikyOjk+WA6Ohs6GlrsI3PlkWfJN1+34YCSAHXuAfmJ2c9ochiS13FpeP/aV7xDigS5oT8Rb8gnAEAuJDzLZIk1p/62Bo7acrDP8IYN9eUXDr50ewV71I5QJTBW8VSpHhAkQFAFH32GxcVHNF1rSoydiUAKKJXDngogltHHRTR2x+fMDHhybclST5f/m+JE6ZPmPYEQuTalTNYZ81d+gt1oOK4e/dCzrCMrTlWx7XzQFHKlIW8oOM4zpaSOW78A7IsASKC3qIzxiBiACoCAMcJiIqBwb7AYJ/P0wtAAaC96Uz8+BkTspZ2X6vEhNMZTHqDBWNO0Bl0BhPP6xBCCJFAwG9vu5CSXWg0R3EcF5cyLdKW2Xe9GgDpTFGJGY+31OynABhjQHf2D8Icr+N4QdCbMh5codObum9cIIRXFDng7RMH+wLePjWAqvR1NIve3sy8IkHQcRyfnvOEJPr7Oi5jjkDIqRh0q5au1ou8YMh85KWua9WBgF9NG3p+BmGMiU5v1BstmPC8oNfpTYJOjxBGVBG99oB3qBv3hbE1YlFxwBwZh/EdXiGMPY62xqr/6u9q9ft9cRMeAgCEibu36Urlp4hSmVgeXPgaAHTfrMma87I5KvnmlQqXo9saGU+pAiHn2VUwlXii6Eyxfy0fwByZIA7aFVlWqDRh6oKe6zXtLRcw4QHC3hC8XRTi9VECEgFhadDRWL0LY06hMHFGUXzyFNXC5ejk9RG87tYZYoRl0A3YOxANO2uFAAA6Wiojkh8cl5pz9cLnPW3149IeHK2v7mwaQlj0djdW70QIKUAm5PyDLSltlOxaM7aEpYDg87ooKHcMpZTy+ojIhJlAInzXvqJAAUCRJUvijKx5r6qhkBCu88Ylyd3We+PP/e211N/fc+OCNXLpcJVQBbCkgCLfXjoFfG5eMCOMqaIYzRGpOU+1flMSGTseoRFHdIRAlrwBGQNVBFPc9IWbON4AAKEnXfWGCCnglWWZEB4AMAIOK3qjlYiDHqpQoAgQQhghQIh4PU5Pbx3HkeYLe4js6WmtGl1YQ1tFZd48bvrCN9RQqK4/7iNjKxTGT5jp99p72xrUj16Pq9/egwDpjREJabmTH3rWEp3SUnMA1DOWAITwhPAYc5RCR8tpQ3SmjM0BRbAm5nVfq5JlGQDBHcMVRQC8oDNGpXY2n1BTHPbO3psXLfHZGKlrPClp0sMYo2+bT+I7vx5KKQUEAJIktbdU+9zdsSkzFEVCGAjhCccTwodGz5ikDAB0s/Gs+rGnrU4OeKKTpposcYOuHkn0AcCgy05lMdo24duWs7whRhcx3i8JkSkPO7sbJdGHEFYoVRSqUKqo7t7ZnCEdqHYIIfx9P4A6tkasiOikiTNWNpzZ3m6bhggZ6G1JyX4yMiLKL0qSFOA4IW3G8gvl7zntXYgIrq6GumP/gYAiwsWmLXT3Xs16dH20LRUAfD7vVwc2O3paI2JSKOFCJjSE4wRCcMasVfUnP6r58vd6c3zPjVpb6uxx6fkBn4tinlKFI1zS5CVXjr+D8O3hBwFgLHS0nBn09Pb3fut19U58cJU1KtHZ1y753A0nP0KEKLKUMGl+Qupff6TEYLSk5v1j8593ObqaAcFA9+W03BfMliiDwXwzMrn2T/9ujJrg7GiIGZ8v6CydLdXjJi9OzVoEABSgqqfpZnM14c0+++n6E79HVAHOlJFbhPDtxQHCHIVbHmJe8nZfOvUBRliRJdsDjydOzNH+GxuRMbfdAADOvrb2v9TKUiBxQnZ0wqRBr6uv60ZyajbGmALcuPp1RFSSwagf6LsOigwIAcKCySYF3NG21OD6yd7dKugtJkt0b+dfzJE2g8EMAC5Hl6zIkdFJAOAfdN9srvZ5HXHjJsenZCEARZb6uq7FJKRhTBRF6e1oMpiiLJG2oGOu/k6fu1OWZcQZo+MmqpMnUQw4e/5CJT8AUKqYosaZrHe8I++0d7S1nHf3XvE526Y//lZUbCIAiKK/vbl6wNkVFTcxKTUXIejtuBoZmyLcmpC5HV0KVRDmBwfaEVCgAJiLTsjo770RHT9RnYb2994UBIPJGgsAXrfT42gDRQSEqKKYopJN1tFecdOasSisHyQKhaaaL4wRSePv6/bSPYMJi6EJY2vyzvjBwITF0AQmLIYmMGExNIEJi6EJTFgMTWDCYmgCExZDE5iwGJrAhMXQBCYshiYwYTE0gQmLoQlMWAxNYMJiaAITFkMTmLAYmsCExdAEJiyGJjBhMTSBCYuhCUxYDE1gwmJoAhMWQxOYsBiawITF0AQmLIYmMGExNIEJi6EJTFgMTWDCYmgCExZDE/4XZVixg9asZ2QAAAAASUVORK5CYII=';
    var _SHO_W_LOGO='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAACTCAIAAABEc8H9AAABCGlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGA8wQAELAYMDLl5JUVB7k4KEZFRCuwPGBiBEAwSk4sLGHADoKpv1yBqL+viUYcLcKakFicD6Q9ArFIEtBxopAiQLZIOYWuA2EkQtg2IXV5SUAJkB4DYRSFBzkB2CpCtkY7ETkJiJxcUgdT3ANk2uTmlyQh3M/Ck5oUGA2kOIJZhKGYIYnBncAL5H6IkfxEDg8VXBgbmCQixpJkMDNtbGRgkbiHEVBYwMPC3MDBsO48QQ4RJQWJRIliIBYiZ0tIYGD4tZ2DgjWRgEL7AwMAVDQsIHG5TALvNnSEfCNMZchhSgSKeDHkMyQx6QJYRgwGDIYMZAKbWPz9HbOBQAAAl2UlEQVR4nO1deVxU1Re/bzZmRhAG0MDQBPyphaigpGwqYorILxMVNVfUStMUNMzMrUwrCrfMJZd+/kqNckkR1GQxyH0DFAwKBFT2RcVh1vfu74/zm/t5DoigPGDwff/gMzPcd995937fueeee+65FMYY8eDR1BC0tAA82iZ4YvHgBDyxeHACnlg8OAFPLB6cgCcWD07AE4sHJ+CJxYMT8MTiwQl4YvHgBDyxeHACnlg8OAFPLB6cgCcWD07AE4sHJ+CJxYMT8MTiwQl4YvHgBDyxeHACnlg8OAFPLB6cgCcWD07AE4sHJxC1tAAtCYZhEEIURen1eoqiBAIBwzBCoZCiqJYWzeTxQhMLY0xRFEVRYrGY/AI/tqxgbQAvNLEEAoFOpzt27FhlZWVNTY2Njc3EiROFQmFLy9UW8EITi6KoCxcuTJo0Sa/Xwy9SqXT8+PEtK1XbgEka7zRN0zSt1+tpmkaG8Qs+PxUMw8DlDMMwDLN161a9Xi8UCkFRLViw4ObNm9xK/2LAJIkFnMAYAxuISdTABCcYY4FAIBAILl68GBMTIxAIwNISCATFxcXJyckciv7CwPSIBbRACAkEgmPHjoWGhh49elSv1zMM00Cjm8z7kpOTa2pqgKYURTEM4+joGBISwu0DvCDAJgiapjHGly5dateuHUJIoVCUlZWBDnsqSLGSkhKlUnn48OF+/fqR1li7di2Hcr9IMBmNhTEGtxPGuKamBiFkY2Oj0+kQQmq1urS0tB51RdO0VqslXqvs7Oz33nvPzc1t4cKFPXr0SE5O3rFjh5OTU8eOHadPn95cD9TGQWFTSLyGMdbpdGKxOD8/f8mSJVlZWStXrhw6dOiGDRskEom9vX1wcHD79u3BWqp9OfBPLBbfuXNn27Ztu3btKisrg39ZWFi8+eab8+fPf/nll9PT0wMDA7HBudWsT9jmYBrEQghptVqJRLJp06awsDCEkEKhuHLlSnV1dV5eXnFxMcMwoaGhUqm0zmsZhhEIBPHx8dOnTy8sLEQIicViiqIwxnq9HmMskUiCgoK2bNliZ2en1+uJv5THM8Nk/FhgsCsUCpFIpNfr582bV1ZW9sYbb1RXV0MBGxubJ9nd8PLk5uYWFhaKRCIYVYVCITY42bVa7eHDh2fMmPHvf/+bd5A2CUyDWMAAmqYnTJhga2u7Z8+e0NDQefPmVVdXAz8Yhlm2bJmvr6+9vT3bEwGAz6CHiOvLyO8lFAqhADCYC4CRx/4KXg+ObteyMI2nIkaPWCwODAw8ePBgVlbWyZMngTFAo5ycnNWrV2u1WmzwR9QJmLM86V8cyY8QIt4Q8GuwP7RJmAaxECsSASzxAQMGeHp60jQtEAjAYEII/fXXX2q1WigUguXUwhI/DiA0PIVIJEIIgUu2peXiCibzYNAHoI1omra2tv7888/lcrler9dqtdbW1lFRUTt27Pj2229PnDghEola27QORnORSFRZWRkdHV1VVSUQCFob+5sSzeEsawrQNK3T6cB+goVCjPH8+fMFAsGMGTNu3Lixb98+Z2dnhJBcLg8LCysuLsYYw3oiFN61a1c97SASiWJjYzHLg9okMoMA4NHFGCclJXl6eiKE3Nzcfv31V/hdp9Pp9XoQss3AlIil1+vv3LmTm5t7//596IyioqKkpKS0tLTRo0cDP8hyTc+ePaOjo+FCMLx2795djxqTSCRArCbsYNCmcPeSkpKIiAiZTIYM0wiKooKCgv744w+yLt5U920NMBliYYwrKiq8vb3t7Oz+9a9/9erVq2/fvkeOHImLi7O0tIR+IiMgGDEikWjKlCm5ublw+Y4dO+rRWGKx+LfffsMYw7JjkwhM9FBMTEyvXr2Qwa6CGahEIkEISaXSjz/+WKfTtTFimYyDlKbpjz76KCoqiv3jwYMHb968uXr1arBXiOcdpmDgUOjcufPixYvfe++96urqgoKCOi0bjDHDME5OTtbW1rjeSWVjkZub+8UXX/zwww80TQuFQoh+xhjDDAP+9unTJyUlpV27dm3JljcNPxZC6PLly9u2bQO/A8aYoihYzElJSSFlaJqG/yKEIMSKoqg7d+4cOHAgJCRkzZo1lZWVKpVKo9EAvSiK0mq1Op0OLlm7dq2vr289bxpxfQkEAqVS+cMPP6hUqjpLMgwjkUimTJmydu3aPXv2AGMgCAzuC3NbCDDUaDRNy+ZWgRbRk8+AO3fuvPzyyxRFwXtPUZS5ufm1a9fGjRuHWI4uAEVRUqlUJBKJRCK5XH758uXVq1c/tSn8/f3VanU9QxJMIMBm2rx581MrnDt3blpamo2NTf3e/E6dOlVVVTVfUzYLTIZYGOMPP/wQIUQMKRsbm5ycnCFDhhAysYklkUhAB6xcufLatWtWVlbErCElSYgf2GdCoRDs/Xqg0Whomr53717Xrl0FAgFwl6oLCCGxWJyQkPDtt9/Wzz+FQlFaWto8bdhsMBli0TR98+ZNT0/PLl26WFlZCQQCW1vbgoKCV199FdXSWMhgv7u4uJSWlg4bNgx+YTOJ7Z8kn93d3etXHjBuLl++HHgjFouN6jTiVu/eve/cuePt7V0PsWQy2e3bt5unGZsNJkMssE4ePXp07969nJycGzduXL16taamZuXKlRDuJzAATCuhUCgSiU6ePPndd9/VrzCI9gJubdiwAT/uACMAp0B2draNjQ1qgOsc/rt06dKLFy+am5sTvQhcJJ6RgQMHFhUVtbFZockQq04A25KSknx8fKCnxWIx6bDQ0NB//vmnQ4cODSEW9LdAIHB2dr57965er6/tAoCv8+fPb0iFyKAjZTLZ2bNnP/30U/gFAK4smUwWERFRUVFRm8SmDpMkFsMC9EdNTc0333zz0ksvIYMR5uDgkJeX1/C9XGAwgZX90UcfYYzJJI5930uXLllZWTU8uB5GZE9Pz/z8fHd3d1jZBE3m6emZkJAA1ZLJaZuBaRMLG8Ys+JyRkfHWW29Bp+7Zs+fXX39teFwKlAQdY2Njk5mZiWst79A0PXbsWGQw4BpILBBg7dq1CQkJoKgUCsXq1asfPnyIMQa9yHveWy+ABDqdbseOHTNmzMjOzn7llVdQ4+OrQBvNmjULVlpIx2OMT58+LZFIGh6VwJ5SWFlZXb16de7cuQMHDrx06RIITF6JJlygbCVoO8TCrMGLYZiPP/4YGRwKjSWWmZlZu3btzpw5gzEGY0uv16tUKn9/f8Qy8xsLPz+/0tJSpVKJDaxqY1qKjbbl7TVsyKEoytvbGwz5Zwhgp2laqVRGRkZCVQghoVB46NChxMTE5/GPv/rqq7a2tjKZDGOMHne8tUG0NLObEmDLg/ecYZgxY8aAp7SxbQI+C4FAcOTIEYyxRqOprKx0d3dnr3M3FnZ2drm5uWT4g6XutjcCErQ1YrF76/Lly+A9akjHg+VEAFe5urpWVFRgjNetW4dYM8cGGu/sqj777DNs8IS1YT4RtKmhkO3yxhj3799/5syZDb+W7NyHlWwbGxt/f3+xWIwx7tev34ABA0DTNCryE6pydHR899132T828slMEC1Kaw4B4aZ5eXn29vYNaQewxsCPJZPJZs+enZGRAVURV9mePXt69uyJGjzTBPVGUdTWrVvx49PANo82SyzwFGCMweXdEBLA3zfffPPcuXOkHoZh7t+/T76Wl5dHRkZ27ty54XX269fv4cOHDMPA7LINzwTZaDFiabVaMGDJS0yyXjVJDDgxtsrLy3v06EHiNomdBIDfgQc+Pj6xsbHsjk9LS5s4cWLPnj23bNkC/kxAXl5eWFiYlZUVYgWFQs1sYsHvhw8fxgZPVds22NloMWKx2aPVamNjYwsKCjDG8GYD7ZrqXj/++CN0v0QiIQwgC3YIIXd393379qnVanLJrVu35s+fb2FhQVgC2x/YCy83btyYOnWqmZkZMjjZa88ZAwMDyR6QFwotQyywgkE3/P3338HBwQghR0fHTZs2QdQK6K2mup1KpRo0aBAxeojpgxDq1q3b5s2bHzx4gA1Kpbi4ePny5bDsiBASi8XAGNBAAQEBKSkp7MoTEhIgLAfVWuoRiUSJiYmwFPiicavFNBbDMBqNZuvWrZ06dWJ3Sa9evfbu3Qvu6SZEXFwcGfiAUg4ODuvWrSspKSFlKioqNm/eDHvIkMG5QBwQbNN+2rRp6enp2MBFjUZz4MCBvn37GtlYkyZNIgq4aR+n9aNZicX24mRnZ4OiQnUtvAwaNCgmJoZcBd3zbIu1xBtJbqdQKMLDw2HkBdTU1OzcudPV1bW2AV476Bk+WFlZRURE5OfnYwO97t+/v379eicnJyhgaWl5/fp1bFhmbqzGMvWV6RYglkaj2bFjh52dHSgq9pILO6RYIpGMHj36/PnzcC2898/QSUBKjPH58+dtbW2nT58OkQsArVZ75MgR2ESKGrztnbCtS5cuUVFR5eXlpMLi4uJly5YpFIo5c+ZgFq0b1VBwFexJNFFuNSuxwK768ssviQlCzBcCsK/BskEIyeXyadOm3bx58/lteYZhsrKy2L8kJSWNHDkSKEJmdg30XrIjCl1dXffu3cu2/TMzM+/du/ecAmOMyX5Xk0Oz7iuEHB7vv//+9u3bSVIhkIOUgd6C/FVCoRDMXktLy++//97b2zs9PZ3tIGgIsCEVR//+/W1sbCB50NWrVzds2HDw4EGNRgMMBhngb0OSwICcUB62hQ0ePDgiIgKYSlGUWq0+e/Zsw1PuGkGv17/22mt2dnbPs0DZkmhOFsOIMHfuXHL3etqL+IeEQmGHDh1u3bpFgvieDcTtGRUVBWHyyGDesXdVPEPN5CqhUDhx4sTq6mqMcVFR0ZMyDDYQQUFBputQbda1QsqQIIr8gp+sLzHG0OU0TS9atKi0tPTEiRPgLHiG7pdKpUTPZWRkKJVKIBPxWz5VnnpArqJp+vjx45BkUCAQPA+xhELhiRMnfv/9dxPdyNoCQjcqQEqn073yyiuTJ08mSdWeP1kZe+xrcpiZmQGDn0dO8katX78e9kybHFqAWA0PkIK+X7JkycWLF8+cOUMUFUecaBJQhpwRz6NpYDShKCohIeG3335rMuGaEc1KLGzIqoAMuRVIMr46wTCMi4vLiBEjPv30U2wwrlszq5Ahf8Tz1wPEwhhHRUUplUrEmoWYBFrAxgJmgNUM88R6LlmxYkVsbCwcnES8Qc0j7bMBN91xhxhjkUh0+fLl6OhohBD48Jqk5mZAsxKL/cKBn5PM2OuEr6+vp6fn+vXrn2FPhKkDYww5jxiGiYqKqqqqamDYaitB8xELGxZnwsLCli9fbmtrCxroSeUpilq+fPnevXvz8/NftNzr4An7/7xdIMjMzNy5cydlWlmWOXVmGIG9svHPP//MmTPH3NwcxGDvFwXlFBAQcOvWLVtbW6PVumeDVCq9ePEi3BqihDlSgVZWVpD+tKSkBAK2nhnEOwMbu+/evWtCIRItYGMBnJ2dt23b9scff4SEhJiZmYFDnGgmmUy2bNmyTZs2lZeXv7Cnf2PDfEUkEt29e7f+HKqtDS3mfINQPnd39+jo6NjY2DfeeEOv12s0Gngpx40bJxaLIUDvmVdF2gbICLh9+/a8vLyWFqehaDFiwain0+l0Op2/v//x48f3798PIU3m5uYLFy5cv369UqkkiTpeWIDeEovFRUVFW7ZsaWlxGooWm2hQrPTGCCGxWDxp0qSgoKCdO3cqlcp79+4dOXIE/BGmZLFyA7BaKIras2fP1KlT+/Tpo9PpIBajpUV7IlqYWEZfLSwsFi1ahBB65513IPErbt1eq+YBxhhs0Kqqqm3btm3durV+N01rQOuiPMYYlsZmzZpFJow8gEbgTPb29m7Nioqg1YkIw9/rr78+ZcqUlpaltYAop6FDh06cOBEbMtq3ZqXVuohFMnMKBILw8HCFQoEMSRxbWrQWAwT6wW6OpUuXkkMVW/lqROvtsO7du8+ePRsZFjdaWpwWBk3Tb775pp+fHzKR1A+trsPYfvZ58+bZ2dnBnKhlpWpBYIz1er2lpSXkADeVpmh1xEKGN5JhmFdeeWXevHm46eIFTBQY48mTJ4OTz1SaojUSCwDD33vvvefk5GRC4SJNBfbKqb29PXhhTAitl1gIIYZhOnTosGDBAlPR/00IbAj5xxi/8847zs7O9QeDtDa0amIhhGianjZtWp17lNs2IOZdr9c7OTnBvibTMglaNbEgzFehUISFhbW0LM0NspAVHh5uZ2dnWuoKtXJikZ1eb7/99sCBA5EhXUyjKiEbnWsbalRTA7H2UDynghEKhQzD9O3bd9q0aYjlzXrmCpsZrVpQ0ltSqXTJkiUkwXpjO5v9GRk2LnMR3YYMgfm1n6KxAF5GRES0b98emc5kkMBkwqgDAwP9/PwSEhKe7XKlUklWtc3NzTt27CgWi5t8sokxJift0DRdU1ODntXzRNO0n59fcHAwLD83rZzNgFa93sQGxjg1NfX8+fPPEJ4F6iQoKMjBwQEhVFRUBJFeHIiJMMYODg5isVipVP788886nQ7UT2PJgTH28fGB0xhNMSLNlIj1/MNB80ysmvAu9VcFBj4pwx7u2WUoioJpUHMS1GSGwibpquaxVJrwLvVXRQw7siBdWlpaUlKiVqsRQjKZzNraGhImIoQggU9TCfZUmAyxeNQGaCORSKTT6RISEn766adLly7l5OSAJqMoqmvXrv369Rs/fnxQUJBcLm9O2UxmKORhBAj9E4lEubm5YWFhMTEx8Hvnzp3Nzc0FAoFSqSwoKACS+fj4rFu3ztfXt1nla3JAnm12Yqf68zuSg1JJYfKXfTmpgWHBqB6jH40yNdYuz87zCXdp5fmoSDpWaLHk5GQ4llEul8+ePfvEiRN3795VqVRqtbqsrCwpKSkiIgLO5rCwsPjxxx9xc+Wa54RY5AiGK1euTJ069cKFC5Aj+UnPAy1VUVExc+ZMmElBIr/ExMQpU6akpqbC5TqdbuPGjQsXLoScyrVze5IjteLj46dNm5aRkQHE0ul0X331VVhYGJwQQcpDhs/U1NTJkycnJCRAb7X+s5mheTHGly9fhjMy3N3dz549+6TyWVlZkLNOKpXu3bsXN8u5mxxqLIzx+vXrEULh4eH4yUqLYRjI3vnTTz8hhN5++22S5H3ZsmUIocjISIyxTqerrq52cXERCoV5eXm4rjeP/LJ48WJyoV6vLy8v79y5s1gshiTHBHCXqKgohNDHH3+MDVlSuWiTpgJIqNfry8rK3NzcEEJ+fn53797FhsM+jHLKw+Oo1WrY/21tbX3t2rVmkJMrzxsM7XAa5YULFzQaDX7CzJmiKAi3TUtLQwi5urqSyQskdLS1tUUGX45cLjczM3vSXIl4vWEjhrW1NTKcvkRRlIWFhZEzCeqBoyXgb+t3cBOnfGRk5PXr13v27Ll79+6XX34ZHGbIkByVlIex3szMbOPGjYGBgZWVlStWrABfMafgZFZI1l66detmbW1969atyspKe3t74DJiJX8iDhitVpuWliYQCPr06QOV0DQdGhrap0+fQYMGQUmhUIgNahzKQIXgm8asFZV33nmnf//+Q4YMgZ0tcC28ykZyoscT2hKnORGPOIfw47Mc0I614/HZIsEt2G9U7T2S7MtJ4yAWxYkY8BU+5Obm7tq1i6KoL774wtHRkWEYdp5EvV5PURQ8OPyOMZbJZOvXrz937typU6dOnTo1atQo8shcvE6caCwiq5WVlYeHx4MHD65fv45q5SRmf62urk5NTTU3N3d3dydNaW9vP2rUKHNzc3jDKMNmc3YrE56xV9leeumloKAgqVTK7sj6t+oT3pA6CemRgUZs4UnnGXHF6OWpPVhDMTJRMLqWGAzwLOS+bMDRr1VVVUOHDh0+fDgcoVhUVHTq1Km4uLjbt2/DcrVarb548eLRo0evXLkCDdijR49Jkybp9Xo4nIEjSv1fSI7q/X/tAkGvXr0wxjDMEWg0GpVKhQwbJSiKysjIqKio6N27t6WlJTKwhGGYyspK9OQRCloH1k8I+YBbFRUVRJ3gRrpUgC6gd6uqqkpLSyFhCWEbxhgiL+DoALY8CCGdTvfo0SM2L4lg1dXVlZWVNE1DInuj54L6gRZlZWWQEKX20pNerz9//jxCaMyYMXK5XCgUJiYment7BwQEjBo1ql+/ftu3b3/w4MGkSZMGDhz41ltveXh4vP3222VlZQihsWPHisXi+Ph4IiFH4Hx1083NjaKo9PR0UBjQ0ytWrBg9ejRJXYwQunbtGk3THh4eUqmUsG3fvn2+vr6nT59+kssY+vu3334bPHjwN998Q0af//73v0OGDImPjzfqXaNOoh4PdCGAkSU5OXnixIne3t7e3t5jx46NiYlhs0QoFCYkJAwaNGj//v3sCmmaDg8PDwoKKisrI/VTFHX8+PGxY8cOGTLEx8cnMDBw8eLFN27cqPMYupiYmLfeesvHx8fX13fSpElJSUlsBlAUpVKprl+/bmZm5uXlhRCqrq5+//33b9++vWbNmkOHDtnb22dmZm7btu3o0aPDhg07evTolClTsrKy4BV1d3c3NzcvLi6Gr4195RqB5zT+n4qcnBxzc/OuXbuS8/4KCgpALUVHRxPlDzu9tm/fzr72k08+QQh9/fXX8FWlUrm5uUml0vz8fBgvlErl8uXLoXtWrFiBDRZYeHg4+8IHDx44OjrK5fKrV6/mGXD79u2cnJy8vDw473nlypWYNQ8/cOAATB0sLS1h9oAQWrVqFfgv2HPeTz75hC2zUqns1auXQCBITU3Fhonqxo0bgRzW1tbkXDG5XA6HmbMRGRlJSkIrtWvXjvgIQLyKigpLS0uFQgH6Mjk5maIoFxcXmCFVVFSoVCovLy+gPsb44cOHcLwZNEX37t3NzMzS0tLw0/yLzwPOl3Q6dOjg4OBQUFBQUFDg4uKCEDp9+jRkQj916tS4cePgFTx//rxEIiFn2gCAMbXTd2OMKYrKzs6eN29efHy8XC7//PPPFy1ahA1DldGFGGORSKRSqQYPHoxZhj+UrJ3v+ubNmx988EFNTU1ERMTMmTNFItGRI0dWr169Zs2a119/PTAwUKvVwmQT1aUFJRIJCUikKKqysjIyMlImk3311VeBgYEURf3999/Hjh07fvy4VqtlX5uQkLB06VK5XL5q1arg4GC9Xr979+6oqKjw8PDevXv36dMHs+YB2GCxwXkF1tbWoHqtra11Op1SqZRIJEBN9qmL5LRO/PgUocnBObHMzc19fX137tx54cIFFxcXmqbj4uKgReLj4ysqKjp06FBaWpqbm2tvb+/o6PjUCimKkslksbGx8+fPz8vLg+NP/f39yXy7zkvgr42NDURmkn8JhUKVSqVSqTBrUDh06FB5efm7774bGRmJEMIYR0REqFSqVatWHThwICAgoFEhN5WVlQ8fPuzcufP7778Pfe/o6Dhs2LB169YZ5afYv38/wzCLFy+OiIgAIy8yMvL+/fs7d+48dOgQbP8ickK8F8bY2dlZLpffunUrNzfX2dn522+/7dChw2uvvZaWlhYXF+fm5paSkhIfH//BBx907NiRYRiwQGQyWcMf4RnArY0Fb1j37t0RQllZWQihwsLC+Ph4Ozs7b2/ve/funT17FiF06dIltVrt6elJTiJ5EsBKW7t2bXBwcF5eXt++fU+ePOnv72/06teGXq9v3759YmJiBgtpaWmZmZlLly5l148Qun37NkIoMDAQGaZvDMOEhITI5fKsrCyIHWh4C8Cgdvv2bTj/F35nGEYmk8GQCr9oNJq0tDQzMzOIRSaWX0hICBGJMsTTOjs7K5XKa9euURTl7Ow8bdq08vLygIAAf3//8PDwEydOTJ8+3cLCYuXKlcOGDQsODt62bVtpaSlCqKysrLKyUiaTQWAq4szM4pZY0BDe3t4ikQjWHE6fPv3gwYNRo0ZNmTKFpumjR48ihG7cuIExBtPkKeIKBEqlcvPmzWKxWCaTFRYWPnr0CGNMPGdPAsZYp9NJJBKpVCo3oH379hKJhK3nsGFahxCCA0uIQwiGFeJlaGAL0DQNxyPqdLqFCxeC8oYUyDAxJO4SSGhIUdRff/115cqVixcvXrhw4erVq3fv3gWRyOAlk8kGDBgAK1fQJt98881XX33VsWPHhw8frl279rvvvhsxYsThw4fHjBlTUlIycuTIpKSkXr16IYMd4u7ubmNjgzhzYqHmiXl3dnZWKBTZ2dkVFRW///47QsjX13f06NHm5ua///57RUVFeno6RVHu7u4NrLB79+4nT56cM2dOaWnpl19+iTEGX8CTyhMfRAPfTsYQQIcMmoPt3GpsT+j1+gULFvzyyy9eXl7p6envvvuur68vpFclye7hjiKRSK1WBwUFeXh4DBw40NPTs3///qGhoQghcrgclBw2bJhQKDx06FBeXh4c2rNkyZJz585dvnx52bJl7du31+l0w4YNO3ToUGpq6n/+8x9XV1dYOvv555/hcmKAmiqxMMYKhcLNza2qqiolJeXs2bOWlpbDhw+3s7MbNGhQUVHRr7/+mp6ebmlpSXzu9YBhGIlEEh0d7ePjM2fOHIVCER0dfenSJTIZ4UJ++NDYDiDlQZuOGzcuISHh8OHDfn5+GRkZYWFhXl5esbGxRsePCYVCLy8vT09PLy8vLy8vHx8fHx8fDw+Pnj17khkcQmj48OEeHh4lJSWrVq3ChozwlGGDK7xpcMg5/KLRaAQCwe7du5OTkzt16jRhwoSma6G6wTmxwIHp7u5O0/SWLVvKysqGDh3asWNHiqICAgIwxrt37y4pKenRo4eVlVVDmCEQCCC9Uffu3efOnavT6b7++muydNO0krO/shVGQ4BZZ7TAQCwWi8eMGXP69OmYmJjhw4f//fffs2fP/ueff4gXV6/XS6XS/fv3//nnn3/88UdycvKZM2fOnDlz7ty5NWvWEEc8wzDm5uYrV66UyWT79u3bsGEDoRRiLTAQPS0QCMzMzOLi4pYtW4YxXrx4cdeuXZuwoeoE58SCVQtYWk5MTNRoNCNHjoSp2ahRoywtLa9cuaJSqQYOHCiXy+snFjEySLF58+Y5ODgcO3YsJSUF6iTdiVjKBtq69ijGHvLYgMkaGDcYY3iE7OxsrVarUCjYXYgM/CPBNlADERJuChaVQCCA5YGgoKC4uLipU6cWFxcTLy5bEoHhuFf2B/gM9SCERo4c+dFHH9E0HRER8dlnn+l0OrJgQCpBhp2Yv/zyy4wZMx4+fDhhwoT58+c3/PV4ZjSHjYUxHjBgAMxvra2tAwICoKc7d+7s4+MDTf/aa6+hupQEepwf6PEdoZ06dVqwYIFer//yyy/B8mW7Z0jzgVfTyA4jPCDbDMlfiLTcsmVLQUEBOH5KS0u/+OILhmEgXgNqBldnSkqKWq2G9RmwrMEZQZYBGIb5+eefT5w4UV1dTfxbQqEQpsAajQbkkclkTk5OarUatrix3wT2hkp2K33yySfh4eEMw6xatWrUqFHw3sJVcIlarU5LSwsNDZ08eXJZWVlwcPCOHTvIsnQTdW/d4NyPBa3w0ksvOTg4/PXXX35+fp06dQKLVSwWjxgxIjY2Vi6X9+/fv/a17IP/gAek1ZDBlzFz5sxdu3YlJiYeO3Zs/Pjx7JuyrRwYERrSmhjj8ePH79+//9SpU2+88UZAQIBEIomPj09NTXV1dZ07dy7Ql2GYIUOGdOvWLSEhITg42N3dnQw9hYWFEEwBMhQXF8+aNaumpsbNza1fv36w8TA/P//gwYMWFhY+Pj7IsNMhJCQkJiZm0aJF169fh1kbefARI0bAAo5R+3z99dedOnVas2bN6dOn4+PjBwwY0Lt3bxsbG7FYXF5enpmZef78eTie+IMPPvjss8/at28PLxLnGyswlwBVAbFms2bNQgjt3r0b/gWmaE5OTrt27RwcHB48eMDUCgteuXIlQmjjxo1QXqlUurq6ikQiEugHA9D333+PEAoNDSWLHh9++CH7wvv373fp0sXMzOzOnTvs+mEOv2nTJoQQ2B8kUrmwsNDopODBgweDWwTiEElkcLdu3Wq3qlgsTktLg9o0Gs2GDRt69uxp5KSws7OD1iCtpNVqP/zwQ4gMM0JISEjt9iGLS1evXh0/fjw4RIwglUqHDBkSFxfHvqQZomQ530yBDWNTRkbGmTNnZsyYIZfLKcN5ExjjI0eOtGvXbvjw4VStjZ03b95MSkoaM2aMg4MDlI+LiystLZ08eTKcpkn4sXfvXg8PD4ioRAhlZGQkJSUFBwdDuDdCKDY2tqqqauLEiewFIqizqKgIJmsuLi7YMCCCGAkJCZmZmQzDODk5jRgxQiKREHONPFdhYeHJkyerq6spVpCMra3thAkTQEhQnDU1NefOncvPz3/06BFCyNraevDgwV26dDFqf4qi/vzzz9TUVLKQAAW8vb1ff/11o7YlwsDXGzdunDt3LiMjIzc3F2PcpUuXV199FTwX7KooViQcd2iBXTqYZeGyf6znUY2sK6PannohaX2jwkACjjawN6Tzapep5yojGtX+L3mQepqr2dCsxPq/kjQYQJhlaJMCtb/WlpBdhh2+V5s0tbvBqAy5y5M6jH33esqwVcJT78X+ULvOenqk/lcIYwxTY/bcpaW25zc3qdlNU7szajfcUyfGbEPe6EZPjfLDj28jrkfmOvltVBWRgQyIdUrLnn/UKU+jqGYkJzsGBrWo0mruobD2K9vYy9ETvBJ11makS+rssya0NthGTD0iPelftYsB6q/QqDwp0wyGVD3gd0Lz4ASml3iJh0mAJxYPTsATiwcn4InFgxPwxOLBCXhi8eAEPLF4cAKeWDw4AU8sHpyAJxYPTsATiwcn4InFgxPwxOLBCXhi8eAEPLF4cAKeWDw4AU8sHpyAJxYPTsATiwcn4InFgxPwxOLBCf4HytduJb1QrzkAAAAASUVORK5CYII=';
    var _wLogo=_SHO_W_LOGO;
    // Logos bevorzugt aus Assets laden (fallback bleibt inline).
    (function() {
        try {
            var app = (window.pc && pc.Application) ? pc.Application.getApplication() : null;
            if (app && app.assets) {
                var hA = app.assets.find('herrmann_preview.png') || app.assets.find('herrmann_preview') || app.assets.find('herrmann_logo') || app.assets.find('logo_h');
                var wA = app.assets.find('wikihouse_preview.png') || app.assets.find('wikihouse_preview') || app.assets.find('wikihouse_logo') || app.assets.find('logo_w');
                if (hA) _SHO_H_LOGO = (typeof hA.getFileUrl === 'function') ? hA.getFileUrl() : (hA.file && hA.file.url ? hA.file.url : '');
                if (wA) _SHO_W_LOGO = (typeof wA.getFileUrl === 'function') ? wA.getFileUrl() : (wA.file && wA.file.url ? wA.file.url : '');
            }
        } catch(e) {}
    })();
    function _logoWhiteToTransparent(img) {
        if (!img || !img.src) return;
        var im = new Image();
        im.onload = function() {
            try {
                var c = document.createElement('canvas');
                c.width = im.naturalWidth || im.width;
                c.height = im.naturalHeight || im.height;
                var ctx = c.getContext('2d');
                ctx.drawImage(im, 0, 0);
                var d = ctx.getImageData(0, 0, c.width, c.height);
                for (var i = 0; i < d.data.length; i += 4) {
                    var r = d.data[i], g = d.data[i+1], b = d.data[i+2];
                    // Nur den weißen Logo-Hintergrund entfernen, die Logo-Farben bleiben unverändert.
                    if (r > 238 && g > 238 && b > 238) {
                        var a = Math.max(r, g, b);
                        d.data[i+3] = Math.max(0, 255 - (a - 238) * 15);
                    }
                }
                ctx.putImageData(d, 0, 0);
                img.src = c.toDataURL('image/png');
            } catch(e) {}
        };
        im.src = img.src;
    }
    // Logos nach DOM-Aufbau setzen (wird in tb.innerHTML referenziert)
    setTimeout(function(){
        var _hImg=document.getElementById('sho-h-logo');
        var _hTxt=document.getElementById('sho-h-text');
        if(_hImg){_hImg.src=_SHO_H_LOGO;_hImg.style.display='block';_logoWhiteToTransparent(_hImg);if(_hTxt)_hTxt.style.display='none';}
        var _wImg=document.getElementById('sho-wh-logo');
        var _wTxt=document.getElementById('sho-wh-text');
        if(_wImg){_wImg.src=_SHO_W_LOGO;_wImg.style.display='block';_logoWhiteToTransparent(_wImg);if(_wTxt)_wTxt.style.display='none';}
        try { SHO_installCanvasBrandBadge(); } catch (eCb) {}
    },0);
    // v7.19-UI: LEFT (Herrmann logo + SnapHouse brand) | RIGHT (Buttons + WikiHouse)
    tb.innerHTML=
        // ── LEFT: Herrmann Logo + SnapHouse Brand + Badge ─────────────────────
        '<div id="sho-tl">'+
            '<img id="sho-h-logo" class="sho-partner-logo" alt="HERRMANN" style="display:none;"/>'+
            '<span id="sho-h-text" class="sho-logo-text">HERRMANN</span>'+
            '<div class="sho-brand-sep"></div>'+
            '<div class="sho-logo">Snap<em>House</em>&ensp;<span class="sho-logo-tag" data-i18n="ui.configurator_tag">'+t('ui.configurator_tag')+'</span></div>'+
            '<div class="sho-badge"><div class="sho-dot"></div><span id="sho-sbadge">Skylark 250</span></div>'+
        '</div>'+
        // ── (Center leer – nur Spacer) ────────────────────────────────────────
        '<div id="sho-tc"><button type="button" id="sho-order-btn" data-i18n="order.btn">'+t('order.btn')+'</button></div>'+
        // ── RIGHT: Buttons + Sprache + Preis + WikiHouse Logo ─────────────────
        '<div id="sho-tr">'+
            // Projekt-Buttons (Speichern/Laden)
            '<div id="sho-proj-btns">'+
                '<button class="sho-proj-btn save" id="sho-save-btn" data-i18n="btn.save">💾 '+t('btn.save')+'</button>'+
                '<button class="sho-proj-btn" id="sho-load-btn" data-i18n="btn.load">📂 '+t('btn.load')+'</button>'+
            '</div>'+
            // Sprache & Währung
            '<div id="sho-lang-curr" title="'+t('ui.lang_curr_tip')+'">'+
                '<span id="sho-flag-img">DE</span>'+
                '<div style="display:flex;flex-direction:column;line-height:1.3;gap:1px;">'+
                    '<span style="font-size:0.55rem;font-weight:500;color:#6E6E73;text-transform:uppercase;letter-spacing:0.08em;" data-i18n="ui.lang_lbl">'+t('ui.lang_lbl')+'</span>'+
                    '<span class="curr-code" id="sho-curr-code">EUR €</span>'+
                '</div>'+
            '</div>'+
            // Preis
            '<div class="sho-pchip"><div class="sho-plbl" data-i18n="price.label">'+t('price.label')+'</div><div class="sho-pval" id="sho-price">&#8212; <span>&#8364;</span></div></div>'+
            // WikiHouse Logo
            '<div class="sho-brand-sep"></div>'+
            '<img id="sho-wh-logo" class="sho-partner-logo" alt="WikiHouse" title="Built on WikiHouse Skylark"'+(_wLogo?' src="'+_wLogo+'"':'')+' style="'+(_wLogo?'':'display:none;')+'"/>'+
            '<span id="sho-wh-text" class="sho-logo-text" style="'+(_wLogo?'display:none;':'')+'">WikiHouse</span>'+
        '</div>';
    document.body.appendChild(tb);

    // Dock
    var dk=document.createElement('div');dk.id='sho-dock';
    document.body.appendChild(dk);

    // SVG-Icons via DOM (PlayCanvas filtert keine DOM-Methoden)
    var dockItems=[
        {id:'geo',lbl:'Edit',tip:'Grundriss-Editor',paths:[
            {t:'path',a:{d:'M4 20l4-4 11-11a2.5 2.5 0 0 0-3.5-3.5L5 12.5 4 16v4z',stroke:'currentColor','stroke-width':'1.65','stroke-linejoin':'round',fill:'none'}},
            {t:'path',a:{d:'M12.5 6.5l5 5',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round'}}
        ]},
        {sep:true},
        {id:'op',lbl:'Öffnungen',tip:'Fenster & Türen setzen',paths:[
            {t:'rect',a:{x:'3',y:'3',width:'18',height:'18',rx:'2',stroke:'currentColor','stroke-width':'1.7',fill:'none'}},
            {t:'line',a:{x1:'12',y1:'3',x2:'12',y2:'21',stroke:'currentColor','stroke-width':'1.5'}},
            {t:'line',a:{x1:'3',y1:'12',x2:'21',y2:'12',stroke:'currentColor','stroke-width':'1.5'}},
            {t:'rect',a:{x:'3',y:'3',width:'9',height:'9',fill:'currentColor',opacity:'0.12'}},
            {t:'rect',a:{x:'12',y:'3',width:'9',height:'9',fill:'currentColor',opacity:'0.12'}},
            {t:'rect',a:{x:'3',y:'12',width:'9',height:'9',fill:'currentColor',opacity:'0.12'}},
            {t:'rect',a:{x:'12',y:'12',width:'9',height:'9',fill:'currentColor',opacity:'0.12'}},
        ]},
        {sep:true},
        {id:'map',lbl:'Lageplan',tip:'Satellitenansicht & Grundstück',paths:[
            {t:'circle',a:{cx:'12',cy:'9',r:'3.5',stroke:'currentColor','stroke-width':'1.7',fill:'none'}},
            {t:'path',a:{d:'M12 2a7 7 0 0 1 7 7c0 4.8-7 13-7 13S5 13.8 5 9a7 7 0 0 1 7-7z',stroke:'currentColor','stroke-width':'1.7',fill:'none'}},
            {t:'circle',a:{cx:'12',cy:'9',r:'1.5',fill:'currentColor'}}
        ]},
        {sep:true},
        {id:'nfo',lbl:'Info',tip:'Flächen & Stückliste',paths:[
            // Combined info+BOM icon: document with area grid
            {t:'rect',a:{x:'4',y:'2',width:'16',height:'20',rx:'2.5',stroke:'currentColor','stroke-width':'1.7',fill:'none'}},
            {t:'line',a:{x1:'8',y1:'8',x2:'16',y2:'8',stroke:'currentColor','stroke-width':'1.5','stroke-linecap':'round'}},
            {t:'line',a:{x1:'8',y1:'12',x2:'16',y2:'12',stroke:'currentColor','stroke-width':'1.5','stroke-linecap':'round'}},
            {t:'path',a:{d:'M8 16 h4',stroke:'currentColor','stroke-width':'1.4','stroke-linecap':'round',fill:'none'}},
            {t:'path',a:{d:'M14 14.8 C14 14.3 15 13.8 15 15.1 C15 16.4 13.5 16.3 13.5 17.5 C13.5 18.7 15 18.3 15 17.8',stroke:'currentColor','stroke-width':'1.3','stroke-linecap':'round',fill:'none'}},
            {t:'line',a:{x1:'13.4',y1:'13.5',x2:'15.6',y2:'13.5',stroke:'currentColor','stroke-width':'1.1','stroke-linecap':'round'}},
            {t:'line',a:{x1:'13.4',y1:'18.8',x2:'15.6',y2:'18.8',stroke:'currentColor','stroke-width':'1.1','stroke-linecap':'round'}},
        ]},
        {sep:true},
        // Musterhäuser / Laden / Speichern
        {id:'tpl',lbl:'Vorlagen',tip:'Musterhäuser · Laden · Speichern',paths:[
            {t:'path',a:{d:'M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z',stroke:'currentColor','stroke-width':'1.7','stroke-linejoin':'round',fill:'none'}},
            {t:'path',a:{d:'M9 21V12h6v9',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}},
            {t:'circle',a:{cx:'12',cy:'8',r:'1.5',fill:'currentColor',opacity:'0.5'}},
        ]},
        {sep:true},
        // Hilfe/Assistent (WikiHouse-Regeln erklären)
        {id:'hlp',lbl:'Hilfe',tip:'WikiHouse-Regeln & Assistent',paths:[
            {t:'circle',a:{cx:'12',cy:'12',r:'9',stroke:'currentColor','stroke-width':'1.7',fill:'none'}},
            {t:'path',a:{d:'M9.5 9.5a3 3 0 0 1 5.5 1c0 2-3 3-3 3',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}},
            {t:'circle',a:{cx:'12',cy:'17',r:'0.8',fill:'currentColor'}},
        ]},
        // Statik ENTFERNT — {id:'sta'} wurde temporär deaktiviert
    ];

    var _dockI18n={geo:'dock.config',op:'dock.openings',map:'dock.siteplan',nfo:'dock.nfo',tpl:'dock.templates',hlp:'dock.help'};
    var NS='http://www.w3.org/2000/svg';
    dockItems.forEach(function(it){
        if(it.sep){
            var sep=document.createElement('div');sep.className='sho-dsep';dk.appendChild(sep);return;
        }
        var btn=document.createElement('button');
        btn.className='sho-db';btn.setAttribute('data-s',it.id);btn.id='sho-dk-'+it.id;
        var _dk=_dockI18n[it.id]||'';
        var _tipTr=(_dk&&t(_dk+'_tip'))||it.tip;
        btn.title=_tipTr;
        if(_dk) btn.setAttribute('data-i18n-tip',_dk+'_tip');
        // SVG via createElementNS
        var svg=document.createElementNS(NS,'svg');
        svg.setAttribute('width','24');svg.setAttribute('height','24');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
        svg.style.cssText='display:block;flex-shrink:0;';
        it.paths.forEach(function(p){
            var el=document.createElementNS(NS,p.t);
            Object.keys(p.a).forEach(function(k){el.setAttribute(k,p.a[k]);});
            svg.appendChild(el);
        });
        var lbl=document.createElement('span');lbl.className='sho-dlbl';
        var _lblTr=(_dk&&t(_dk))||it.lbl;
        lbl.textContent=_lblTr;
        if(_dk) lbl.setAttribute('data-i18n',_dk);
        var tip=document.createElement('div');tip.className='sho-dtip';tip.textContent=_tipTr;
        if(_dk) tip.setAttribute('data-i18n',_dk+'_tip');
        btn.appendChild(svg);btn.appendChild(lbl);btn.appendChild(tip);
        dk.appendChild(btn);
    });
    // Hilfe bleibt als 6. Icon im Dock unter "Vorlagen".

    // Panel
    var pn=document.createElement('div');pn.id='sho-panel';
    pn.innerHTML='<div class="sho-pi"><div class="sho-pdrag"><span></span></div><button class="sho-pc" id="sho-pclose">✕</button><div id="sho-pbody"></div></div>';
    document.body.appendChild(pn);
    // Drag-Handle — nur das sho-pdrag Element als Griff
    SHO._panelPos={left:'90px',top:'72px'};
    (function(){
        var el=pn, dragging=false, dx=0, dy=0;
        var handle;
        // Handle wird nach DOM-Ready gesetzt
        setTimeout(function(){
            handle=pn.querySelector('.sho-pdrag');
            if(!handle)return;
            function _endShoPanelDrag(){
                if(!dragging)return; dragging=false;
                if(handle)handle.style.cursor='grab';
                el.style.transition='';
            }
            handle.addEventListener('pointerdown',function(e){
                if(e.pointerType==='mouse'&&e.button!==0)return;
                var r=el.getBoundingClientRect();
                dx=e.clientX-r.left; dy=e.clientY-r.top;
                dragging=true; el.style.transition='none';
                handle.style.cursor='grabbing';
                try{handle.setPointerCapture(e.pointerId);}catch(_pc){}
                e.preventDefault();
            });
            handle.addEventListener('pointermove',function(e){
                if(!dragging)return;
                var nx=Math.max(0,Math.min(e.clientX-dx,innerWidth-el.offsetWidth));
                var ny=Math.max(0,Math.min(e.clientY-dy,innerHeight-el.offsetHeight));
                el.style.left=nx+'px'; el.style.top=ny+'px';
                el.style.right='auto'; el.style.bottom='auto';
                SHO._panelPos={left:nx+'px',top:ny+'px'};
            });
            handle.addEventListener('pointerup',_endShoPanelDrag);
            handle.addEventListener('pointercancel',_endShoPanelDrag);
        },200);
    })();

    // Kontext-Popup
    var cx=document.createElement('div');cx.id='sho-ctx';
    cx.innerHTML='<div id="sho-ci"><button class="sho-cc" id="sho-cclose">✕</button></div>';
    document.body.appendChild(cx);

    document.body.appendChild(Object.assign(document.createElement('div'),{id:'sho-tip'}));
    document.body.appendChild(Object.assign(document.createElement('div'),{id:'sho-toast'}));
    SHO_initResponsive();

    // Phase-Indikator entfernt (v3.1)

    // Events
    dk.querySelectorAll('.sho-db').forEach(function(b){
        b.addEventListener('click',function(){
            var s=this.getAttribute('data-s');
            if(s==='tpl' && window.SH_showTemplatesModal){
                SHO_closePanel();
                window.SH_showTemplatesModal();
                return;
            }
            SHO.panelOpen===s?SHO_closePanel():SHO_openPanel(self,s);
        });
    });
    SHO_setNextStep((SHO.onboarding && SHO.onboarding.nextStep) || 'geo');
    if(window.SH_on){
        SH_on('rebuild:done', function(){
            SHO.onboarding = SHO.onboarding || {firstBuildDone:false,nextStep:'geo'};
            if(!SHO.onboarding.firstBuildDone){
                SHO.onboarding.firstBuildDone = true;
                SHO_toast('✅ Haus gebaut. Als Nächstes: Öffnungen');
            }
            setTimeout(function(){ SHO_forceStartCameraPreset('rebuild:done+120'); }, 120);
            setTimeout(function(){ SHO_forceStartCameraPreset('rebuild:done+650'); }, 650);
            SHO_setNextStep('op');
        });
    }
    document.getElementById('sho-pclose').addEventListener('click',SHO_closePanel);
    document.getElementById('sho-cclose').addEventListener('click',function(){SHO_closeCtx(self);});

    // Phasenwechsel-Buttons entfernt (v3.1)

    // Haus-bauen Button
    // Haus-bauen Button entfernt (v3.4) — Auto-Build in trySetup
}

// ── Phasenwechsel ────────────────────────────────────────────────────────────
function SHO_phase(n, self){
    SHO.phase=n;
    var ph1btn=document.getElementById('sho-ph1-btn');
    var ph2btn=document.getElementById('sho-ph2-btn');
    if(ph1btn)ph1btn.classList.toggle('on',n===1);
    if(ph2btn)ph2btn.classList.toggle('on',n===2);
    var lbl=document.getElementById('sho-phase-lbl');
    var dots=document.querySelectorAll('.sho-pi-dot');
    if(n===1){
        if(lbl)lbl.textContent='Planungsansicht';
        if(dots[0])dots[0].classList.add('on');
        if(dots[1])dots[1].classList.remove('on');
        // Preview zeigen, GLB verstecken
        if(window.SHP_show) window.SHP_show();
        // GLB-Entities ausblenden
        if(SHO.konf&&SHO.konf._entities)
            SHO.konf._entities.forEach(function(e){if(e)e.enabled=false;});
    } else {
        if(lbl)lbl.textContent='Modulansicht';
        if(dots[0])dots[0].classList.remove('on');
        if(dots[1])dots[1].classList.add('on');
        if(window.SHP_hide) window.SHP_hide();
        // GLB bauen wenn noch nicht gebaut
        SHO_build(self);
    }
}

// ── Haus bauen (Phase 2 triggern) ────────────────────────────────────────────
function SHO_buildHouse(self, opts){
    window.SHO_buildHouse = SHO_buildHouse; // global zugänglich für welcome.js
    var inf=document.getElementById('sho-inf');
    if(inf)inf.textContent='🏗️ Baue Module...';
    // Preview ausblenden
    if(window.SHP_hide) window.SHP_hide();
    var ph1btn=document.getElementById('sho-ph1-btn');
    var ph2btn=document.getElementById('sho-ph2-btn');
    if(ph1btn)ph1btn.classList.remove('on');
    if(ph2btn)ph2btn.classList.add('on');
    SHO.phase=2;
    var pi=document.getElementById('sho-phase-lbl');if(pi)pi.textContent='Modulansicht';
    // GLB bauen
    SHO_build(self, opts||{});
}

// ── Panel ────────────────────────────────────────────────────────────────────
function SHO_refreshUI(self){
    // 1. Dock-Labels neu übersetzen
    SHO_updateDockLabels();
    // 2. Welcome-Overlay in-place aktualisieren (kein Rebuild)
    SHO_refreshStartHint();
    // 3. Offenes Panel neu rendern
    if(SHO.panelOpen) SHO_openPanel(self,SHO.panelOpen);
}
function SHO_setViewCompassVisible(show){
    ['shvc-compass','shg-compass','shg-compass-tip'].forEach(function(id){
        var el = document.getElementById(id);
        if (!el) return;
        if (show) el.style.removeProperty('display');
        else el.style.display = 'none';
    });
}
function SHO_syncHelpGuideLang(){
    try{
        var code = (window.SHO_LANG && window.SHO_LANG.code) || localStorage.getItem('sh_lang') || 'de';
        code = String(code).slice(0, 2).toLowerCase();
        if (!{ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[code]) code = 'de';
        var fr = document.getElementById('sho-help-guide-frame');
        if (fr && fr.contentWindow) fr.contentWindow.postMessage({ type: 'sh:guide-lang', lang: code }, '*');
    }catch(e){}
}
function SHO_postGrundrissPlannerLang(){
    try{
        var code = (window.SHO_LANG && window.SHO_LANG.code) || localStorage.getItem('sh_lang') || 'de';
        code = String(code).slice(0, 2).toLowerCase();
        if (!{ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[code]) code = 'de';
        var grIf = document.getElementById('sho-grundriss-if');
        if (grIf && grIf.contentWindow) grIf.contentWindow.postMessage({ type: 'sh:grundriss:lang', lang: code }, '*');
        var grPr = document.getElementById('sho-grundriss-print-if');
        if (grPr && grPr.contentWindow) grPr.contentWindow.postMessage({ type: 'sh:grundriss:lang', lang: code }, '*');
    }catch(e){}
}
function SHO_openPanel(self,sec){
    // Stempel zurücksetzen wenn wir DAS Öffnungen-Panel verlassen
    if (SHO.panelOpen === 'op' && sec !== 'op' && window.SHO3 && SHO3.ui && SHO3.ui.setStamp) {
        SHO3.ui.setStamp(null);
    }
    SHO.panelOpen=sec;
    if (sec === 'hlp' && typeof window.SH_showAide !== 'function' && !window._SH_LEHRFILM_LOADING) {
        window._SH_LEHRFILM_LOADING = true;
        try {
            var s = document.createElement('script');
            var base = window.SH_ASSET_BASE || '';
            s.src = base + 'snaphouse_lehrfilm.js';
            s.onload = function() {
                window._SH_LEHRFILM_LOADING = false;
                console.log('[SHO] Lehrfilm lazy geladen');
                if (typeof window.SH_initAide === 'function') window.SH_initAide();
            };
            s.onerror = function() {
                window._SH_LEHRFILM_LOADING = false;
            };
            document.head.appendChild(s);
        } catch (eLoad) {
            window._SH_LEHRFILM_LOADING = false;
        }
    }
    document.querySelectorAll('.sho-db').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-s')===sec);});
    var body=document.getElementById('sho-pbody');if(body){body.innerHTML=SHO_panelHTML(sec);SHO_bindPanel(self,sec);}
    var el=document.getElementById('sho-panel');
    if(el){
        // Baseline zurücksetzen, damit keine Altwerte zwischen Panels bleiben.
        el.classList.remove('sho-help-pos');
        el.classList.toggle('sho-panel-geo', sec === 'geo');
        el.style.right = '';
        el.style.left = '';
        el.style.top = '';
        el.style.width = '';
        el.style.maxHeight = '';

        // Gespeicherte Position nur für normale Panels anwenden.
        if(sec!=='hlp' && SHO._panelPos){el.style.left=SHO._panelPos.left;el.style.top=SHO._panelPos.top;}

        // Einheitliche Breite: Übersicht/Info wie Konfiguration.
        if(sec==='geo' || sec==='nfo' || sec==='stu'){
            var _vp = (typeof SHO_getViewportClass === 'function') ? SHO_getViewportClass() : { device: 'sho-desktop' };
            if(sec==='geo'){
                if (_vp.device === 'sho-mobile') {
                    el.style.left = '';
                    el.style.top = '';
                    el.style.width = '';
                    el.style.maxHeight = '';
                } else if (_vp.device === 'sho-tablet') {
                    el.style.left = '10px';
                    el.style.top = '72px';
                    el.style.width = Math.min(540, Math.max(340, window.innerWidth - 100)) + 'px';
                    el.style.maxHeight = Math.max(360, window.innerHeight - 96) + 'px';
                } else {
                    el.style.left='76px';
                    el.style.top='74px';
                    el.style.width=Math.max(620,window.innerWidth-92)+'px';
                    el.style.maxHeight=Math.max(420,window.innerHeight-88)+'px';
                }
            } else {
                if (_vp.device === 'sho-mobile') {
                    el.style.width = '';
                } else if (_vp.device === 'sho-tablet') {
                    el.style.width = Math.min(560, window.innerWidth - 100) + 'px';
                } else {
                    el.style.width=Math.min(620,window.innerWidth-110)+'px';
                }
            }
        }

        // Hilfe-UI oben rechts verankern (responsive, ohne Überlagerung der Windrose unten rechts).
        if(sec==='hlp'){
            el.classList.add('sho-help-pos');
            el.style.right='14px';
            el.style.top='72px';
            el.style.width=Math.min(640,window.innerWidth-100)+'px';
            el.style.maxHeight=(window.innerHeight-72)+'px';
        }
        if(sec==='geo') SHO_setNextStep((SHO.onboarding&&SHO.onboarding.firstBuildDone)?'op':'geo');
        else if(sec==='op' && SHO.onboarding && SHO.onboarding.firstBuildDone) SHO_setNextStep('nfo');
        else if(sec==='nfo' || sec==='stu') SHO_setNextStep('');
        el.classList.add('on');
    }
    if (typeof SHO_setViewCompassVisible === 'function') {
        SHO_setViewCompassVisible(sec !== 'geo');
    }
}

function SHO_setNextStep(step){
    SHO.onboarding = SHO.onboarding || {firstBuildDone:false,nextStep:'geo'};
    SHO.onboarding.nextStep = step || '';
    document.querySelectorAll('.sho-db').forEach(function(b){ b.classList.remove('sho-next-step'); });
    if(!step) return;
    var btn = document.getElementById('sho-dk-' + step);
    if(btn) btn.classList.add('sho-next-step');
}
function SHO_closePanel(){
    var wasGeo = SHO.panelOpen === 'geo';
    // Öffnungs-Stempel zurücksetzen wenn Öffnungen-Panel geschlossen wird
    if (SHO.panelOpen === 'op' && window.SHO3 && SHO3.ui && SHO3.ui.setStamp) {
        SHO3.ui.setStamp(null);
    }
    if (SHO.panelOpen === 'geo') {
        try {
            var bu = window.__SH_GRUNDRISS_BLOB_URL;
            if (bu) { URL.revokeObjectURL(bu); window.__SH_GRUNDRISS_BLOB_URL = null; }
        } catch (eRev) {}
    }
    SHO.panelOpen=null;
    document.querySelectorAll('.sho-db').forEach(function(b){b.classList.remove('on');});
    var el=document.getElementById('sho-panel');
    if(el){el.classList.remove('on');el.classList.remove('sho-panel-geo');}
    if (wasGeo && typeof SHO_setViewCompassVisible === 'function') SHO_setViewCompassVisible(true);
}
function SHO_live(self){
    clearTimeout(SHO.liveTimer);
    var inf=document.getElementById('sho-inf');if(inf)inf.textContent='Aktualisiert...';
    SHO.liveTimer=setTimeout(function(){
        if(SHO.phase===1){
            // Phase 1: nur Preview aktualisieren
            var v=function(id){return document.getElementById(id);};
            if(window.SH_setState){
                var patch = {};
                if(v('sho-span'))   patch.span         = v('sho-span').value;
                if(v('sho-etg'))    patch.floors        = parseInt(v('sho-etg').value)||1;
                if(v('sho-nfl'))    patch.lengthModules = parseInt(v('sho-nfl').value)||8;
                if(v('sho-rt'))     patch.roofType      = v('sho-rt').value;
                if(v('sho-no-floor')) patch.includeBaseFloor = !!v('sho-no-floor').checked;
                var wha = SH_get('wallHeights') || ['XL','XL','XL'];
                for(var fi=0;fi<3;fi++){var wh=v('sho-wh-'+fi);if(wh)wha[fi]=wh.value;}
                patch.wallHeights = wha;
                SH_setState(patch, {silent: true});
                if(SHO.konf) SH_applyToKonf(SHO.konf);
            } else if(SHO.konf){
                var k=SHO.konf;
                if(v('sho-span'))k._span=v('sho-span').value;
                if(v('sho-etg'))k._etagen=parseInt(v('sho-etg').value)||1;
                if(v('sho-nfl'))k._nFloor=parseInt(v('sho-nfl').value)||8;
                if(v('sho-rt'))k._roofType=v('sho-rt').value;
                if(v('sho-no-floor'))k._withBaseFloor=!!v('sho-no-floor').checked;
                for(var fi2=0;fi2<3;fi2++){var wh2=v('sho-wh-'+fi2);if(wh2)k._wallHArr[fi2]=wh2.value;}
                k._wallH=k._wallHArr[0]||'XL';
            }
            try {
                if(window.SHK && typeof window.SHK._syncOrbitFovRange === 'function'){
                    window.SHK._syncOrbitFovRange();
                    if(window.SHK.entity && window.SHK.entity.camera && typeof window.SHK.getEffectiveCameraFov === 'function'){
                        window.SHK.entity.camera.fov = window.SHK.getEffectiveCameraFov();
                    }
                }
            }catch(eFovLive){}
            if(window.SHP_rebuild) window.SHP_rebuild();
            SHO_updateInf();
        } else {
            // Phase 2: Konfigurator-Panel — Infos aktualisieren
            SHO_updateInf();
        }
    },600);
}

// ── Grundriss-Editor (iframe) ↔ Konfigurator ─────────────────────────────────
/** Vollständiges HTML als Blob (gleiche Origin wie Host → kein X-Frame-Options von launch.playcanvas.com). */
function SHO_grundrissEditorBlobUrl(){
    var raw = window.SH_GRUNDRISS_EDITOR_HTML_RAW;
    if (!raw) return '';
    var prev = window.__SH_GRUNDRISS_BLOB_URL;
    if (prev) { try { URL.revokeObjectURL(prev); } catch (eR) {} }
    var base = window.SH_ASSET_BASE || '';
    var i18nRel = '<script src="snaphouse_planner_i18n.js"></script>';
    var i18nAbs = '<script src="' + base + 'snaphouse_planner_i18n.js"></script>';
    var policyRel = '<script src="snaphouse_openings_policy_shared.js"></script>';
    var policyAbs = '<script src="' + base + 'snaphouse_openings_policy_shared.js"></script>';
    var html = raw;
    if (html.indexOf(i18nRel) >= 0) html = html.split(i18nRel).join(i18nAbs);
    if (html.indexOf(policyRel) >= 0) html = html.split(policyRel).join(policyAbs);
    var url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    window.__SH_GRUNDRISS_BLOB_URL = url;
    return url;
}
function SHO_grundrissEditorAssetOrPathUrl(){
    try {
        var self = (window.SHO && SHO._self) ? SHO._self : null;
        var app = self && self.app ? self.app : null;
        if (app && app.assets) {
            var a = null;
            if (app.assets.find) {
                a = app.assets.find('snaphouse_grundriss_editor.html') || app.assets.find('snaphouse_grundriss_editor');
            }
            if (!a && app.assets.list) {
                var all = app.assets.list();
                for (var i = 0; i < all.length; i++) {
                    var it = all[i];
                    if (!it) continue;
                    var nm = String(it.name || '').toLowerCase();
                    var fu = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
                    if (
                        nm.indexOf('grundriss_editor') >= 0 ||
                        nm.indexOf('grundriss') >= 0 && nm.indexOf('editor') >= 0 ||
                        fu.indexOf('grundriss_editor') >= 0 ||
                        fu.indexOf('snaphouse_grundriss_editor') >= 0
                    ) { a = it; break; }
                }
            }
            if (a) {
                if (typeof a.getFileUrl === 'function') {
                    var u = a.getFileUrl();
                    if (u) return u;
                }
                if (a.file && a.file.url) return a.file.url;
            }
        }
    } catch (eA) {}
    var b = window.SH_ASSET_BASE || '';
    return b + 'snaphouse_grundriss_editor.html';
}
function SHO_grundrissEditorSrc(){
    if (window.SH_GRUNDRISS_EDITOR_URL) return window.SH_GRUNDRISS_EDITOR_URL;
    if (window.SH_GRUNDRISS_EDITOR_HTML_RAW) return SHO_grundrissEditorBlobUrl();
    return SHO_grundrissEditorAssetOrPathUrl();
}
function SHO_ensureGrundrissInlineHtml(done){
    if (window.SH_GRUNDRISS_EDITOR_HTML_RAW) { if (typeof done === 'function') done(); return; }
    if (window.__SH_GRUNDRISS_INLINE_LOADING) {
        var n = 0;
        var t = setInterval(function(){
            n++;
            if (window.SH_GRUNDRISS_EDITOR_HTML_RAW || n > 200) {
                clearInterval(t);
                if (typeof done === 'function') done();
            }
        }, 50);
        return;
    }
    window.__SH_GRUNDRISS_INLINE_LOADING = true;
    var base = window.SH_ASSET_BASE || '';
    var s = document.createElement('script');
    s.async = true;
    s.src = base + 'snaphouse_grundriss_editor_inline.js';
    s.onload = function(){ window.__SH_GRUNDRISS_INLINE_LOADING = false; if (typeof done === 'function') done(); };
    s.onerror = function(){ window.__SH_GRUNDRISS_INLINE_LOADING = false; if (typeof done === 'function') done(); };
    document.head.appendChild(s);
}
function SHO_grundrissBuildLoadPayload(self){
    var k = SHO.konf || {};
    var last = null;
    try { last = window._SH_GRUNDRISS_LAST; } catch (eL) { last = null; }
    function _deepFloors(src){
        if (!src || !src.floors) return { eg:{innerWalls:[],openings:[]}, og:{innerWalls:[],openings:[]} };
        try { return JSON.parse(JSON.stringify(src.floors)); } catch (eJ) { return { eg:{innerWalls:[],openings:[]}, og:{innerWalls:[],openings:[]} }; }
    }
    function _roofOps(src){
        if (!src || !src.roof || !src.roof.openings) return [];
        try { return JSON.parse(JSON.stringify(src.roof.openings)); } catch (eR) { return []; }
    }
    var floors = last ? _deepFloors(last) : { eg:{innerWalls:[],openings:[]}, og:{innerWalls:[],openings:[]} };
    var roof = { openings: last ? _roofOps(last) : [] };
    var northDir = 0;
    try {
        if (last && last.northDir != null) northDir = last.northDir;
    } catch (eN) {}
    var lengthMods = k._nFloor != null ? k._nFloor : 8;
    var spanKey = k._span || 'M';
    var storeys = k._etagen != null ? k._etagen : 1;
    var roofT = k._roofType || 'saddle';
    var whArr = (k._wallHArr && k._wallHArr.slice) ? k._wallHArr.slice() : ['XL','XL','XL'];
    var hideSlab = k._withBaseFloor === false;
    var mat = (window.SHM && SHM.mode === 'plywood') ? 'plywood' : 'osb';
    if (last) {
        if (last.modules_depth != null) lengthMods = last.modules_depth;
        else if (last.sh_setState && last.sh_setState.lengthModules != null) lengthMods = last.sh_setState.lengthModules;
        if (last.span) spanKey = last.span;
        if (last.storeys != null) storeys = last.storeys === 2 ? 2 : 1;
        if (last.roofType) roofT = last.roofType;
        if (last.wallHeights && last.wallHeights.length) whArr = last.wallHeights.slice();
        if (typeof last.hideGroundSlab === 'boolean') hideSlab = last.hideGroundSlab;
        else if (last.sh_setState && last.sh_setState.includeBaseFloor === false) hideSlab = true;
        if (last.material === 'plywood' || last.material === 'osb') mat = last.material;
        else if (last.materialMode === 'plywood' || last.materialMode === 'osb') mat = last.materialMode;
    }
    if (storeys < 2) {
        floors.og = { innerWalls: [], openings: [] };
    } else if (last && last.storeys != null && last.storeys < 2) {
        floors.og = { innerWalls: [], openings: [] };
    }
    return {
        /* 3.4: Innenwände from/to in Innen-Koordinaten — ohne Version würde loadData subL ausführen und alles verschieben */
        version: (last && last.version) || '3.4',
        system: (last && (last.system === '200' || last.system === '250')) ? last.system : (k._sys || '250'),
        span: spanKey,
        lengthModules: lengthMods,
        storeys: storeys,
        roofType: roofT,
        slopeDirection: (last && last.slopeDirection) ? last.slopeDirection : (k._gefalle || 'vorne'),
        wallHPult: (last && last.wallHPult != null) ? last.wallHPult : (k._wallHPult != null ? k._wallHPult : 0),
        wallHeights: whArr,
        material: mat,
        materialMode: mat,
        hideGroundSlab: hideSlab,
        includeBaseFloor: !hideSlab,
        expertMode: true,
        northDir: northDir,
        floors: floors,
        roof: roof,
        lang: (window.SHO_LANG && window.SHO_LANG.code) || 'de'
    };
}
function SHO_grundrissMapFaceToSho3(face, northDir){
    if (!face) return 'south';
    if (face === 'roof' || face === 'roof-front' || face === 'roof-back') return face;
    var base = { top: 0, right: 1, bottom: 2, left: 3 };
    var order = ['north', 'east', 'south', 'west'];
    var bi = base[face];
    if (bi === undefined) return 'south';
    northDir = parseInt(northDir, 10) || 0;
    var idx = (bi + 4 - northDir) % 4;
    return order[idx];
}
function SHO_importGrundrissOpeningsFromData(data){
    if (!data || !window.SHO3 || !SHO3.core || !SHO3.apply) return;
    try { SHO3.apply.restoreAll(); } catch (eR) {}
    try { SHO3.core.clearAll(); } catch (eC) {}
    var nd = data.northDir != null ? data.northDir : 0;
    function impList(list, floorIdx){
        if (!list || !list.length) return;
        for (var i = 0; i < list.length; i++) {
            var o = list[i];
            if (!o || !o.catId) continue;
            var face = SHO_grundrissMapFaceToSho3(o.face, nd);
            try {
                if (SHO3.core.rebuildLogicalWall) SHO3.core.rebuildLogicalWall(face, floorIdx);
            } catch (eWall) {}
            var op = SHO3.core.makeOpening(face, floorIdx, o.slot, o.catId);
            if (!op) continue;
            SHO3.core.addOpening(op);
            if (!SHO3.apply.applyOpening(op)) {
                try { SHO3.core.removeOpening(op.id); } catch (eRm) {}
                console.warn('[SHO] Grundriss-Öffnung: 3D-Anwendung fehlgeschlagen', o);
            }
        }
    }
    if (data.floors) {
        impList(data.floors.eg && data.floors.eg.openings, 0);
        impList(data.floors.og && data.floors.og.openings, 1);
    }
    var roofFloorIdx = 0;
    try {
        if (SHO3.core && typeof SHO3.core.getEffectiveEtagen === 'function') {
            roofFloorIdx = Math.max(0, SHO3.core.getEffectiveEtagen() - 1);
        } else if (window.SHK) {
            roofFloorIdx = Math.max(0, (parseInt(window.SHK._etagen, 10) || 1) - 1);
        }
    } catch (eRf) { roofFloorIdx = 0; }
    if (data.roof && data.roof.openings) impList(data.roof.openings, roofFloorIdx);
    try {
        if (SHO3.core.rebuildAllLogicalWalls) SHO3.core.rebuildAllLogicalWalls();
    } catch (eAll) {}
    // Dach-Slots (roof-front/back) kommen nach den Wand-Zellen — einmalig neu anwenden, wenn sie nachziehen
    try {
        if (data && data.roof && data.roof.openings && data.roof.openings.length && window.SH_once) {
            var kImp = window.SHK;
            var rtImp = kImp && kImp._roofType;
            if (rtImp === 'saddle' || rtImp === 'gable') {
                SH_once('shg:roofcells:ready', function () {
                    setTimeout(function () {
                        try {
                            if (window.SHO3 && window.SHO3.boot && typeof window.SHO3.boot.reapplyAllOpenings === 'function') {
                                SHO3.boot.reapplyAllOpenings({ trigger: 'grundriss-after-roofcells' });
                            }
                        } catch (eRep) {}
                    }, 80);
                });
            }
        }
    } catch (eArm) {}
}
/**
 * Grundriss → 3D: Warten bis SHG nicht leer ist; bei Satteldach/Giebel zusätzlich bis Dach-Zellen da sind.
 * Sonst werden Dachfenster per Slot-Fallback gesetzt, die Dachziegel aber nicht deaktiviert → Dach + Fenster gleichzeitig sichtbar.
 */
function SHO_scheduleGrundrissOpeningsImport(data){
    var done = false;
    function afterImport(){
        try { if (window.SH_ampelRefresh) SH_ampelRefresh(); } catch (eA) {}
        try { if (window.SHO_refreshOp) SHO_refreshOp(); } catch (eR) {}
        try { if (window.SHO3 && SHO3.ui && SHO3.ui._pickSmartReset) SHO3.ui._pickSmartReset(); } catch (eP) {}
        setTimeout(function () {
            try {
                if (window.SHO3 && window.SHO3.boot && typeof window.SHO3.boot.reapplyAllOpenings === 'function') {
                    SHO3.boot.reapplyAllOpenings({ trigger: 'grundriss-import-sync' });
                }
            } catch (eS) {}
        }, 140);
        /* Dachfenster: erster Import kann vor SHG Dachzellen liegen oder während _building — mehrere Reapplies nachziehen */
        try {
            if (data && data.roof && data.roof.openings && data.roof.openings.length &&
                window.SHO3 && SHO3.boot && typeof SHO3.boot.reapplyAllOpenings === 'function') {
                [320, 900, 2000, 4200, 7500].forEach(function (ms) {
                    setTimeout(function () {
                        try {
                            if (window.SHK && window.SHK._building) return;
                            SHO3.boot.reapplyAllOpenings({ trigger: 'grundriss-skylight-chain', skipBuildSlots: true });
                        } catch (eC) {}
                    }, ms);
                });
            }
        } catch (eChain) {}
    }
    function roofOpeningsInData() {
        try {
            return !!(data && data.roof && data.roof.openings && data.roof.openings.length);
        } catch (e0) { return false; }
    }
    function needsRoofCellsFirst() {
        if (!roofOpeningsInData()) return false;
        var k = window.SHK;
        if (!k) return false;
        var rt = k._roofType || '';
        return rt === 'saddle' || rt === 'gable';
    }
    function hasAnyWallCells() {
        if (!window.SHG || !window.SHG.cells) return false;
        var n = 0;
        Object.keys(window.SHG.cells).forEach(function (k) {
            var c = window.SHG.cells[k];
            if (!c || !c.face) return;
            if (c.face === 'roof' || (c.face.indexOf('roof-') === 0)) return;
            n++;
        });
        return n >= 1;
    }
    function hasRoofFaceCells() {
        if (!window.SHG || !window.SHG.cells) return false;
        var keys = Object.keys(window.SHG.cells);
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (k.indexOf('roof-front_') === 0 || k.indexOf('roof-back_') === 0) return true;
        }
        return false;
    }
    function fire(force) {
        if (done) return;
        if (!window.SHG || !window.SHG.cells) return;
        if (!hasAnyWallCells()) return;
        if (!force && needsRoofCellsFirst() && !hasRoofFaceCells()) return;
        done = true;
        SHO_importGrundrissOpeningsFromData(data);
        afterImport();
    }
    function fireForce() {
        if (done) return;
        done = true;
        SHO_importGrundrissOpeningsFromData(data);
        afterImport();
    }
    if (window.SH_once) {
        try {
            SH_once('shg:overlays:ready', function () { setTimeout(function () { fire(false); }, 50); });
        } catch (eO) {}
        try {
            SH_once('shg:roofcells:ready', function () { setTimeout(function () { fire(false); }, 40); });
        } catch (eR) {}
    }
    setTimeout(function () { fire(false); }, 520);
    setTimeout(function () { fire(false); }, 1600);
    setTimeout(function () { fire(false); }, 2800);
    setTimeout(function () { fire(false); }, 4200);
    setTimeout(function () { fire(false); }, 6200);
    setTimeout(fireForce, 9000);
}
function SHO_applyGrundrissEditorData(self, data){
    if (!data || !data.sh_setState) {
        SHO_toast('⚠ Ungültige Grundrissdaten');
        return;
    }
    window._SH_GRUNDRISS_LAST = data;
    try {
        var st = data.sh_setState;
        if (window.SH_setState) {
            SH_setState({
                system: st.system,
                span: st.span,
                lengthModules: st.lengthModules,
                floors: st.floors,
                roofType: st.roofType,
                slopeDirection: st.slopeDirection,
                wallHPult: st.wallHPult,
                wallHeights: st.wallHeights || ['XL','XL','XL'],
                includeBaseFloor: st.includeBaseFloor !== false,
                materialMode: st.materialMode || 'osb'
            }, { silent: true });
        }
        if (window.SH_applyToKonf && window.SHK) SH_applyToKonf(window.SHK);
        if (window.SHM_setMode && st.materialMode)
            SHM_setMode(st.materialMode === 'plywood' ? 'plywood' : 'osb');
    } catch (e0) { console.warn('[SHO] SH_setState aus Grundriss', e0); }
    if (SHO_hideStartHint) try { SHO_hideStartHint(); } catch (eH) {}
    SHO_closePanel();
    SHO_buildHouse(self, { closePanelOnDone: true, skipOpeningConfirm: true });
    SHO_scheduleGrundrissOpeningsImport(data);
    SHO_toast('✓ Grundriss übernommen — 3D wird aufgebaut');
}
function SHO_ensureGrundrissParentListener(){
    if(window._SHO_grundrissParentListener) return;
    window._SHO_grundrissParentListener=true;
    window.addEventListener('message',function(ev){
        if(!ev||!ev.data||ev.data.type!=='sh:grundriss:apply') return;
        var self=window.SHO&&window.SHO._self;
        if(!self) return;
        SHO_applyGrundrissEditorData(self,ev.data.data);
    });
}
function SHO_panelHTML_geoEditor(){
    var ifSrc = window.SH_GRUNDRISS_EDITOR_URL ? window.SH_GRUNDRISS_EDITOR_URL : 'about:blank';
    return '<div class="sho-pt">' + t('panel.config') + ' <span class="sho-live"><span class="sho-live-dot"></span>Live</span></div>' +
        '<div class="sho-ps">' + t('panel.config_sub') + '</div>' +
        '<div class="sho-mobile-planer-hint"><strong>Kurzbedienung:</strong> Im Planer die Tabs <em>Haus · Innenwände · Fenster &amp; Türen</em>. Nach Änderungen dort <strong>Übernehmen &amp; Bauen</strong> tippen. In diesem Panel nach oben/unten wischen für alle Hinweise.</div>' +
        '<div id="sho-grundriss-wrap">' +
        '<iframe id="sho-grundriss-if" title="SnapHouse Grundriss" src="' + ifSrc + '"></iframe></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center;">' +
        '<button type="button" id="sho-grundriss-del-house" class="sho-btn" style="border-color:#c0392b;color:#c0392b;font-size:0.68rem;padding:6px 12px;">Haus löschen</button>' +
        '<span class="sho-geo-hint" style="color:#6E6E73;font-size:0.6rem;line-height:1.35;flex:1;min-width:140px;">Setzt Maße auf Standard, leert den gespeicherten Grundriss und baut neu.</span></div>' +
        '<div class="sho-geo-hint" style="margin-top:8px;color:#6E6E73;font-size:0.62rem;line-height:1.4;">' +
        'Maße und Öffnungen im Editor; <strong>Übernehmen &amp; Bauen</strong> synchronisiert den 3D-Konfigurator. Zwischenwände verfeinern den Plan (Export im JSON) — die 3D-Innenwände folgen in einer späteren Ausbaustufe.</div>';
}
window.SHO_applyGrundrissEditorData = SHO_applyGrundrissEditorData;
window.SHO_grundrissBuildLoadPayload = SHO_grundrissBuildLoadPayload;

/** Grundriss-Snapshot leeren, Konfigurator auf Standard, 3D neu bauen, iframe-Planer zurücksetzen */
function SHO_deleteUserHouseConfirm(self){
    self = self || (window.SHO && SHO._self);
    if (!self) return;
    if (!confirm('Haus wirklich löschen? Gespeicherter Grundriss (Wände, Öffnungen im Planer) wird entfernt, Maße auf Standard gesetzt und das 3D-Haus neu aufgebaut.')) return;
    try { window._SH_GRUNDRISS_LAST = null; } catch (e0) {}
    if (window.SH_setState) {
        try {
            SH_setState({
                system: '250', span: 'M', lengthModules: 8, floors: 1,
                roofType: 'saddle', slopeDirection: 'vorne', wallHPult: 0,
                wallHeights: ['XL', 'XL', 'XL'],
                includeBaseFloor: true, materialMode: 'osb'
            }, { silent: true });
        } catch (e1) { console.warn('[SHO] SH_setState reset', e1); }
    }
    if (window.SH_applyToKonf && SHO.konf) {
        try { SH_applyToKonf(SHO.konf); } catch (e2) {}
    }
    if (window.SHM_setMode) {
        try { SHM_setMode('osb'); } catch (eM) {}
    }
    try {
        if (window.SHO3 && SHO3.apply) SHO3.apply.restoreAll();
        if (window.SHO3 && SHO3.core) SHO3.core.clearAll();
    } catch (e3) {}
    try { SHO_clearAll(self); } catch (e4) {}
    SHO_clearHouse();
    var app = self.app;
    if (app) {
        try { SHO_createHouseRoots(app); } catch (e5) {}
    }
    try { SHO_buildHouse(self, { closePanelOnDone: false }); } catch (e6) { console.warn('[SHO] rebuild after delete', e6); }
    try { SHO_toast('Haus gelöscht — Standardgrundriss'); } catch (eT) {}
    var grIf = document.getElementById('sho-grundriss-if');
    if (grIf && grIf.contentWindow) {
        try {
            grIf.contentWindow.postMessage({ type: 'sh:grundriss:load', data: SHO_grundrissBuildLoadPayload(self) }, '*');
        } catch (eP) {}
    }
}
window.SHO_deleteUserHouseConfirm = SHO_deleteUserHouseConfirm;

// ── Panel HTML ────────────────────────────────────────────────────────────────
function SHO_panelHTML(sec){
    var k=SHO.konf,sys=k?k._sys:'250',span=k?k._span:'M',etg=k?k._etagen:1,nfl=k?k._nFloor:8,rt=k?k._roofType:'saddle';
    var withBaseFloor = !(k && k._withBaseFloor===false);
    var wA=k?(k._wallHArr||['XL','XL','XL']):['XL','XL','XL'];
    var m=window.SHM?window.SHM.mode:'osb',is200=sys==='200';
    var isPult=rt==='flat10'&&!is200;
    var isSmallSpan=span==='XXS'||span==='XS'||span==='S';

    if(sec==='geo'){
        return SHO_panelHTML_geoEditor();
    }

    if(sec==='op'){
        var _hasHouse=false;
        try{
            var _q=SHO_collectQtyMap();
            _hasHouse=!!(_q&&Object.keys(_q).length);
        }catch(e){}
        if(!_hasHouse){
            return '<div class="sho-pt">'+t('panel.openings')+'</div>'+
                '<div class="sho-ps">'+t('op.tool_hint')+'</div>'+
                '<div class="sho-grp" style="border:1px solid rgba(44,95,46,0.22);background:rgba(44,95,46,0.06);">'+
                    '<div class="sho-gtit">Noch kein Haus gebaut</div>'+
                    '<div style="font-size:0.67rem;color:#355146;line-height:1.45;margin-bottom:8px;">'+t('op.need_house')+'</div>'+
                    '<button id="sho-op-go-geo" style="width:100%;padding:9px 0;border:none;border-radius:9px;background:linear-gradient(135deg,#2C5F2E,#1A3A1C);color:#fff;font-size:0.74rem;font-weight:700;cursor:pointer;">'+t('op.go_editor')+'</button>'+
                '</div>';
        }
        var k2=SHO.konf;
        var sys2=k2?k2._sys:'250';
        // Face-bewusste Wandhöhe für Panelbeschriftung
        var lastFace=(window.SHO3&&SHO3.uiState&&SHO3.uiState.lastFace)||null;
        var wH2 = (window.SHO3&&SHO3.core&&SHO3.core.getWallHeightKey)
            ? SHO3.core.getWallHeightKey(0, lastFace)
            : ((k2&&k2._wallH)||'XL');
        var faceLabel = lastFace ?
            {south:t('op.face_front')||'Vorne',north:t('op.face_back')||'Hinten',east:t('op.face_right')||'Rechts',west:t('op.face_left')||'Links',
             'roof-front':t('op.face_roof_front')||'Dach vorn','roof-back':t('op.face_roof_back')||'Dach hinten'}[lastFace]||lastFace : '';
        var isRoofFace = (lastFace==='roof-front'||lastFace==='roof-back');
        var isExpert=(window.SHO3&&SHO3.state&&SHO3.state.mode&&SHO3.state.mode.expert)||false;
        var cur=(window.SHO3&&SHO3.uiState&&SHO3.uiState.stampCat)||null;
        var oc3=(window.SHO3&&SHO3.state&&SHO3.state.openings)?SHO3.state.openings.length:0;

        function opCard(key,lbl,sub,isDoor,slots,family){
            var sel=cur===key;
            var acc=isDoor?'#C87830':'#2288CC';
            var slotW=slots>2?30:slots>1?22:14;
            var slotH=isDoor?34:24;
            var svgIco='<svg width="'+slotW+'" height="'+slotH+'" viewBox="0 0 '+slotW+' '+slotH+'" fill="none">'+
                '<rect x="1" y="1" width="'+(slotW-2)+'" height="'+(slotH-2)+'" rx="1.5" fill="rgba('+(isDoor?'200,147,74':'160,205,230')+',0.7)" stroke="'+acc+'" stroke-width="1.5"/>'+
                (slots>1?'<line x1="'+(slotW/2)+'" y1="1" x2="'+(slotW/2)+'" y2="'+(slotH-1)+'" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>':'')+
                '<line x1="1" y1="'+(slotH/2)+'" x2="'+(slotW-1)+'" y2="'+(slotH/2)+'" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>'+
                (isDoor?'<circle cx="'+(slotW*0.75)+'" cy="'+(slotH/2)+'" r="1.5" fill="'+acc+'"/>':'')+
                '</svg>';
            return '<div class="sho-op-card'+(sel?' on':'')+(isDoor?' door':'')+'" data-key="'+key+'" data-family="'+(family||'window')+'" style="'+(sel?'border-color:'+acc+';':'')+'">'+
                '<div class="sho-op-ico">'+svgIco+'</div>'+
                '<div class="sho-op-title">'+lbl+'</div>'+
                '<div class="sho-op-sub">'+sub+'</div>'+
                '</div>';
        }
        var erSel=cur==='eraser';
        var modeCls = erSel ? 'delete' : (cur ? 'insert' : 'neutral');
        var modeLbl = erSel ? 'Löschen aktiv' : (cur ? 'Einfügen aktiv' : 'Neutral');
        var erCard='<div class="sho-op-er-btn" data-key="eraser" style="width:100%;display:flex;align-items:center;gap:8px;padding:9px 12px;cursor:pointer;background:'+(erSel?'rgba(192,57,43,0.08)':'#F5F5F7')+';border:1.5px solid '+(erSel?'rgba(192,57,43,0.4)':'transparent')+';box-shadow:'+(erSel?'0 0 0 3px rgba(192,57,43,0.08)':'none')+';">'+
            '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><line x1="2" y1="2" x2="14" y2="14" stroke="#C0392B" stroke-width="2" stroke-linecap="round"/><line x1="14" y1="2" x2="2" y2="14" stroke="#C0392B" stroke-width="2" stroke-linecap="round"/></svg>'+
            '<div><div style="font-size:0.73rem;font-weight:600;color:#C0392B;">'+t('op.delete')+'</div><div style="font-size:0.60rem;color:#6E6E73;">Klick auf Öffnung oder Modul · ESC = neutral</div></div>'+
            '</div>';

        // ── Palette dynamisch aus Katalog ─────────────────────────────────────
        var _catAll  = (window.SHO3 && SHO3.cat && SHO3.cat.listAll) ? SHO3.cat.listAll() : [];
        var _catWins = [], _catDoors = [], _catSkies = [];
        for (var _ci = 0; _ci < _catAll.length; _ci++) {
            var _ce = _catAll[_ci];
            if (_ce.expertOnly && !isExpert) continue;
            var _fam = _ce.family || _ce.type;
            if (_fam === 'window')        _catWins.push(_ce);
            else if (_fam === 'door')     _catDoors.push(_ce);
            else if (_fam === 'skylight') _catSkies.push(_ce);
        }
        function _catSubLbl(ce) {
            var fam = ce.family || ce.type;
            if (fam === 'skylight') return (ce.nominalWidthMm || 1200) + ' mm · 42°';
            var wMm = ce.nominalWidthMm || (ce.slots * 600);
            var hc = ce.heightClass || 'standard';
            var hMm = (hc==='full' ? 2400 : hc==='tall' ? 2100 : hc==='sill' ? 1200 : 1800);
            return wMm + ' × ' + hMm + ' mm';
        }
        /** Titel + Maßzeile aus SH_CAT (WikiHouse-Name + echte Öffnungsmaße pro Wandhöhe). */
        function _opWinTitleSub(ce) {
            var vid = 'window-' + sys2 + '-' + wH2 + '-' + ce.variant;
            var all = SH_CAT.all, entry = null;
            for (var _ei = 0; _ei < all.length; _ei++) {
                if (all[_ei].id === vid) { entry = all[_ei]; break; }
            }
            if (entry)
                return { title: entry.label, sub: entry.openW + ' × ' + entry.openH + ' mm' };
            return { title: ce.shortLabel || ce.label, sub: _catSubLbl(ce) };
        }
        var _winCards = '', _doorCards = '', _skyCards = '', _skySection = '';
        for (var _wi = 0; _wi < _catWins.length; _wi++) {
            var _ce = _catWins[_wi];
            var _wd = _opWinTitleSub(_ce);
            _winCards += opCard(_ce.id, _wd.title, _wd.sub, false, _ce.slots, 'window');
        }
        for (var _di = 0; _di < _catDoors.length; _di++) {
            var _ce = _catDoors[_di];
            _doorCards += opCard(_ce.id, _ce.shortLabel || _ce.label, _catSubLbl(_ce), true, _ce.slots, 'door');
        }
        if (_catSkies.length && k2 && (k2._roofType === 'flat10' || k2._roofType === 'saddle')) {
            for (var _si = 0; _si < _catSkies.length; _si++) {
                var _ce = _catSkies[_si];
                _skyCards += opCard(_ce.id, _ce.shortLabel || _ce.label, _catSubLbl(_ce), false, _ce.slots, 'skylight');
            }
            _skySection = '<div class="sho-grp"><div class="sho-gtit" style="color:#7B2D8B;">'+t('cfg.sky_hdr')+'</div>'+
                '<div class="sho-ps" style="margin-bottom:6px;">'+t('op.roof_note')+'</div>'+
                '<div class="sho-op-grid">'+_skyCards+'</div></div>';
        }
        return '<div class="sho-pt">'+t('panel.openings')+'</div>'+
        '<div class="sho-ps">'+t('op.tool_hint')+'</div>'+
        '<div style="font-size:0.64rem;color:#355146;line-height:1.4;background:rgba(44,95,46,0.07);border:1px solid rgba(44,95,46,0.18);border-radius:9px;padding:7px 9px;margin:0 0 8px;">'+t('op.touch_hint')+'</div>'+
        '<div class="sho-op-shell">'+
            '<div class="sho-op-head">'+
                '<div class="sho-op-face">'+(faceLabel?('Seite: '+faceLabel):'Seite wählen und Öffnung setzen')+'</div>'+
                '<div style="display:flex;align-items:center;gap:6px;"><span class="sho-op-mode '+modeCls+'">'+modeLbl+'</span><div class="sho-op-count">'+t('op.placed')+' <strong style="color:#1D1D1F;">'+oc3+'</strong></div></div>'+
            '</div>'+
            '<div class="sho-op-filters">'+
                '<button class="sho-op-chip on" data-opfilter="all">Alle</button>'+
                '<button class="sho-op-chip" data-opfilter="window">Fenster</button>'+
                '<button class="sho-op-chip" data-opfilter="door">Türen</button>'+
                (_catSkies.length?'<button class="sho-op-chip" data-opfilter="skylight">Dachfenster</button>':'')+
                '<button id="sho-op-neutral" class="sho-op-chip sho-op-neutral" type="button">Neutral (ESC)</button>'+
            '</div>'+
            (_winCards ? '<div class="sho-grp sho-op-section" data-section="window"><div class="sho-gtit">'+t('cfg.openings_hdr')+' \u2014 Skylark '+sys2+' '+wH2+'</div><div class="sho-op-grid">'+_winCards+'</div></div>' : '')+
            (_doorCards ? '<div class="sho-grp sho-op-section" data-section="door"><div class="sho-gtit">'+t('op.tab_door')+'</div><div class="sho-op-grid">'+_doorCards+'</div></div>' : '')+
            (_skySection?('<div class="sho-op-section" data-section="skylight">'+_skySection+'</div>'):'')+
            '<div class="sho-grp">'+erCard+'</div>'+
            '<div class="sho-grp" style="border-top:1px solid rgba(0,0,0,0.06);padding-top:10px;">'+
                '<div style="display:flex;justify-content:flex-end;align-items:center;">'+
                    '<button id="sho-bclr" style="font-size:0.68rem;color:#C0392B;background:none;border:none;cursor:pointer;font-family:inherit;font-weight:600;">'+t('op.clear_all')+'</button>'+
                '</div>'+
            '</div>'+
        '</div>';
    }

    if(sec==='map'){
        var satActive=(window.SHO3&&SHO3._sat&&SHO3._sat.active)||false;
        var satAddr=(window.SHO3&&SHO3._sat&&SHO3._sat.address)||'';
        var satRot=(window.SHO3&&SHO3._sat&&SHO3._sat.rotY)||0;
        return '<div class="sho-pt">'+t('panel.siteplan')+'</div>'+
        '<div class="sho-ps">'+t('panel.siteplan_sub')+'</div>'+
        // Toggle
        '<div class="sho-grp">'+
        '<div class="sho-gtit">'+t('map.sat')+'</div>'+
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;">'+
        '<div><div style="font-size:0.76rem;font-weight:500;color:#1D1D1F;">'+t('map.sat_label')+'</div>'+
        '<div style="font-size:0.67rem;color:#6E6E73;">'+t('map.esri')+'</div></div>'+
        '<button id="sho-sat-toggle" style="width:44px;height:24px;border-radius:12px;border:none;cursor:pointer;flex-shrink:0;position:relative;background:'+(satActive?'#2C5F2E':'rgba(0,0,0,0.12)')+';">'+
        '<span id="sho-sat-knob" style="position:absolute;top:2px;left:'+(satActive?'22':'2')+'px;width:20px;height:20px;background:#fff;border-radius:50%;transition:left 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.2);"></span>'+
        '</button></div></div>'+
        // Address search
        '<div class="sho-grp" id="sho-sat-fields" style="'+(satActive?'':'display:none')+'">'+
        '<div class="sho-gtit">'+t('map.addr')+'</div>'+
        '<div style="display:flex;gap:6px;margin-bottom:8px;">'+
        '<input id="sho-sat-addr" type="text" placeholder="'+(t('map.addr_ph')||t('map.placeholder'))+'" value="'+satAddr+'" '+
        'style="flex:1;padding:8px 10px;border:1.5px solid rgba(0,0,0,0.12);border-radius:8px;font-family:DM Sans,sans-serif;font-size:0.74rem;color:#1D1D1F;outline:none;"/>'+
        '<button id="sho-sat-search" style="padding:8px 12px;border:none;border-radius:8px;background:#2C5F2E;color:#fff;font-size:0.74rem;font-weight:600;cursor:pointer;white-space:nowrap;">'+t('map.search_btn')+'</button>'+
        '</div>'+
        '<div id="sho-sat-status" style="font-size:0.68rem;color:#6E6E73;margin-bottom:10px;min-height:16px;"></div>'+
        // Map container
        '<div id="sho-leaflet-map" style="height:180px;border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,0.1);margin-bottom:10px;background:#E8E4DC;position:relative;">'+
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:0.72rem;color:#A8A29E;" id="sho-map-placeholder">'+t('map.placeholder')+'</div>'+
        '</div>'+
        // Rotation
        '<div class="sho-gtit">'+t('map.orient')+'</div>'+
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">'+
        '<input type="range" id="sho-sat-rot" min="0" max="359" value="'+satRot+'" style="flex:1;accent-color:#2C5F2E;">'+
        '<span id="sho-sat-rot-val" style="font-size:0.76rem;font-weight:600;color:#1D1D1F;min-width:36px;text-align:right;">'+satRot+'°</span>'+
        '</div>'+
        // Controls
        '<div style="display:flex;gap:6px;">'+
        '<button id="sho-sat-load" style="flex:1;padding:9px;border:none;border-radius:8px;background:#2C5F2E;color:#fff;font-size:0.76rem;font-weight:600;cursor:pointer;">'+t('map.load_btn')+'</button>'+
        '<button id="sho-sat-move" style="padding:9px 12px;border:1px solid rgba(0,0,0,0.12);border-radius:8px;background:#fff;color:#1D1D1F;font-size:0.76rem;font-weight:500;cursor:pointer;" title="'+(t('map.drag_toast')||'LMB drag to move map')+'">'+t('map.move_btn')+'</button>'+
        '</div>'+
        '</div>';
    }

    if(sec==='nfo'){
        return SHO_buildNFOPanelHTML(sys,span,nfl,etg,rt,m);
    }

    if(sec==='tpl'){
        return '<div class="sho-pt">'+t('panel.templates')+'</div>'+
        '<div class="sho-ps">'+t('panel.templates_sub')+'</div>'+
        '<div class="sho-grp">'+
            '<div class="sho-gtit">'+t('tpl.presets')+'</div>'+
            '<button id="sho-tpl-open-btn" style="width:100%;padding:10px;background:linear-gradient(135deg,#2C5F2E,#1D3B1E);'+
            'color:#fff;border:none;border-radius:10px;font-size:0.78rem;font-weight:700;cursor:pointer;'+
            'box-shadow:0 3px 12px rgba(44,95,46,0.28);transition:0.15s;margin-bottom:6px;">'+
            t('tpl.choose')+'</button>'+
            '<div style="font-size:0.62rem;color:#8E8E93;text-align:center;">'+t('tpl.choose_sub')+'</div>'+
        '</div>'+
        '<div class="sho-grp">'+
            '<div class="sho-gtit">'+t('tpl.project')+'</div>'+
            '<button id="sho-tpl-save-btn" style="width:100%;padding:8px;background:#F5F5F7;'+
            'border:1px solid #E5E5EA;border-radius:8px;font-size:0.75rem;font-weight:600;'+
            'cursor:pointer;color:#2C5F2E;transition:0.15s;margin-bottom:6px;">'+
            t('tpl.save')+'</button>'+
            '<button id="sho-tpl-load-btn" style="width:100%;padding:8px;background:#F5F5F7;'+
            'border:1px solid #E5E5EA;border-radius:8px;font-size:0.75rem;font-weight:600;'+
            'cursor:pointer;color:#1D1D1F;transition:0.15s;">'+
            t('tpl.load')+'</button>'+
        '</div>';
    }

    if(sec==='hlp'){
        return '<div class="sho-pt">'+t('panel.help')+'</div>'+
        '<div class="sho-ps">'+t('panel.help_sub')+'</div>'+
        '<div class="sho-grp" style="border-left:3px solid #2C5F2E;padding-left:8px;">'+
            '<div class="sho-gtit">ℹ️ Ausführliches Hilfeportal</div>'+
            '<div style="font-size:0.70rem;color:#3d3d3f;line-height:1.55;margin-bottom:10px;">'+
            'Hier steht die <strong>vollständige SnapHouse-/WikiHouse-Einführung</strong> wie im separaten Guide: '+
            '<strong>Systemüberblick</strong>, Montageablauf, Skylark 200/250, Raster und Spannweiten, '+
            '<strong>Wissensdatenbank</strong> mit offiziellen Guide-Auszügen, <strong>Quiz</strong>, Pressehinweise, '+
            'Nachhaltigkeit und ein eingebetteter <strong>KI-Chat</strong> für Rückfragen. '+
            'Oben im Guide können Sie <strong>DE / EN / FR / ES / PL</strong> wählen — die Sprache gilt auch für den Lade-Bildschirm, wenn dort noch kein manueller Wunsch gespeichert ist.'+
            '</div>'+
            '<ul style="font-size:0.66rem;color:#6E6E73;line-height:1.5;margin:0 0 10px 1.1em;padding:0;">'+
            '<li>Im Frame nach unten scrollen — alle Kapitel der HTML-Datei sind eingebunden (nicht gekürzt).</li>'+
            '<li>„<strong>Hilfe in vollem Fenster</strong>“ öffnet dieselbe Datei in einem neuen Tab (besser für Drucken und zweiten Monitor).</li>'+
            '<li>„<strong>Assistent öffnen</strong>“ startet zusätzlich den Kurzfilm-/Chat-Assistenten im Projekt.</li>'+
            '</ul>'+
            '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center;">'+
            '<button type="button" id="sho-help-open-full" class="sho-btn" style="font-size:0.72rem;padding:8px 14px;background:#1D1D1F;color:#fff;border:none;border-radius:8px;cursor:pointer;">Hilfe in vollem Fenster</button>'+
            '<button type="button" id="sho-help-open-aide" class="sho-btn" style="font-size:0.72rem;padding:8px 14px;background:#2C5F2E;color:#fff;border:none;border-radius:8px;cursor:pointer;">Assistent öffnen</button>'+
            '<a href="https://www.wikihouse.cc/" target="_blank" rel="noopener" style="font-size:0.68rem;color:#2C5F2E;">WikiHouse.cc (Projekt &amp; Community) ↗</a>'+
            '</div>'+
            '<div style="font-size:0.64rem;color:#8E5E00;background:#FFF8E1;border:1px solid rgba(142,94,0,0.28);border-radius:8px;padding:8px 9px;margin-bottom:8px;">'+
                '<strong>Haftungshinweis:</strong> Das Hilfeprogramm ist eine Planungshilfe und ersetzt keine statische, rechtliche oder behördliche Fachprüfung.'+
            '</div>'+
            '<div id="sho-help-load-text" style="font-size:0.66rem;color:#6E6E73;margin-bottom:6px;">Hilfe wird geladen... 0%</div>'+
            '<div style="height:4px;background:#E8E8ED;border-radius:99px;overflow:hidden;margin-bottom:10px;">'+
                '<div id="sho-help-load-bar" style="height:100%;width:0%;background:#2C5F2E;transition:width .2s ease;"></div>'+
            '</div>'+
            '<iframe id="sho-help-guide-frame" title="SnapHouse Hilfeportal" style="width:100%;min-height:520px;height:min(78vh, 880px);border:1px solid rgba(0,0,0,0.12);border-radius:10px;background:#fff;"></iframe>'+
            '<a id="sho-help-fallback-link" href="#" rel="noopener" style="display:none;margin-top:8px;font-size:0.68rem;color:#2C5F2E;text-decoration:underline;">Hilfe öffnen</a>'+
        '</div>'+
        SHO_buildHelpHTML();
    }

    if(sec==='stu'){
        return SHO_buildNFOPanelHTML(sys,span,nfl,etg,rt,m);
    }
    if(sec==='sta'){
        return SHO_buildStatikHTML();
    }
    return '';
}

function SHO_applyMaterialBallTextures(self){
    if(!self||!self.app||!self.app.assets) return;
    function pickUrl(names){
        for(var i=0;i<names.length;i++){
            try{
                var a=self.app.assets.find(names[i],'texture')||self.app.assets.find(names[i]);
                if(a&&a.file&&a.file.url){
                    return (typeof a.getFileUrl==='function')?a.getFileUrl():a.file.url;
                }
            }catch(e){}
        }
        return '';
    }
    var osbUrl=pickUrl(['osb_texture.jpg','oriented_strand_board_diff_4k.jpg','OSB_diff_4k.jpg']);
    var plyUrl=pickUrl(['plywood_diff_4k.jpg','Plywood_texture.jpg','sperrholz_diff_4k.jpg']);
    var osbBall=document.querySelector('.sho-mball[data-mball="osb"]');
    var plyBall=document.querySelector('.sho-mball[data-mball="plywood"]');
    if(osbBall&&osbUrl){
        osbBall.style.backgroundImage='radial-gradient(circle at 28% 28%,rgba(255,255,255,0.36),rgba(255,255,255,0) 35%),url("'+osbUrl+'")';
    }
    if(plyBall&&plyUrl){
        plyBall.style.backgroundImage='radial-gradient(circle at 28% 28%,rgba(255,255,255,0.35),rgba(255,255,255,0) 35%),url("'+plyUrl+'")';
    }
}

// ── Panel Binding ────────────────────────────────────────────────────────────
function SHO_bindPanel(self,sec){
    try {
        var _pel = document.getElementById('sho-panel');
        if (_pel) _pel.classList.toggle('sho-panel-geo', sec === 'geo');
    } catch (eGeoCls) {}
    if(sec==='nfo'||sec==='stu'){
        // Vollständige Kalkulation öffnen
        var kalkBtn=document.getElementById('sho-kalk-open-btn');
        if(kalkBtn){
            kalkBtn.addEventListener('click',function(){
                if(window.SH_showKalkulation){
                    // Priorität: letzte Stücklistenmenge, weil sie Öffnungen/Türen und ersetzte Wände bereits korrekt enthält.
                    var qtyMap = window._SHO_LAST_QTY ? Object.assign({}, window._SHO_LAST_QTY) : {};
                    try{
                        if(Object.keys(qtyMap).length===0){
                            if(window.SHO_buildStuecklisteHTML) window.SHO_buildStuecklisteHTML();
                            if(window._SHO_LAST_QTY) qtyMap = Object.assign({}, window._SHO_LAST_QTY);
                        }
                    }catch(e){}
                    // Fallback nur wenn noch keine Stückliste existiert.
                    if(Object.keys(qtyMap).length===0){
                        try{
                            var entities=window.SHO&&SHO._self&&SHO._self.app?SHO._self.app.root.find(function(n){return !!(n.model||n.render);}):[];
                            var arr=Array.isArray(entities)?entities:(entities?[entities]:[]);
                            arr.forEach(function(en){
                                if(!en||!en.name)return;
                                var k=window.SHO_entToKey?window.SHO_entToKey(en.name):en.name;
                                if(k&&window.SHO_BLOCKS&&window.SHO_BLOCKS[k]){
                                    qtyMap[k]=(qtyMap[k]||0)+1;
                                }
                            });
                        }catch(e2){}
                    }
                    window.SH_showKalkulation(qtyMap);
                } else {
                    SHO_toast('⚠ Kalkulations-Modul nicht geladen (snaphouse_kalkulation_ui.js)');
                }
            });
            kalkBtn.addEventListener('mouseenter',function(){this.style.transform='translateY(-1px)';this.style.boxShadow='0 5px 16px rgba(44,95,46,0.38)';});
            kalkBtn.addEventListener('mouseleave',function(){this.style.transform='';this.style.boxShadow='0 3px 12px rgba(44,95,46,0.28)';});
        }
        var printBtn=document.getElementById('sho-nfo-print-btn');
        if(printBtn){printBtn.addEventListener('click',function(){SHO_ensureProjectMetaBeforePrint(function(){SHO_printNFO({priceMode:'customer'});});});}
        var saveBtn=document.getElementById('sho-nfo-save-btn');
        if(saveBtn){saveBtn.addEventListener('click',function(){SHO_ensureProjectMetaBeforeSave(function(){SHO_saveProject();});});}
        return;
    }
    if(sec==='geo'){
        if(SHO.konf){
            var _capE=SHO.konf._sys==='200'?1:2;
            var _eNow=parseInt(SHO.konf._etagen,10)||1;
            if(_eNow>_capE){
                SHO.konf._etagen=_capE;
                if(window.SH_setState)SH_setState({floors:_capE},{silent:true});
                var _bFix=document.getElementById('sho-pbody');
                if(_bFix){_bFix.innerHTML=SHO_panelHTML('geo');SHO_bindPanel(self,'geo');}
                return;
            }
        }
        SHO_ensureGrundrissParentListener();
        var grDel=document.getElementById('sho-grundriss-del-house');
        if(grDel){
            grDel.addEventListener('click',function(){ SHO_deleteUserHouseConfirm(self); });
        }
        var grIf=document.getElementById('sho-grundriss-if');
        if(grIf){
            var sendLoad=function(){
                try{
                    if(grIf.contentWindow)
                        grIf.contentWindow.postMessage({type:'sh:grundriss:load',data:SHO_grundrissBuildLoadPayload(self)},'*');
                }catch(eL){}
            };
            var wireIframe=function(){
                var want = '';
                if (window.SH_GRUNDRISS_EDITOR_URL) want = window.SH_GRUNDRISS_EDITOR_URL;
                else if (window.SH_GRUNDRISS_EDITOR_HTML_RAW) want = SHO_grundrissEditorBlobUrl();
                else want = SHO_grundrissEditorAssetOrPathUrl();
                if (want && grIf.getAttribute('src') !== want) grIf.src = want;
                grIf.addEventListener('load',sendLoad);
                grIf.addEventListener('error',function(){
                    try{SHO_toast('⚠ Grundriss-Editor konnte nicht geladen werden (snaphouse_grundriss_editor_inline.js im Projekt?).');}catch(eT){}
                });
                try{
                    if(grIf.contentDocument&&grIf.contentDocument.readyState==='complete')sendLoad();
                }catch(eR){}
            };
            if (window.SH_GRUNDRISS_EDITOR_URL || window.SH_GRUNDRISS_EDITOR_HTML_RAW) wireIframe();
            else SHO_ensureGrundrissInlineHtml(wireIframe);
        }
    }
    if(sec==='op'){
        var goGeo=document.getElementById('sho-op-go-geo');
        if(goGeo)goGeo.addEventListener('click',function(){
            SHO_openPanel(self,'geo');
        });
        function applyOpFilter(kind){
            var k = kind || 'all';
            document.querySelectorAll('.sho-op-chip').forEach(function(ch){
                ch.classList.toggle('on',(ch.getAttribute('data-opfilter')||'all')===k);
            });
            document.querySelectorAll('.sho-op-section').forEach(function(secEl){
                var secKind = secEl.getAttribute('data-section') || '';
                secEl.classList.toggle('hidden', !(k==='all' || secKind===k));
            });
            SHO.opFilter = k;
        }
        document.querySelectorAll('.sho-op-chip').forEach(function(chip){
            chip.addEventListener('click',function(){
                applyOpFilter(this.getAttribute('data-opfilter')||'all');
            });
        });
        applyOpFilter(SHO.opFilter || 'all');
        // Catalog cards → setStamp
        document.querySelectorAll('.sho-op-card').forEach(function(card){
            card.addEventListener('click',function(){
                var key=this.getAttribute('data-key');
                if(!key) return;
                var prev=window.SHO3&&SHO3.uiState&&SHO3.uiState.stampCat;
                if(window.SHO3&&SHO3.ui) SHO3.ui.setStamp(prev===key?null:key);
                var vp=window.SHO_getViewportClass&&SHO_getViewportClass();
                if(vp&&vp.device==='sho-mobile'&&prev!==key&&window.SHO_closePanel){
                    SHO_closePanel();
                    if(window.SHO_toast)SHO_toast('Jetzt im Haus antippen');
                    return;
                }
                // Re-render panel to show updated selection
                var body=document.getElementById('sho-pbody');
                if(body){body.innerHTML=SHO_panelHTML('op');SHO_bindPanel(self,'op');}
            });
        });
        // Eraser button
        var erBtn=document.querySelector('.sho-op-er-btn');
        if(erBtn)erBtn.addEventListener('click',function(){
            var prev=window.SHO3&&SHO3.uiState&&SHO3.uiState.stampCat;
            if(window.SHO3&&SHO3.ui) SHO3.ui.setStamp(prev==='eraser'?null:'eraser');
            var vp=window.SHO_getViewportClass&&SHO_getViewportClass();
            if(vp&&vp.device==='sho-mobile'&&prev!=='eraser'&&window.SHO_closePanel){
                SHO_closePanel();
                if(window.SHO_toast)SHO_toast('Öffnung antippen zum Löschen');
                return;
            }
            var body=document.getElementById('sho-pbody');
            if(body){body.innerHTML=SHO_panelHTML('op');SHO_bindPanel(self,'op');}
        });
        var neutralBtn=document.getElementById('sho-op-neutral');
        if(neutralBtn)neutralBtn.addEventListener('click',function(){
            if(window.SHO3&&SHO3.ui) SHO3.ui.setStamp(null);
            var body=document.getElementById('sho-pbody');
            if(body){body.innerHTML=SHO_panelHTML('op');SHO_bindPanel(self,'op');}
        });
        // Expertenmodus-Toggle entfernt — Tür 2400 immer verfügbar
        // Alle löschen
        var bc=document.getElementById('sho-bclr');
        if(bc)bc.addEventListener('click',function(){
            if(window.SHO3&&SHO3.apply&&SHO3.core){SHO3.apply.restoreAll();SHO3.core.clearAll();}
            SHO_clearAll(self);
            var body=document.getElementById('sho-pbody');
            if(body){body.innerHTML=SHO_panelHTML('op');SHO_bindPanel(self,'op');}
            SHO_toast('Alle Öffnungen gelöscht');
        });
    }
    if(sec==='map'){ SHO_bindSatPanel(self); }
    // Statik deaktiviert — kein bind mehr
    if(sec==='tpl'){
        // Musterhäuser-Panel
        var tplOpen=document.getElementById('sho-tpl-open-btn');
        if(tplOpen){
            tplOpen.addEventListener('click',function(){
                if(window.SH_showTemplatesModal){
                    var panel=document.getElementById('sho-panel');
                    if(panel)panel.classList.remove('on');
                    window.SH_showTemplatesModal();
                }
            });
        }
        var tplSave=document.getElementById('sho-tpl-save-btn');
        if(tplSave){
            tplSave.addEventListener('click',function(){SHO_ensureProjectMetaBeforeSave(function(){SHO_saveProject();});});
        }
        var tplLoad=document.getElementById('sho-tpl-load-btn');
        if(tplLoad){
            tplLoad.addEventListener('click',function(){SHO_loadProject();});
        }
    }
    if(sec==='hlp'){
        SHO_mountHelpGuide();
        SHO_bindHelpInteractionShield();
        var hp = document.getElementById('sho-panel');
        if(hp) makeDraggable(hp);
        var fullHelp = document.getElementById('sho-help-open-full');
        if(fullHelp){
            fullHelp.addEventListener('click', function(){
                var u = (typeof window._SHO_HELP_GUIDE_LAST_SRC === 'string' && window._SHO_HELP_GUIDE_LAST_SRC) ? window._SHO_HELP_GUIDE_LAST_SRC : './snaphouse_guide_v3.html';
                try { window.open(u, '_blank', 'noopener'); } catch (eO) { try { window.location.href = u; } catch (e2) {} }
            });
        }
        var aideBtn = document.getElementById('sho-help-open-aide');
        if(aideBtn){
            aideBtn.addEventListener('click', function(){
                try{
                    if(typeof window.SH_showAide === 'function'){
                        window.SH_showAide(function(){});
                    } else if (window._aideSearch) {
                        SHO_toast('Assistent bereit. Frage unten im Chat stellen.');
                    } else {
                        SHO_toast('⚠ Assistent nicht verfügbar');
                    }
                }catch(e){
                    console.warn('[SHO] AIDE open failed', e);
                    SHO_toast('⚠ Assistent konnte nicht gestartet werden');
                }
            });
        }
    }
}

// Global: Op-Panel von openings_ui aus öffnen/aktualisieren
window.SHO_openOp = function(){
    var self=window.SHO&&SHO._self; if(!self) return;
    SHO_openPanel(self,'op');
};
window.SHO_refreshOp = function(){
    if(SHO.panelOpen==='op'){
        var self=window.SHO&&SHO._self; if(!self) return;
        var body=document.getElementById('sho-pbody');
        if(body){body.innerHTML=SHO_panelHTML('op');SHO_bindPanel(self,'op');}
    }
};


// ── Statik Panel Binding ─────────────────────────────────────────────────────
function SHO_bindStatikPanel(self) {
    // Hilfsfunktion: DE-Inputs → SHS.state.input.de übernehmen und runAll() auslösen
    function readAndRun() {
        if (!window.SHS) return;
        SHS.state = SHS.state || {};
        SHS.state.input = SHS.state.input || {};
        SHS.state.input.de = SHS.state.input.de || {};
        SHS.state.input.loadMode = 'DE-V2';

        var de = SHS.state.input.de;
        var g = function(id, fb) {
            var el = document.getElementById(id);
            return el ? el.value : fb;
        };
        de.snowZone    = parseInt(g('shs-snow-zone', 2), 10) || 2;
        de.windZone    = parseInt(g('shs-wind-zone', 2), 10) || 2;
        de.terrainCategory  = g('shs-terrain', 'III');
        de.buildingCategory = g('shs-build-cat', 'A');
        SHS.state.input.loadMode = g('shs-load-mode', 'DE-V2');

        // DE-V2 patch aktivieren und neu berechnen
        if (SHS.loads && typeof SHS.loads.patchComputeAll === 'function') {
            SHS.loads.patchComputeAll();
        }
        if (SHS.core && typeof SHS.core.runAll === 'function') {
            try { SHS.core.runAll(); } catch(e) { console.warn('[SHS] runAll:', e); }
        }
        // Panel neu rendern
        var body = document.getElementById('sho-pbody');
        if (body && SHO.panelOpen === 'sta') {
            body.innerHTML = SHO_panelHTML('sta');
            SHO_bindStatikPanel(self);
        }
        SHO_updateStatikBadge();
    }

    // Heatmap Toggle (jetzt direkt im statischen HTML)
    var heatBtn  = document.getElementById('shs-heatmap-toggle');
    var heatKnob = document.getElementById('shs-heatmap-knob');
    if (heatBtn) {
        // Aktuellen State anzeigen
        var isOn = (typeof window._shsHeatmapActive !== 'undefined') ? window._shsHeatmapActive : false;
        heatBtn.style.background = isOn ? '#2C5F2E' : 'rgba(0,0,0,0.12)';
        if (heatKnob) heatKnob.style.left = isOn ? '22px' : '2px';

        heatBtn.addEventListener('click', function() {
            window._shsHeatmapActive = !window._shsHeatmapActive;
            window._shsHeatmapUserEnabled = !!window._shsHeatmapActive;
            heatBtn.style.background = window._shsHeatmapActive ? '#2C5F2E' : 'rgba(0,0,0,0.12)';
            if (heatKnob) heatKnob.style.left = window._shsHeatmapActive ? '22px' : '2px';
            if (typeof window.SHO_toggleHeatmap === 'function') {
                window.SHO_toggleHeatmap(window._shsHeatmapActive);
            }
        });
    }

    // Input-Events binden
    ['shs-snow-zone','shs-wind-zone','shs-terrain','shs-build-cat','shs-load-mode'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('change', readAndRun);
    });

    // Export-Buttons
    var btnDetail = document.getElementById('shs-btn-detail');
    if (btnDetail) btnDetail.addEventListener('click', function() {
        // Statik-HTML Seite öffnen (falls vorhanden) oder JSON-Preview
        if (SHS.export && typeof SHS.export.toJSON === 'function') {
            var json = SHS.export.toJSON(true);
            var blob = new Blob([json], {type:'application/json'});
            var url  = URL.createObjectURL(blob);
            var a    = document.createElement('a');
            a.href = url; a.download = 'snaphouse_statik_' + new Date().toISOString().slice(0,10) + '.json';
            a.click(); URL.revokeObjectURL(url);
            SHO_toast('Statik-Export heruntergeladen');
        } else {
            SHO_toast('Statik-Modul noch nicht geladen', true);
        }
    });

    var btnJson = document.getElementById('shs-btn-json');
    if (btnJson) btnJson.addEventListener('click', function() {
        if (!window.SHS || !SHS.state || !SHS.state.exportPackage) {
            SHO_toast(t('sta.no_house')+' — '+t('btn.build'), true);
            return;
        }
        var json = JSON.stringify(SHS.state.exportPackage, null, 2);
        var blob = new Blob([json], {type:'application/json'});
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.href = url; a.download = 'snaphouse_statik_' + new Date().toISOString().slice(0,10) + '.json';
        a.click(); URL.revokeObjectURL(url);
        SHO_toast('JSON exportiert');
    });
}

// Dock-Badge: farbiger Punkt auf Statik-Icon zeigt Gesamt-Status
function SHO_updateStatikBadge() {
    var btn = document.getElementById('sho-dk-sta');
    if (!btn) return;
    var badge = btn.querySelector('.sho-db-badge');
    if (!badge) {
        badge = document.createElement('div');
        badge.className = 'sho-db-badge';
        btn.appendChild(badge);
    }
    if (!window.SHS || !SHS.state || !SHS.state.meta || !SHS.state.meta.ready) {
        badge.className = 'sho-db-badge neutral';
        return;
    }
    var pkg = SHS.state.exportPackage;
    if (!pkg) { badge.className = 'sho-db-badge neutral'; return; }
    var summary = pkg.status || {};
    var cls = summary.fail > 0 ? 'fail' : summary.warn > 0 ? 'warn' : 'ok';
    badge.className = 'sho-db-badge ' + cls;
}

// Hook: SHS.ui.refresh → Panel aktualisieren wenn Statik tab offen ist
(function _hookShsUiRefresh() {
    function tryHook() {
        if (!window.SHS) { setTimeout(tryHook, 300); return; }
        SHS.ui = SHS.ui || {};
        if (SHS.ui.__shoHookedRefresh) return;
        var _origRefresh = SHS.ui.refresh;
        SHS.ui.refresh = function() {
            if (SHS.ui.__refreshInProgress) return;
            SHS.ui.__refreshInProgress = true;
            try {
                if (_origRefresh) { try { _origRefresh(); } catch(e) {} }
                SHO_updateStatikBadge();
                if (SHO.panelOpen === 'sta') {
                    var self = window.SHO && SHO._self;
                    var body = document.getElementById('sho-pbody');
                    if (body && self) {
                        body.innerHTML = SHO_panelHTML('sta');
                        SHO_bindStatikPanel(self);
                    }
                }
            } finally {
                SHS.ui.__refreshInProgress = false;
            }
        };
        SHS.ui.__shoHookedRefresh = true;
        console.log('[SHO] SHS.ui.refresh gehooked');
    }
    setTimeout(tryHook, 500);
})();

// Global: Statik-Panel von außen öffnen
window.SHO_openStatik = function() {
    var self = window.SHO && SHO._self; if (!self) return;
    SHO_openPanel(self, 'sta');
};

// ── Wiese & Himmel ───────────────────────────────────────────────────────────
// Skybox-Orientierung (Himmel/Horizont) — einstellbar: SH_SKYBOX_PITCH_DEG, SH_SKYBOX_YAW_DEG, SH_SKYBOX_ROLL_DEG
// oder config.js: SCENE.skyboxEulerPitchDeg, skyboxEulerYawDeg, skyboxEulerRollDeg
function SHO_reapplySkyboxRotation(app) {
    if (!app || !app.scene) return;
    var scene = app.scene;
    if (!scene.skybox) return;
    // Gleiche Reihenfolge wie PlayCanvas-Entity-Rotation in ° (Editor „Camera“: X, Y, Z)
    var skyPitch = Number(window.SH_SKYBOX_PITCH_DEG);
    if (!isFinite(skyPitch)) {
        skyPitch = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxEulerPitchDeg', -157) : -157;
    }
    var skyYaw = Number(window.SH_SKYBOX_YAW_DEG);
    if (!isFinite(skyYaw)) {
        skyYaw = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxEulerYawDeg', 89) : 89;
    }
    var skyRoll = Number(window.SH_SKYBOX_ROLL_DEG);
    if (!isFinite(skyRoll)) {
        skyRoll = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxEulerRollDeg', -180) : -180;
    }
    try {
        if (scene.skyboxRotation !== undefined && typeof pc !== 'undefined' && pc.Quat) {
            var skyRot = new pc.Quat();
            skyRot.setFromEulerAngles(skyPitch, skyYaw, skyRoll);
            scene.skyboxRotation = skyRot;
        }
    } catch (eRot) {}
}
window.SHO_reapplySkyboxRotation = SHO_reapplySkyboxRotation;

function SHO_applySafeClearColor(app) {
    if (!app || !app.root || typeof pc === 'undefined' || !pc.Color) return;
    try {
        var cams = app.root.findComponents ? app.root.findComponents('camera') : [];
        if (!cams || !cams.length) return;
        for (var i = 0; i < cams.length; i++) {
            try {
                cams[i].clearColor = new pc.Color(0.55, 0.78, 0.98, 1);
            } catch (eCam) {}
        }
    } catch (e) {}
}

/** Cubemap-Namen aus Config oder Fallback; optional SH_SKYBOX_NAME angehängt (kein HDR). */
function SHO_resolveCubemapCandidateList(cfgPath, fallbackArr) {
    var raw = null;
    try {
        if (window.SH_CONFIG && SH_CONFIG.get) raw = SH_CONFIG.get(cfgPath, null);
    } catch (eC) {}
    var names = [];
    if (raw && typeof raw.length === 'number' && raw.length > 0) {
        for (var i = 0; i < raw.length; i++) {
            var s = String(raw[i] || '').trim();
            if (s) names.push(s);
        }
    } else {
        for (var f = 0; f < (fallbackArr || []).length; f++) {
            var t = String(fallbackArr[f] || '').trim();
            if (t) names.push(t);
        }
    }
    var shn = String(window.SH_SKYBOX_NAME || '').trim();
    if (shn && names.indexOf(shn) < 0) names.push(shn);
    return names.filter(function (n) {
        if (!n) return false;
        var low = String(n).toLowerCase();
        if (low.indexOf('8k') >= 0) return false;
        if (low.indexOf('.hdr') >= 0 || low.indexOf('hdr') >= 0) return false;
        return true;
    });
}

/** Light-Env: helle Pack-Cubemap — Standard nur sky_22 (Projekt-„Himmel“ ist oft düster). */
function SHO_tryApplyPackagedLightCubemap(app, scene, logOnceProp) {
    if (!app || !app.scene || !app.assets || !scene) return false;
    var lightCandidates = SHO_resolveCubemapCandidateList('SCENE.daySkyCubemapPackNames', ['sky_22_2k_cubemap']);
    for (var lc = 0; lc < lightCandidates.length; lc++) {
        try {
            var a = app.assets.find(lightCandidates[lc], 'cubemap') || app.assets.find(lightCandidates[lc]);
            if (a && a.resource) {
                scene.skybox = a.resource;
                scene.skyboxMip = 1;
                scene.skyboxIntensity = (window.SH_CONFIG && SH_CONFIG.get)
                    ? SH_CONFIG.get('SCENE.skyboxIntensity', 1.0) : 1.0;
                SHO_reapplySkyboxRotation(app);
                app.__shSkyboxApplyDone = true;
                app.__shSkyboxActive = true;
                if (logOnceProp && !app[logOnceProp]) {
                    app[logOnceProp] = true;
                    console.log('[SH_ENV] Tages-Skybox (Pack) bevorzugt statt Editor-Himmel: ' + (a.name || 'unbekannt'));
                }
                return true;
            }
        } catch (eTry) {}
    }
    return false;
}

function SHO_refreshVisualAfterEnvironment(app) {
    try {
        if (window.SH_VISUAL && typeof SH_VISUAL.applyPostMeadow === 'function')
            SH_VISUAL.applyPostMeadow(app);
    } catch (eVis) {}
}

function SHO_applyPreferredSkybox(app) {
    if (!app || !app.scene || !app.assets) return false;
    var scene = app.scene;
    // Stabilitätsmodus: niemals schwere HDR/Cubemap-Assets zur Laufzeit nachladen.
    // Verwendet nur die bereits in der Szene gesetzte Skybox.
    if (window.SH_FORCE_LIGHT_ENV === undefined) window.SH_FORCE_LIGHT_ENV = true;

    var preferPack = true;
    try {
        if (window.SH_CONFIG && SH_CONFIG.get)
            preferPack = SH_CONFIG.get('SCENE.preferPackagedDaySkybox', true) === true;
    } catch (ePref) {}

    var _packDayOk = false;
    // Zuerst helle Pack-Cubemap: Editor-Skybox ist oft Dämmerung/HDR → wirkte wie „Nacht“.
    if (window.SH_FORCE_LIGHT_ENV && preferPack) {
        _packDayOk = SHO_tryApplyPackagedLightCubemap(app, scene, '__shPackDaySkyLogged');
        if (_packDayOk) return true;
    }

    var _suppressEditorSky = false;
    try {
        if (window.SH_CONFIG && SH_CONFIG.get)
            _suppressEditorSky = SH_CONFIG.get('SCENE.suppressEditorSkyboxForDaylight', true) === true;
    } catch (eSup) {}
    if (window.SH_FORCE_LIGHT_ENV && preferPack && _suppressEditorSky && !_packDayOk && scene.skybox) {
        try {
            scene.skybox = null;
        } catch (eNullSky) {}
        try {
            if (scene.envAtlas !== undefined) scene.envAtlas = null;
        } catch (eAtlas) {}
        if (!app.__shSuppressEditorSkyLogged) {
            app.__shSuppressEditorSkyLogged = true;
            console.log('[SH_ENV] Editor-Skybox aus — Tageslicht (heller Himmel über clearColor / Cubemap-Fallback)');
        }
    }

    // 1) Cubemap kommt aus der PlayCanvas-Szene (Himmel-Asset im Editor): Script muss trotzdem drehen
    if (scene.skybox) {
        try {
            scene.skyboxIntensity = (window.SH_CONFIG && SH_CONFIG.get)
                ? SH_CONFIG.get('SCENE.skyboxIntensity', 1.0) : 1.0;
        } catch (eI) { scene.skyboxIntensity = 1.0; }
        SHO_reapplySkyboxRotation(app);
        app.__shSkyboxActive = true;
        app.__shSkyboxApplyDone = true;
        if (!app.__shSkyboxLogged) {
            app.__shSkyboxLogged = true;
            console.log('[SH_ENV] Skybox aus Szene — Rotation laut config.js (Euler X/Y/Z = Pitch/Yaw/Roll)');
        }
        return true;
    }

    if (window.SH_FORCE_LIGHT_ENV) {
        var lightCandidates = SHO_resolveCubemapCandidateList('SCENE.lightGuardCubemapNames', ['sky_22_2k_cubemap']);
        for (var lc = 0; lc < lightCandidates.length; lc++) {
            try {
                var a = app.assets.find(lightCandidates[lc], 'cubemap') || app.assets.find(lightCandidates[lc]);
                if (a && a.resource) {
                    scene.skybox = a.resource;
                    scene.skyboxMip = 1;
                    scene.skyboxIntensity = (window.SH_CONFIG && SH_CONFIG.get)
                        ? SH_CONFIG.get('SCENE.skyboxIntensity', 1.0) : 1.0;
                    SHO_reapplySkyboxRotation(app);
                    app.__shSkyboxApplyDone = true;
                    app.__shSkyboxActive = true;
                    if (!app.__shSkyboxLightGuardLogged) {
                        app.__shSkyboxLightGuardLogged = true;
                        console.log('[SH_ENV] Light-Guard: leichte Skybox aktiv (' + (a.name || 'unbekannt') + ')');
                    }
                    return true;
                }
            } catch (eLight) {}
        }
        app.__shSkyboxApplyDone = true;
        app.__shSkyboxActive = false;
        SHO_applySafeClearColor(app);
        if (!app.__shSkyboxLightGuardLogged) {
            app.__shSkyboxLightGuardLogged = true;
            console.log('[SH_ENV] Light-Guard aktiv: keine leichte Skybox gefunden, clearColor-Fallback aktiv');
        }
        return false;
    }

    // Bereits abgeschlossen ohne Skybox: nicht weiter versuchen
    if (app.__shSkyboxApplyDone && !app.__shSkyboxActive) return false;

    var SKYBOX_CANDIDATES = SHO_resolveCubemapCandidateList('SCENE.lightGuardCubemapNames', ['sky_22_2k_cubemap']);

    function _activate(asset) {
        if (!asset || !asset.resource || !scene) return false;
        try {
            scene.skybox = asset.resource;
            scene.skyboxMip = 1;
            scene.skyboxIntensity = (window.SH_CONFIG && SH_CONFIG.get)
                ? SH_CONFIG.get('SCENE.skyboxIntensity', 1.12)
                : 1.12;
            SHO_reapplySkyboxRotation(app);
            app.__shSkyboxActive = true;
            app.__shSkyboxApplyDone = true;
            if (!app.__shSkyboxLogged) {
                app.__shSkyboxLogged = true;
                console.log('[SH_ENV] Skybox aktiv: ' + (asset.name || 'unbekannt'));
            }
            return true;
        } catch (eSet) {
            return false;
        }
    }

    var skybox = null;
    for (var i = 0; i < SKYBOX_CANDIDATES.length; i++) {
        var name = SKYBOX_CANDIDATES[i];
        try {
            skybox = app.assets.find(name, 'cubemap') || app.assets.find(name);
        } catch (eFind) {}
        if (skybox) break;
    }
    if (!skybox) {
        if (!app.__shSkyboxMiss) app.__shSkyboxMiss = 0;
        app.__shSkyboxMiss += 1;
        if (app.__shSkyboxMiss < 90) {
            return false;
        }
        if (!app.__shSkyboxMissingLogged) {
            app.__shSkyboxMissingLogged = true;
            console.warn('[SH_ENV] Skybox Asset nicht gefunden. Kandidaten: ' + SKYBOX_CANDIDATES.join(', '));
        }
        app.__shSkyboxApplyDone = true;
        app.__shSkyboxActive = false;
        return false;
    }
    app.__shSkyboxMiss = 0;
    if (_activate(skybox)) return true;

    try {
        if (!skybox.loading) app.assets.load(skybox);
        skybox.ready(function () {
            _activate(skybox);
        });
    } catch (eLoad) {}
    return false;
}

// ── PBR-ähnlicher Wiesenboden: Sand/Kies-Base, Gras-Patches, Steine (Texturen per Namenssuche) ──
function SHO_findTextureAllPartials(app, partials) {
    if (!app || !app.assets || !app.assets.list || !partials || !partials.length) return null;
    var pl = [];
    for (var p = 0; p < partials.length; p++) pl.push(String(partials[p] || '').toLowerCase());
    try {
        var all = app.assets.list();
        for (var i = 0; i < all.length; i++) {
            var it = all[i];
            if (!it || it.type !== 'texture') continue;
            var n = String(it.name || '').toLowerCase();
            var u = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
            var ok = true;
            for (var j = 0; j < pl.length; j++) {
                if (n.indexOf(pl[j]) < 0 && u.indexOf(pl[j]) < 0) { ok = false; break; }
            }
            if (ok) return it;
        }
    } catch (e) {}
    return null;
}
function SHO_findTextureAllPartialsNoExr(app, partials) {
    if (!app || !app.assets || !app.assets.list || !partials || !partials.length) return null;
    var pl = [];
    for (var p = 0; p < partials.length; p++) pl.push(String(partials[p] || '').toLowerCase());
    var hits = [];
    try {
        var all = app.assets.list();
        for (var i = 0; i < all.length; i++) {
            var it = all[i];
            if (!it || it.type !== 'texture') continue;
            var n = String(it.name || '').toLowerCase();
            var u = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
            var ok = true;
            for (var j = 0; j < pl.length; j++) {
                if (n.indexOf(pl[j]) < 0 && u.indexOf(pl[j]) < 0) { ok = false; break; }
            }
            if (ok) hits.push(it);
        }
    } catch (e0) {}
    for (var h = 0; h < hits.length; h++) {
        var url = (hits[h].file && hits[h].file.url) ? String(hits[h].file.url).toLowerCase() : '';
        if (url.indexOf('.exr') < 0) return hits[h];
    }
    return hits.length ? hits[0] : null;
}
/** render/model-Assets für Umgebungs-Steine (z. B. rock_moss_set_01-Meshes, nicht das große 4K-Container-GLB) */
function SHO_collectRockRenderAssets(app, gcfg) {
    var out = [];
    if (!app || !app.assets || !app.assets.list) return out;
    if (!gcfg) gcfg = {};
    var must = gcfg.rockMeshMatchPartials;
    if (!must || !must.length) must = ['rock_moss'];
    var excl = gcfg.rockMeshExcludeNameSubstrings;
    if (!excl || !excl.length) {
        excl = ['nor_gl', '_nor', 'rough', 'diff', 'cubemap', 'texture', 'material', 'sky', '.hdr'];
    }
    var seen = {};
    try {
        var all = app.assets.list();
        for (var i = 0; i < all.length; i++) {
            var a = all[i];
            if (!a) continue;
            if (a.type !== 'render' && a.type !== 'model') continue;
            var n = String(a.name || '').toLowerCase();
            var u = (a.file && a.file.url) ? String(a.file.url).toLowerCase() : '';
            if (n.indexOf('rock_moss_set_01_4k') >= 0 || n.indexOf('rock_moss_set_01_4k.fbx') >= 0) continue;
            var hit = false;
            for (var m = 0; m < must.length; m++) {
                var s = String(must[m] || '').toLowerCase();
                if (s && (n.indexOf(s) >= 0 || u.indexOf(s) >= 0)) { hit = true; break; }
            }
            if (!hit) continue;
            var bad = false;
            for (var e = 0; e < excl.length; e++) {
                var es = String(excl[e] || '').toLowerCase();
                if (es && n.indexOf(es) >= 0) { bad = true; break; }
            }
            if (bad) continue;
            if (a.id != null && seen['id' + a.id]) continue;
            if (a.id != null) seen['id' + a.id] = 1;
            out.push(a);
        }
    } catch (e0) {}
    return out;
}
/** XZ-Plätze in einem Ring (außerhalb rockHouseExclusion) mit Mindestabstand, gleichmäßig zufällig (Fläche) */
function SHO_generateRockPlacements(n, gcfg) {
    var out = [];
    if (n <= 0) return out;
    if (!gcfg) gcfg = {};
    var rEx = Number(gcfg.rockHouseExclusionRadius);
    if (!isFinite(rEx) || rEx < 0) rEx = 9.5;
    var rIn = Number(gcfg.rockPlaceMinRadius);
    if (!isFinite(rIn) || rIn < 0) rIn = rEx + 0.6;
    if (rIn < rEx) rIn = rEx + 0.4;
    var rOut = Number(gcfg.rockPlaceMaxRadius);
    if (!isFinite(rOut) || rOut <= rIn) rOut = 78;
    var minD = Number(gcfg.rockMinSpacing);
    if (!isFinite(minD) || minD < 0) minD = 0.8;
    var maxA = gcfg.rockPlacementMaxAttempts != null ? parseInt(String(gcfg.rockPlacementMaxAttempts), 10) : 90;
    if (maxA < 25) maxA = 25;
    var rIn2 = rIn * rIn;
    var rOut2 = rOut * rOut;
    var placed = [];
    var phase;
    for (var k = 0; k < n; k++) {
        var useMin = minD;
        var chosen = null;
        for (phase = 0; phase < 3 && !chosen; phase++) {
            if (phase === 1) useMin = minD * 0.45;
            if (phase === 2) useMin = 0.05;
            for (var att = 0; att < maxA; att++) {
                var ang = Math.random() * Math.PI * 2;
                var tR = Math.random();
                var rr = Math.sqrt(rIn2 + tR * (rOut2 - rIn2));
                var x = Math.cos(ang) * rr;
                var z = Math.sin(ang) * rr;
                if (rr < rEx) continue;
                var ok = true, pi;
                for (pi = 0; pi < placed.length; pi++) {
                    var dx = x - placed[pi].x, dz = z - placed[pi].z;
                    if (dx * dx + dz * dz < useMin * useMin) { ok = false; break; }
                }
                if (ok) { chosen = { x: x, z: z }; break; }
            }
        }
        if (chosen) {
            placed.push(chosen);
            out.push(chosen);
        }
    }
    return out;
}
function SHO_instantiateRockFromAsset(app, asset, onEnt) {
    if (!app || !asset) { if (onEnt) onEnt(null); return; }
    function tryInst() {
        try {
            if (!asset || !asset.resource) { if (onEnt) onEnt(null); return; }
            if (typeof asset.resource.instantiateRenderEntity !== 'function') { if (onEnt) onEnt(null); return; }
            var e = asset.resource.instantiateRenderEntity();
            if (onEnt) onEnt(e);
        } catch (ex) { if (onEnt) onEnt(null); }
    }
    if (asset.resource) {
        tryInst();
        return;
    }
    try {
        if (!asset.loading) app.assets.load(asset);
        if (typeof asset.ready === 'function') asset.ready(tryInst);
        else tryInst();
    } catch (ex2) { if (onEnt) onEnt(null); }
}
function SHO_bindTexWhenReady(app, texAsset, fn) {
    if (!texAsset || !fn) return;
    function go() { try { if (texAsset.resource) fn(texAsset.resource); } catch (e) {} }
    if (texAsset.resource) { go(); return; }
    try {
        if (!texAsset.loading) app.assets.load(texAsset);
        texAsset.ready(go);
    } catch (eL) {}
}

/**
 * Mischt zwei Diffuse-Texturen (pc.Texture) weich mit 2D-„Patch“-Rauschen → neues Albedo, gleiche UV-Fläche.
 * Fallback: null, wenn getSource() nicht gezeichnet werden kann (WebGL-Only-Source).
 */
function SHO_createGroundGrassEarthMixTexture(app, baseTex, secTex, gcfg) {
    if (!app || !app.graphicsDevice || !baseTex || !secTex) return null;
    if (!gcfg) gcfg = {};
    var W = gcfg.mixBakeResolution != null ? parseInt(String(gcfg.mixBakeResolution), 10) : 512;
    if (W < 256) W = 256;
    if (W > 2048) W = 2048;
    var H = W;
    var mixW = Number(gcfg.mixGrassWeight);
    if (!isFinite(mixW) || mixW < 0) mixW = 0.4;
    if (mixW > 1) mixW = 1;
    var patchS = Number(gcfg.mixPatchNoiseScale);
    if (!isFinite(patchS) || patchS <= 0) patchS = 2.5;
    var t0 = Number(gcfg.mixNoiseSeed);
    if (!isFinite(t0)) t0 = 0.4;
    var bSrc, sSrc;
    try {
        bSrc = baseTex.getSource();
        sSrc = secTex.getSource();
    } catch (eG) { return null; }
    if (!bSrc || !sSrc) return null;
    var c0 = document.createElement('canvas');
    var c1 = document.createElement('canvas');
    c0.width = c0.height = c1.width = c1.height = W;
    var g0, g1, idB, idS, idOut, i, j, idx, m, n, f, o, u, v, bpr, bpg, bpb, spr, spg, spb;
    try {
        g0 = c0.getContext('2d');
        g1 = c1.getContext('2d');
        g0.drawImage(bSrc, 0, 0, W, H);
        g1.drawImage(sSrc, 0, 0, W, H);
        idB = g0.getImageData(0, 0, W, H);
        idS = g1.getImageData(0, 0, W, H);
    } catch (eD) { return null; }
    if (!idB || !idS || idB.data.length !== idS.data.length) return null;
    idOut = g0.createImageData(W, H);
    for (j = 0; j < H; j++) {
        u = (H > 1) ? j / (H - 1) : 0;
        for (i = 0; i < W; i++) {
            v = (W > 1) ? i / (W - 1) : 0;
            n = 0;
            f = 1;
            for (o = 0; o < 4; o++) {
                var sc = patchS * (1 + o * 0.55);
                n += f * (0.5 + 0.5 * Math.sin((v * sc * 6.28) + t0 + o * 0.7) * (0.5 + 0.5 * Math.cos((u * sc * 1.7 * 6.28) * 0.5 - t0 * 0.4)));
                f *= 0.5;
            }
            n = n / 1.87;
            n = n * n * (3 - 2 * n);
            m = n * mixW;
            idx = (j * W + i) * 4;
            bpr = idB.data[idx];     bpg = idB.data[idx + 1];     bpb = idB.data[idx + 2];
            spr = idS.data[idx];     spg = idS.data[idx + 1];     spb = idS.data[idx + 2];
            idOut.data[idx]     = (bpr * (1 - m) + spr * m) | 0;
            idOut.data[idx + 1] = (bpg * (1 - m) + spg * m) | 0;
            idOut.data[idx + 2] = (bpb * (1 - m) + spb * m) | 0;
            idOut.data[idx + 3] = 255;
        }
    }
    var cOut = document.createElement('canvas');
    cOut.width = W; cOut.height = H;
    cOut.getContext('2d').putImageData(idOut, 0, 0);
    var newTex;
    try {
        var pxf = (typeof pc !== 'undefined' && pc.PIXELFORMAT_R8_G8_B8_A8 !== undefined) ? pc.PIXELFORMAT_R8_G8_B8_A8 : (pc.PIXELFORMAT_R8_G8_B8 != null ? pc.PIXELFORMAT_R8_G8_B8 : 0);
        newTex = new pc.Texture(app.graphicsDevice, { width: W, height: H, format: pxf, mipmaps: true });
        newTex.setSource(cOut);
        newTex.minFilter = pc.FILTER_LINEAR_MIPMAP_LINEAR;
        newTex.magFilter = pc.FILTER_LINEAR;
        if (newTex.addressU !== undefined) newTex.addressU = pc.ADDRESS_REPEAT;
        if (newTex.addressV !== undefined) newTex.addressV = pc.ADDRESS_REPEAT;
    } catch (eT) { return null; }
    return newTex;
}

/**
 * Eine Albedo-Textur mit grobflächiger Helligkeits-Variation baken (kein zweites Material nötig).
 * Nutzung: weniger homogener Erdboden auf der Drehscheibe. Fallback: null, wenn getSource() fehlt.
 */
function SHO_bakeAlbedoLowFreqVariation(app, baseTex, gcfg) {
    if (!app || !app.graphicsDevice || !baseTex) return null;
    if (!gcfg) gcfg = {};
    if (window.SH_TURNTABLE_SKIP_ALBEDO_BAKE === true) return null;
    var W = gcfg.turntableBakeRes != null ? parseInt(String(gcfg.turntableBakeRes), 10) : 768;
    if (W < 256) W = 256;
    if (W > 2048) W = 2048;
    var H = W;
    var str = Number(gcfg.lowFreqStr);
    if (!isFinite(str) || str < 0) str = 0.18;
    if (str > 0.42) str = 0.42;
    var t0 = Number(gcfg.seed);
    if (!isFinite(t0)) t0 = 0.36;
    var patchS = Number(gcfg.mixPatchNoiseScale);
    if (!isFinite(patchS) || patchS <= 0) patchS = 2.2;
    var bSrc;
    try {
        bSrc = baseTex.getSource();
    } catch (eG) { return null; }
    if (!bSrc) return null;
    var c0 = document.createElement('canvas');
    c0.width = c0.height = W;
    var g0, idB, idOut, i, j, idx, f, o, u, v, bpr, bpg, bpb, n;
    try {
        g0 = c0.getContext('2d');
        g0.drawImage(bSrc, 0, 0, W, H);
        idB = g0.getImageData(0, 0, W, H);
    } catch (eD) { return null; }
    if (!idB || !idB.data) return null;
    idOut = g0.createImageData(W, H);
    for (j = 0; j < H; j++) {
        u = (H > 1) ? j / (H - 1) : 0;
        for (i = 0; i < W; i++) {
            v = (W > 1) ? i / (W - 1) : 0;
            n = 0;
            f = 1;
            for (o = 0; o < 4; o++) {
                var sc = patchS * (1 + o * 0.55);
                n += f * (0.5 + 0.5 * Math.sin((v * sc * 6.28) + t0 + o * 0.7) * (0.5 + 0.5 * Math.cos((u * sc * 1.7 * 6.28) * 0.5 - t0 * 0.4)));
                f *= 0.5;
            }
            n = n / 1.87;
            n = n * n * (3 - 2 * n);
            var luma = 1 - str * 0.5 + str * n;
            var tR = 0.5 + 0.5 * Math.sin(v * 8.1 + t0);
            var tG = 0.5 + 0.5 * Math.cos(u * 7.3 - t0 * 0.5);
            var cVar = 1 + 0.045 * (tR * 0.6 + tG * 0.4 - 0.5);
            idx = (j * W + i) * 4;
            bpr = idB.data[idx];     bpg = idB.data[idx + 1];     bpb = idB.data[idx + 2];
            idOut.data[idx]     = Math.max(0, Math.min(255, (bpr * luma * cVar) | 0));
            idOut.data[idx + 1] = Math.max(0, Math.min(255, (bpg * luma * (1.0 + (cVar - 1) * 0.7)) | 0));
            idOut.data[idx + 2] = Math.max(0, Math.min(255, (bpb * luma * (1.0 + (1 - cVar) * 0.4)) | 0));
            idOut.data[idx + 3] = 255;
        }
    }
    var cOut = document.createElement('canvas');
    cOut.width = W; cOut.height = H;
    cOut.getContext('2d').putImageData(idOut, 0, 0);
    var newTex;
    try {
        var pxf = (typeof pc !== 'undefined' && pc.PIXELFORMAT_R8_G8_B8_A8 !== undefined) ? pc.PIXELFORMAT_R8_G8_B8_A8 : (pc.PIXELFORMAT_R8_G8_B8 != null ? pc.PIXELFORMAT_R8_G8_B8 : 0);
        newTex = new pc.Texture(app.graphicsDevice, { width: W, height: H, format: pxf, mipmaps: true });
        newTex.setSource(cOut);
        newTex.minFilter = pc.FILTER_LINEAR_MIPMAP_LINEAR;
        newTex.magFilter = pc.FILTER_LINEAR;
        if (newTex.addressU !== undefined) newTex.addressU = pc.ADDRESS_REPEAT;
        if (newTex.addressV !== undefined) newTex.addressV = pc.ADDRESS_REPEAT;
    } catch (eT) { return null; }
    return newTex;
}

function SHO_findMixSecondaryTexture(app, gcfg) {
    if (!gcfg) gcfg = {};
    var t = null;
    var chain = gcfg.mixSecondaryDiffuseFallbacks;
    if (chain && chain.length) {
        for (var c = 0; c < chain.length; c++) {
            var part = chain[c];
            if (!part) continue;
            var a = (typeof part === 'object' && part.length) ? SHO_findTextureAllPartials(app, part) : SHO_findTextureAllPartials(app, [String(part)]);
            if (a) return a;
        }
    }
    var p = gcfg.mixSecondaryDiffusePartials;
    if (p && p.length) {
        t = SHO_findTextureAllPartials(app, p);
        if (t) return t;
    }
    t = SHO_findTextureAllPartials(app, ['grass_bermuda_01', 'diff']);
    if (t) return t;
    t = SHO_findTextureAllPartials(app, ['Grass004', 'Color']);
    if (t) return t;
    t = SHO_findTextureAllPartials(app, ['grass', 'diff']);
    return t;
}

/** Y-Höhe [m] für prozedurales Hügelfeld (zentrum näher 0, Wellen nach außen) */
function SHO_terrainSampleHeight(x, z, gcfg) {
    if (!gcfg) gcfg = {};
    if (gcfg.useHillyTerrain === false) return 0;
    var amp = Number(gcfg.terrainHillAmplitude);
    if (!isFinite(amp)) amp = 0.45;
    var det = Number(gcfg.terrainDetailAmplitude);
    if (!isFinite(det)) det = 0.08;
    var fr = Number(gcfg.terrainHillFrequency);
    if (!isFinite(fr)) fr = 0.034;
    var fr2 = Number(gcfg.terrainDetailFrequency);
    if (!isFinite(fr2)) fr2 = 0.2;
    var r0 = Number(gcfg.terrainCenterFlatRadius);
    if (!isFinite(r0)) r0 = 9;
    var rr = Math.sqrt(x * x + z * z);
    var e1 = 1.0 - Math.exp(-(rr * rr) / (2.1 * r0 * r0));
    var e2 = Math.min(1, Math.max(0, (rr - r0 * 0.4) / (r0 * 2.2)));
    var w = 0.2 + 0.8 * Math.max(e1, 0.55 * e2);
    var h1 = Math.sin(x * fr) * Math.cos(z * fr * 0.88) * amp;
    var h2 = Math.sin(0.62 * x * fr2 + 0.41 * z * fr2) * det;
    var h3 = 0.45 * det * Math.sin(0.09 * (x * x + z * z) * 0.01);
    var h4 = 0.025 * (Math.sin(x * 0.48) * Math.sin(z * 0.37) + Math.cos(0.23 * x * z * 0.01));
    var h = (h1 + h2 + h3 + h4) * w;
    var minH = gcfg.terrainMinY;
    if (!isFinite(minH)) minH = 0;
    var maxH = Number(gcfg.terrainMaxY);
    if (!isFinite(maxH)) maxH = 0.8;
    if (h < minH) h = minH;
    if (h > maxH) h = maxH;
    return h;
}
window.SHO_terrainSampleHeight = SHO_terrainSampleHeight;

/**
 * Horizontaler Umkreis-Radius [m] der Haus-Fußfläche in XZ (von Grundriss-Mitte zu Ecke).
 * Drehscheibe / Wiese: nur ca. 25 % größer als dieser Radius — wirkt nicht wie Spielzeug-Unterlage.
 */
function SHO_houseFootprintRadiusXZ(k) {
    k = k || window.SHK || {};
    var totalW = (typeof k._totalW_ref === 'number') ? k._totalW_ref : 4.8;
    var endW = (typeof k._END_W_ref === 'number') ? k._END_W_ref : 0.3182;
    var zFront = (typeof k._zFront_ref === 'number') ? k._zFront_ref : endW;
    var zBack = (typeof k._zBack_ref === 'number') ? k._zBack_ref : (totalW - endW);
    var sideSpan = Math.max(0.6, (zBack + endW) - zFront);
    var halfW = totalW * 0.5;
    var halfD = sideSpan * 0.5;
    return Math.sqrt(halfW * halfW + halfD * halfD);
}
window.SHO_houseFootprintRadiusXZ = SHO_houseFootprintRadiusXZ;

/** Mittelpunkt + Radius — gleiche Geometrie wie Drehscheibe: freie Wiese ums Musterhaus. */
function SHO_wieseFitAroundHouse() {
    var k = window.SHK || {};
    var xOff = (typeof k._xOff_ref === 'number') ? k._xOff_ref : 0;
    var totalW = (typeof k._totalW_ref === 'number') ? k._totalW_ref : 4.8;
    var endW = (typeof k._END_W_ref === 'number') ? k._END_W_ref : 0.3182;
    var wcmMinX = (k._wcm_ref && typeof k._wcm_ref.minX === 'number') ? k._wcm_ref.minX : 0;
    var zFront = (typeof k._zFront_ref === 'number') ? k._zFront_ref : endW;
    var zBack = (typeof k._zBack_ref === 'number') ? k._zBack_ref : (totalW - endW);
    var sideSpan = Math.max(2.8, (zBack + endW) - zFront);
    var centerX = (xOff - wcmMinX) + (totalW * 0.5);
    var centerZ = zFront + (sideSpan * 0.5);
    var rHouse = SHO_houseFootprintRadiusXZ(k);
    var r = rHouse * 1.25;
    return { cx: centerX, cz: centerZ, r: Math.max(1.15, r) };
}

function SHO_findEnvGlbByPartials(app, partials) {
    if (!app || !app.assets) return null;
    var list = (partials && partials.length) ? partials : [];
    var order = ['template', 'container', 'model', 'modelsource'];
    try {
        var all = app.assets.list ? app.assets.list() : [];
        for (var oi = 0; oi < order.length; oi++) {
            var t = order[oi];
            for (var i = 0; i < all.length; i++) {
                var a = all[i];
                if (!a || a.type !== t) continue;
                var n = String(a.name || '').toLowerCase();
                var u = (a.file && a.file.url) ? String(a.file.url).toLowerCase() : '';
                for (var p = 0; p < list.length; p++) {
                    var f = String(list[p] || '').toLowerCase();
                    if (f && (n.indexOf(f) >= 0 || u.indexOf(f) >= 0)) return a;
                }
            }
        }
    } catch (e) {}
    return null;
}

function SHO_instantiateEnvGlbEntity(app, asset) {
    if (!asset) return null;
    try {
        if (!asset.resource) {
            try { if (!asset.loading) app.assets.load(asset); } catch (eL) {}
            return null;
        }
        if (asset.type === 'template' && asset.resource && typeof asset.resource.instantiate === 'function') {
            return asset.resource.instantiate();
        }
        if (asset.type === 'container' && asset.resource && asset.resource.instantiateRenderEntity) {
            return asset.resource.instantiateRenderEntity();
        }
        if (asset.type === 'model') {
            var e = new pc.Entity('SH_WIESE_PL');
            e.addComponent('model', { asset: asset });
            return e;
        }
        if (asset.type === 'modelsource') {
            var e2 = new pc.Entity('SH_WIESE_PL');
            e2.addComponent('model', { asset: asset });
            return e2;
        }
    } catch (e) {}
    return null;
}

/**
 * Wiese: realistic_grass, Sträucher, Foliage — Performance: wenige, größere Klumpen
 * (tausende GLB-Instanzen = sehr langsame Szene). Anpassen:
 *   window.SH_WIESE_USE_GLB_DECOR = true  viele 3D-GLB (langsam) — Default: false, Scheibe: Erd-Textur (ohne massenhafte GLB)
 *   window.SH_WIESE_LOD = 'low' | 'medium' | 'high'  (Default: medium)
 *   window.SH_WIESE_MAX_GRASS = 400  harte Obergrenze
 *   window.SH_WIESE_NO_DECOR_SHADOWS = true  (Default) entlastet den Schattenpass
 *   window.SH_WIESE_GRASS_SCALE = 0.10  Rasen-Höhe (rel. zum GLB; typ. 0.08–0.18, nicht 1.0!)
 * @param gcfg  optional, für hügeligen Boden
 */
function SHO_scatterWieseLowPolyPlants(app, parent, ents, gcfg) {
    if (!app || !parent || !pc) return [];
    var created = [];
    var fit = SHO_wieseFitAroundHouse();
    var cx = fit.cx, cz = fit.cz, rMax = fit.r * 0.86;
    var houseHalfW = ((window.SHK && window.SHK._totalW_ref) ? Number(window.SHK._totalW_ref) : 4.8) * 0.5;
    var houseHalfD = Math.max(1.8, ((window.SHK && window.SHK._zBack_ref) ? Number(window.SHK._zBack_ref) : 4.8) * 0.5);
    var rHouse = Math.max(houseHalfW, houseHalfD);
    var rMin = rHouse + 0.28;
    var assGrass = SHO_findEnvGlbByPartials(app, ['realistic_grass', 'realistic_grass.glb']);
    var assFoliage = SHO_findEnvGlbByPartials(app, ['low_poly_foliage_pack_01', 'low_poly_foliage_pack_01.glb']);
    var assShrub = SHO_findEnvGlbByPartials(app, ['low_poly_shrub', 'low_poly_shrub.glb']);
    if (!assGrass && !assFoliage && !assShrub) return created;

    var lod = (window.SH_WIESE_LOD != null) ? String(window.SH_WIESE_LOD).toLowerCase() : 'medium';
    if (lod !== 'low' && lod !== 'high') lod = 'medium';
    var maxGrass = (function () {
        if (Number(window.SH_WIESE_MAX_GRASS) > 0) return Math.min(4000, Math.floor(Number(window.SH_WIESE_MAX_GRASS)));
        if (lod === 'low') return 180;
        if (lod === 'high') return 900;
        return 450;
    }());
    var stepG = (function () {
        if (lod === 'low') return 1.05;
        if (lod === 'high') return 0.55;
        return 0.80;
    }());
    /** GLB „realistic_grass“ ist oft 1–3 m hoch bei scale 1 → für Rasen nur Bruchteil (sonst über Dach). */
    var grassHeightBase = (typeof window.SH_WIESE_GRASS_SCALE === 'number' && isFinite(window.SH_WIESE_GRASS_SCALE) && window.SH_WIESE_GRASS_SCALE > 0)
        ? window.SH_WIESE_GRASS_SCALE
        : 0.10;
    if (grassHeightBase > 0.45) grassHeightBase = 0.45;
    var noDecorShadows = window.SH_WIESE_NO_DECOR_SHADOWS !== false;
    function SHO_wieseShadowOff(ent) {
        if (!noDecorShadows || !ent) return;
        try {
            var rs = ent.findComponents('render');
            for (var ri = 0; ri < rs.length; ri++) { try { rs[ri].castShadows = false; } catch (e1) {} }
        } catch (e) {}
    }

    var seedH = 2147482649;
    function rnd() {
        seedH = (seedH * 48271) % 2147483647;
        return (seedH & 0xfffffff) / 0xfffffff;
    }
    function hash2(x, z) {
        var ix = (x * 19.19 + z * 37.37);
        var n = (Math.sin(ix) * 43758.5453 + Math.sin(x * 0.73 + z * 0.29) * 19937.1) * 0.5;
        return n - Math.floor(n);
    }
    /** ~20 % Lücken im Gras */
    function isBareSoil(wx, wz) {
        var a = hash2(wx * 0.42, wz * 0.38);
        var b = hash2(wx * 0.11 + 2.1, wz * 0.13 + 1.7);
        return (a * 0.62 + b * 0.38) < 0.20;
    }

    function yAt(wx, wz) {
        if (gcfg) return SHO_terrainSampleHeight(wx, wz, gcfg) + 0.02;
        return 0.02;
    }
    function inRing(x, z) {
        var dx = x - cx, dz = z - cz;
        var d = Math.sqrt(dx * dx + dz * dz);
        return d >= rMin && d <= rMax;
    }

    var nPlaced = 0;

    // 0) Gras: Raster-Abstand bleibt (stepG); Höhe nur über grassHeightBase — kein scaleMul (der machte 2 m „Wald“)
    if (assGrass) {
        var halfG = Math.ceil(rMax / stepG) + 2;
        var rowH = stepG * 0.88;
        grass: for (var gj = -halfG; gj <= halfG; gj++) {
            var rowOff = ((gj & 1) * 0.5) * stepG;
            for (var gi = -halfG; gi <= halfG; gi++) {
                if (nPlaced >= maxGrass) break grass;
                var jxa = (rnd() - 0.5) * 0.1;
                var jza = (rnd() - 0.5) * 0.1;
                var jrot = (rnd() - 0.5) * 16;
                var gx = cx + gi * stepG + rowOff + jxa;
                var gz = cz + gj * rowH + jza;
                if (!inRing(gx, gz)) continue;
                if (isBareSoil(gx, gz)) continue;
                var eg = SHO_instantiateEnvGlbEntity(app, assGrass);
                if (!eg) continue;
                var varG = 0.85 + hash2(gx * 1.1, gz * 1.1) * 0.28 + (rnd() - 0.5) * 0.06;
                var scaleG = grassHeightBase * varG;
                if (scaleG > grassHeightBase * 1.4) scaleG = grassHeightBase * 1.4;
                eg.setPosition(gx, yAt(gx, gz), gz);
                eg.setEulerAngles(-90, ((gi * 47 + gj * 23) % 360 + 360) % 360 + jrot, 0);
                eg.setLocalScale(scaleG, scaleG, scaleG);
                eg.name = 'SH_WIESE_G_' + gi + '_' + gj;
                SHO_wieseShadowOff(eg);
                parent.addChild(eg);
                created.push(eg);
                if (ents) ents.push(eg);
                nPlaced++;
            }
        }
    }

    // 1) Sträucher: gröber, zusätzlich ausdünnen
    if (assShrub) {
        var stepS = lod === 'low' ? 2.0 : 1.65;
        var sparsity = lod === 'low' ? 0.58 : 0.48;
        var halfS = Math.ceil(rMax / stepS) + 1;
        for (var si = -halfS; si <= halfS; si++) {
            for (var sj = -halfS; sj <= halfS; sj++) {
                if (hash2(si * 2.1 + 3.2, sj * 1.7) > sparsity) continue;
                var sx = cx + si * stepS + (rnd() - 0.5) * 0.3;
                var sz = cz + sj * stepS + (rnd() - 0.5) * 0.3;
                if (!inRing(sx, sz)) continue;
                if (isBareSoil(sx, sz) && hash2(sx, sz) > 0.55) continue;
                var es = SHO_instantiateEnvGlbEntity(app, assShrub);
                if (!es) continue;
                es.setPosition(sx, yAt(sx, sz), sz);
                es.setEulerAngles(-90, Math.floor(rnd() * 360), 0);
                var ss = (0.6 + rnd() * 0.18) * (lod === 'low' ? 1.15 : 1.0);
                es.setLocalScale(ss, ss, ss);
                es.name = 'SH_WIESE_S_' + si + '_' + sj;
                SHO_wieseShadowOff(es);
                parent.addChild(es);
                created.push(es);
                if (ents) ents.push(es);
            }
        }
    }

    // 2) Foliage-Inseln: gröberes Raster, weniger Inseln
    if (assFoliage) {
        var ringW = rMax - rMin;
        var nIsl = assGrass
            ? (lod === 'low' ? 2 : 3)
            : Math.max(4, Math.min(8, Math.floor(3 + ringW * 0.9)));
        if (lod === 'high' && assGrass) nIsl = Math.max(3, Math.min(6, Math.floor(2.2 + ringW * 0.45)));
        var seed = 7919;
        function rnd2() {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return (seed & 0xffffffff) / 0x100000000;
        }
        var islandStep = lod === 'low' ? 0.34 : 0.30;
        var islandRad = lod === 'low' ? 0.42 : 0.48;
        var capF = lod === 'low' ? 45 : 90;
        var nF = 0;
        isl: for (var isl = 0; isl < nIsl; isl++) {
            var baseAng = (isl + 0.37) / nIsl * Math.PI * 2 + rnd2() * 0.4;
            var radT = rMin + (0.38 + rnd2() * 0.55) * ringW;
            var icx = cx + Math.cos(baseAng) * radT;
            var icz = cz + Math.sin(baseAng) * radT;
            if (!inRing(icx, icz)) {
                icx = cx + Math.cos(baseAng) * ((rMin + rMax) * 0.5);
                icz = cz + Math.sin(baseAng) * ((rMin + rMax) * 0.5);
            }
            for (var ox = -islandRad; ox <= islandRad + 1e-6; ox += islandStep) {
                for (var oz = -islandRad; oz <= islandRad + 1e-6; oz += islandStep) {
                    if (nF >= capF) break isl;
                    if (ox * ox + oz * oz > islandRad * islandRad) continue;
                    var jx = (rnd2() - 0.5) * 0.07;
                    var jz = (rnd2() - 0.5) * 0.07;
                    var fx = icx + ox + jx;
                    var fz = icz + oz + jz;
                    if (!inRing(fx, fz)) continue;
                    var ef = SHO_instantiateEnvGlbEntity(app, assFoliage);
                    if (!ef) continue;
                    ef.setPosition(fx, yAt(fx, fz), fz);
                    ef.setEulerAngles(-90, Math.floor(rnd2() * 360), 0);
                    var fs = 0.4 + rnd2() * 0.14;
                    ef.setLocalScale(fs, fs, fs);
                    ef.name = 'SH_WIESE_F_' + isl + '_' + Math.round(ox * 50) + '_' + Math.round(oz * 50);
                    SHO_wieseShadowOff(ef);
                    parent.addChild(ef);
                    created.push(ef);
                    if (ents) ents.push(ef);
                    nF++;
                }
            }
        }
    }

    if (!app.__shWiesePerfLogged) {
        app.__shWiesePerfLogged = true;
        console.log('[SH_ENV] Wiese-Deko: lod=' + lod + ', Gras max ' + maxGrass + ' (stepG=' + stepG + 'm), decor shadows off: ' + noDecorShadows);
    }
    return created;
}

function SHO_createHillyGroundEntity(app, groundMat, gcfg) {
    var g = gcfg || {};
    var W = Number(g.terrainWidth);
    var L = Number(g.terrainLength);
    if (!isFinite(W) || W <= 0) W = 300;
    if (!isFinite(L) || L <= 0) L = 300;
    var seg = parseInt(String(g.terrainSegments != null ? g.terrainSegments : 64), 10);
    if (seg < 10) seg = 10;
    if (seg > 120) seg = 120;
    var nx = seg + 1;
    var nz = seg + 1;
    var nVert = nx * nz;
    var pos = new Float32Array(nVert * 3);
    var nor = new Float32Array(nVert * 3);
    var uvs = new Float32Array(nVert * 2);
    var ex = W / seg;
    var ez = L / seg;
    var i, j, k, x, y, z, t;
    for (j = 0; j < nz; j++) {
        for (i = 0; i < nx; i++) {
            x = -W * 0.5 + (i / seg) * W;
            z = -L * 0.5 + (j / seg) * L;
            y = SHO_terrainSampleHeight(x, z, g);
            k = (j * nx + i) * 3;
            pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
            t = j * nx + i;
            uvs[t * 2] = i / seg;
            uvs[t * 2 + 1] = 1.0 - j / seg;
        }
    }
    for (j = 0; j < nz; j++) {
        for (i = 0; i < nx; i++) {
            x = -W * 0.5 + (i / seg) * W;
            z = -L * 0.5 + (j / seg) * L;
            var hxp = SHO_terrainSampleHeight(x + ex, z, g);
            var hxm = SHO_terrainSampleHeight(x - ex, z, g);
            var hzp = SHO_terrainSampleHeight(x, z + ez, g);
            var hzm = SHO_terrainSampleHeight(x, z - ez, g);
            var dHdx = (hxp - hxm) / (2 * ex);
            var dHdz = (hzp - hzm) / (2 * ez);
            var nx_ = -dHdx;
            var ny_ = 1;
            var nz_ = -dHdz;
            var ln = Math.sqrt(nx_ * nx_ + ny_ * ny_ + nz_ * nz_) || 1;
            k = (j * nx + i) * 3;
            nor[k] = nx_ / ln; nor[k + 1] = ny_ / ln; nor[k + 2] = nz_ / ln;
        }
    }
    var nIdx = seg * seg * 6;
    if (nVert >= 65536) { console.warn('[SH_ENV] Terrain zu dicht — max 256 Segmente'); return null; }
    var ind = new Uint16Array(nIdx);
    var q = 0;
    for (j = 0; j < seg; j++) {
        for (i = 0; i < seg; i++) {
            var v00 = j * nx + i;
            var v10 = j * nx + i + 1;
            var v01 = (j + 1) * nx + i;
            var v11 = (j + 1) * nx + i + 1;
            ind[q++] = v00; ind[q++] = v01; ind[q++] = v10;
            ind[q++] = v10; ind[q++] = v01; ind[q++] = v11;
        }
    }
    var mesh = new pc.Mesh(app.graphicsDevice);
    try {
        mesh.setPositions(pos);
        mesh.setNormals(nor);
        if (typeof mesh.setUvs === 'function') mesh.setUvs(0, uvs);
        mesh.setIndices(ind);
    } catch (eM) {
        console.warn('[SH_ENV] Terrain-Mesh-API', eM);
        return null;
    }
    try {
        if (typeof pc !== 'undefined' && pc.PRIMITIVE_TRIANGLES !== undefined) mesh.update(pc.PRIMITIVE_TRIANGLES);
        else mesh.update();
    } catch (eU) { try { mesh.update(); } catch (e2) {} }
    var mi = new pc.MeshInstance(mesh, groundMat);
    var ent = new pc.Entity('SH_REALISTIC_GROUND');
    ent.addComponent('render', { meshInstances: [mi] });
    try {
        if (ent.render) {
            ent.render.castShadows = false;
            ent.render.receiveShadows = true;
        }
    } catch (eR) {}
    ent.setPosition(0, 0, 0);
    if (!app.__shTerrainLogged) {
        app.__shTerrainLogged = true;
        console.log('[SH_ENV] Hügelland-Mesh: ' + seg + '×' + seg + ' Zellen, ' + nVert + ' Vertices');
    }
    return ent;
}
function SHO_applyPhotorealGroundKit(app, meadowRoot, ents, gcfg) {
    if (!gcfg) gcfg = {};
    var baseT = Number(gcfg.baseTiling) > 0 ? Number(gcfg.baseTiling) : 20;
    var gT = Number(gcfg.grassTiling) > 0 ? Number(gcfg.grassTiling) : 4.5;
    var gSc = Number(gcfg.grassPatchScale) > 0 ? Number(gcfg.grassPatchScale) : 24;
    var nGrass = gcfg.grassPatchCount != null ? parseInt(String(gcfg.grassPatchCount), 10) : 0;
    if (nGrass < 0) nGrass = 0;
    var nRock = gcfg.rockCount != null ? parseInt(String(gcfg.rockCount), 10) : 5;
    var rMin = Number(gcfg.rockScaleMin) > 0 ? Number(gcfg.rockScaleMin) : 0.32;
    var rMax = Number(gcfg.rockScaleMax) > rMin ? Number(gcfg.rockScaleMax) : 0.78;
    var baseBump = Number(gcfg.baseBumpiness);
    if (!isFinite(baseBump)) baseBump = 0.22;
    var rockBump = Number(gcfg.rockNormalBump);
    if (!isFinite(rockBump)) rockBump = 0.32;

    var groundMat = new pc.StandardMaterial();
    groundMat.diffuse = new pc.Color(0.42, 0.40, 0.35);
    groundMat.specular = new pc.Color(0.05, 0.05, 0.05);
    groundMat.shininess = 18;
    try {
        groundMat.useMetalness = false;
        groundMat.metalness = 0;
        if ('gloss' in groundMat) groundMat.gloss = 0.22;
    } catch (e0) {}
    try { groundMat.emissive = new pc.Color(0, 0, 0); } catch (e1) {}
    var diffA = SHO_findTextureAllPartials(app, gcfg.baseDiffusePartials || ['gravelly_sand', 'diff']);
    if (!diffA) diffA = SHO_findTextureAllPartials(app, gcfg.backupBasePartials || ['gravel_concrete', 'diff']);
    var normA = SHO_findTextureAllPartialsNoExr(app, gcfg.baseNormalPartials);
    if (!normA) normA = SHO_findTextureAllPartials(app, gcfg.baseNormalPartials);
    var roughA = SHO_findTextureAllPartialsNoExr(app, gcfg.baseRoughPartials);
    if (!roughA) roughA = SHO_findTextureAllPartials(app, gcfg.baseRoughPartials);
    var doMix = gcfg.mixGrassEarth === true;
    if (doMix) {
        var mxW = Number(gcfg.mixGrassWeight);
        if (!isFinite(mxW) || mxW <= 0) doMix = false;
    }
    var diffB = (doMix && diffA) ? SHO_findMixSecondaryTexture(app, gcfg) : null;
    if (doMix && diffB && diffA && (diffA === diffB || (diffA.id != null && diffA.id === diffB.id))) {
        if (!app.__shGroundMixSameTex) {
            app.__shGroundMixSameTex = true;
            console.warn('[SH_ENV] mixGrassEarth: gleiche Textur wie Basis — Mischung deaktiviert');
        }
        doMix = false;
        diffB = null;
    }
    if (doMix && !diffB) {
        if (!app.__shGroundMixWarn) {
            app.__shGroundMixWarn = true;
            console.warn('[SH_ENV] mixGrassEarth: keine zweite Textur (Gras) — nur Basisboden');
        }
        doMix = false;
    }
    if (doMix) {
        if (!app.__shGroundMixLogged) {
            app.__shGroundMixLogged = true;
            console.log('[SH_ENV] Boden: Mischung Erde/Gras (gebacken @ ' + (gcfg.mixBakeResolution || 512) + 'px)');
        }
    }

    function _applyPbrToMat(mat) {
        if (doMix && diffA && diffB) {
            SHO_bindTexWhenReady(app, diffA, function (resA) {
                SHO_bindTexWhenReady(app, diffB, function (resB) {
                    var blended = SHO_createGroundGrassEarthMixTexture(app, resA, resB, gcfg);
                    try {
                        if (blended) {
                            mat.diffuseMap = blended;
                        } else {
                            mat.diffuseMap = resA;
                        }
                        mat.diffuseMapTiling = new pc.Vec2(baseT, baseT);
                    } catch (e) {}
                    try { if (mat.update) mat.update(); } catch (e2) {}
                });
            });
        } else {
            SHO_bindTexWhenReady(app, diffA, function (res) {
                try {
                    mat.diffuseMap = res;
                    mat.diffuseMapTiling = new pc.Vec2(baseT, baseT);
                } catch (e) {}
                try { if (mat.update) mat.update(); } catch (e2) {}
            });
        }
        if (normA) {
            SHO_bindTexWhenReady(app, normA, function (res) {
                try {
                    mat.normalMap = res;
                    mat.bumpiness = baseBump;
                    if (mat.normalMapTiling) mat.normalMapTiling = new pc.Vec2(baseT, baseT);
                } catch (e) {}
                try { if (mat.update) mat.update(); } catch (e2) {}
            });
        }
        if (roughA && gcfg.applyRoughToGroundGloss === true) {
            SHO_bindTexWhenReady(app, roughA, function (res) {
                try {
                    if ('glossMap' in mat) { mat.glossMap = res; }
                    if ('specularMap' in mat) { mat.specularMap = res; }
                    mat.shininess = 22;
                } catch (e) {}
                try { if (mat.update) mat.update(); } catch (e2) {}
            });
        }
    }
    if (!diffA) {
        groundMat.update();
    } else {
        _applyPbrToMat(groundMat);
    }
    try { if (groundMat.update) groundMat.update(); } catch (eU) {}
    var landscapeGround = null;
    if (gcfg.useHillyTerrain !== false) {
        try { landscapeGround = SHO_createHillyGroundEntity(app, groundMat, gcfg); } catch (eH) { landscapeGround = null; }
    }
    if (!landscapeGround) {
        landscapeGround = new pc.Entity('SH_REALISTIC_GROUND');
        landscapeGround.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: true });
        landscapeGround.setLocalScale(300, 1, 300);
        landscapeGround.setPosition(0, 0, 0);
        try { landscapeGround.render.meshInstances[0].material = groundMat; } catch (ePl) {}
    }
    meadowRoot.addChild(landscapeGround);
    ents.push(landscapeGround);

    // Zusätzliche Grasebenen: nur bei grassPatchCount > 0. Cutout-Texturen (z. B. Bermuda) + Normals
    // führen leicht zu Z-Fighting/Schimmer — Standard: 0, nur volle Boden-Fläche oben.
    if (nGrass > 0) {
        var grassDiff = SHO_findTextureAllPartials(app, gcfg.grassDiffusePartials || ['grass_bermuda', 'diff']);
        var grassNorm = (gcfg.grassUseNormalmap !== true) ? null : (SHO_findTextureAllPartialsNoExr(app, gcfg.grassNormalPartials) || SHO_findTextureAllPartials(app, gcfg.grassNormalPartials));
        var yLift = (Number(gcfg.grassHeightAboveBase) > 0) ? Number(gcfg.grassHeightAboveBase) : 0.05;
        for (var gi = 0; gi < nGrass; gi++) {
            var gEnt = new pc.Entity('SH_GROUND_GRASS_' + gi);
            gEnt.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: true });
            gEnt.setLocalScale(gSc, 1, gSc);
            var gx = (gi % 2 === 0 ? 1 : -1) * (1.2 + (gi * 0.7));
            var gz = (gi < 2 ? 0.5 : -0.3) * (2 + gi) + 1.5;
            gEnt.setPosition(gx, SHO_terrainSampleHeight(gx, gz, gcfg) + yLift, gz);
            var gm = new pc.StandardMaterial();
            gm.diffuse = new pc.Color(0.32, 0.38, 0.2);
            gm.specular = new pc.Color(0, 0, 0);
            gm.shininess = 4;
            try { gm.useMetalness = false; } catch (e) {}
            if (grassDiff) {
                SHO_bindTexWhenReady(app, grassDiff, function (res) {
                    try {
                        gm.diffuseMap = res;
                        gm.diffuse = new pc.Color(1, 1, 1);
                        gm.diffuseMapTiling = new pc.Vec2(gT, gT);
                    } catch (e) {}
                    try { if (gm.update) gm.update(); } catch (e2) {}
                });
            }
            if (grassNorm) {
                SHO_bindTexWhenReady(app, grassNorm, function (res) {
                    try {
                        gm.normalMap = res;
                        gm.bumpiness = 0.12;
                        if (gm.normalMapTiling) gm.normalMapTiling = new pc.Vec2(gT, gT);
                    } catch (e) {}
                    try { if (gm.update) gm.update(); } catch (e2) {}
                });
            }
            if (gm.update) gm.update();
            gEnt.render.meshInstances[0].material = gm;
            meadowRoot.addChild(gEnt);
            ents.push(gEnt);
        }
    }

    if (nRock > 0) {
        var rockPlacements = SHO_generateRockPlacements(nRock, gcfg);
        var useMeshRocks = gcfg.rockUseProjectMeshRocks !== false;
        var rockPool = useMeshRocks ? SHO_collectRockRenderAssets(app, gcfg) : [];
        if (useMeshRocks && rockPool.length && rockPlacements.length) {
            if (!app.__shRockMeshLogged) {
                app.__shRockMeshLogged = true;
                console.log('[SH_ENV] Steine: 3D-Meshes aus Projekt (Pool ' + rockPool.length + ', ' + rockPlacements.length + ' Plätze)');
            }
            var yLiftRock = Number(gcfg.rockMeshBaseLift);
            if (!isFinite(yLiftRock)) yLiftRock = 0.05;
            for (var rj = 0; rj < rockPlacements.length; rj++) {
                (function (rIdx, pl) {
                    var ass = rockPool[rIdx % rockPool.length];
                    SHO_instantiateRockFromAsset(app, ass, function (rk) {
                        if (!rk) return;
                        rk.name = 'SH_GROUND_ROCK_' + rIdx;
                        var wxr = pl.x;
                        var wzr = pl.z;
                        var s = rMin + Math.random() * (rMax - rMin);
                        var th = SHO_terrainSampleHeight(wxr, wzr, gcfg);
                        rk.setPosition(wxr, th + yLiftRock, wzr);
                        rk.setEulerAngles(
                            (Math.random() - 0.5) * 14,
                            Math.random() * 360,
                            (Math.random() - 0.5) * 10
                        );
                        rk.setLocalScale(s, s, s);
                        try {
                            rk.findComponents('render').forEach(function (rc) {
                                rc.castShadows = true;
                                rc.receiveShadows = true;
                            });
                        } catch (eRk) {}
                        meadowRoot.addChild(rk);
                        ents.push(rk);
                    });
                })(rj, rockPlacements[rj]);
            }
        } else if (gcfg.rockDiffusePartials && rockPlacements.length) {
            if (useMeshRocks && !rockPool.length && !app.__shRockMeshFallbackLogged) {
                app.__shRockMeshFallbackLogged = true;
                console.warn('[SH_ENV] Keine rock_moss Render-Assets gefunden — Fallback Kugeln+PBR (Prüfe rockMeshMatchPartials / Asset-Namen).');
            }
            var rDiff = SHO_findTextureAllPartials(app, gcfg.rockDiffusePartials);
            var rNorm = SHO_findTextureAllPartialsNoExr(app, gcfg.rockNormalPartials);
            if (!rNorm) rNorm = SHO_findTextureAllPartials(app, gcfg.rockNormalPartials);
            var rRough = SHO_findTextureAllPartialsNoExr(app, gcfg.rockRoughPartials);
            for (var ri = 0; ri < rockPlacements.length; ri++) {
                var rk2 = new pc.Entity('SH_GROUND_ROCK_' + ri);
                rk2.addComponent('render', { type: 'sphere', castShadows: true, receiveShadows: true });
                var s2 = rMin + Math.random() * (rMax - rMin);
                rk2.setLocalScale(s2, s2 * 0.62, s2);
                var pl2 = rockPlacements[ri];
                var wx2 = pl2.x;
                var wz2 = pl2.z;
                rk2.setPosition(wx2, SHO_terrainSampleHeight(wx2, wz2, gcfg) + 0.1 * s2, wz2);
                var rm = new pc.StandardMaterial();
                rm.diffuse = new pc.Color(0.4, 0.38, 0.35);
                rm.specular = new pc.Color(0.06, 0.06, 0.06);
                rm.shininess = 12;
                try { if ('gloss' in rm) rm.gloss = 0.2; } catch (e) {}
                if (rDiff) {
                    SHO_bindTexWhenReady(app, rDiff, function (res) {
                        try {
                            rm.diffuseMap = res;
                            rm.diffuse = new pc.Color(1, 1, 1);
                            rm.diffuseMapTiling = new pc.Vec2(1.1, 1.1);
                        } catch (e) {}
                        try { if (rm.update) rm.update(); } catch (e2) {}
                    });
                }
                if (rNorm) {
                    SHO_bindTexWhenReady(app, rNorm, function (res) {
                        try { rm.normalMap = res; rm.bumpiness = rockBump; } catch (e) {}
                        try { if (rm.update) rm.update(); } catch (e2) {}
                    });
                }
                if (rRough) {
                    SHO_bindTexWhenReady(app, rRough, function (res) {
                        try { if ('glossMap' in rm) rm.glossMap = res; } catch (e) {}
                        try { if (rm.update) rm.update(); } catch (e2) {}
                    });
                }
                if (rm.update) rm.update();
                rk2.render.meshInstances[0].material = rm;
                meadowRoot.addChild(rk2);
                ents.push(rk2);
            }
        }
    }
    if (!app.__shGroundPbrLogged) {
        app.__shGroundPbrLogged = true;
        console.log('[SH_ENV] Fotorealistischer Boden: ' + (nGrass > 0 ? 'Base+Gras-Patches' : 'nur Base') + ' + Steine | grassPatchCount=' + nGrass);
    }
    try {
        if (window.SH_ENV_AUTO_SCATTER !== false && window.SH_WIESE_USE_GLB_DECOR === true) {
            SHO_scatterWieseLowPolyPlants(app, meadowRoot, ents, gcfg);
        }
    } catch (eWiese) {
        console.warn('[SH_ENV] Wiesenpflanzen (GLB) fehlgeschlagen', eWiese);
    }
}

function SHO_buildMeadow(app){
    if(!app) return;
    if(window._shoMeadow) return;
    SHO_ensureSceneRoots(app);
    var ents = [];
    if (window.SH_SHOW_GROUND === undefined) window.SH_SHOW_GROUND = true;
    try {
        var oldGround = app.root.findByName('meadow-gnd');
        if (oldGround) oldGround.enabled = false;
        var oldGravel = app.root.findByName('meadow-gravel');
        if (oldGravel) oldGravel.enabled = false;
        var oldRealGround = app.root.findByName('sh-real-ground');
        if (oldRealGround) oldRealGround.enabled = false;
        var oldShadowCatch = app.root.findByName('sh-shadow-catcher');
        if (oldShadowCatch) oldShadowCatch.enabled = false;
        var oldHousePad = app.root.findByName('SH_HOUSE_PAD');
        if (oldHousePad) oldHousePad.enabled = false;
        var oldPlatform = app.root.findByName('platform');
        if (oldPlatform) oldPlatform.enabled = false;
        var oldGroundLegacy = app.root.findByName('ground_old');
        if (oldGroundLegacy) oldGroundLegacy.enabled = false;
    } catch (eOld) {}
    if (!app.__shDummyGroundRemovedLogged) {
        app.__shDummyGroundRemovedLogged = true;
        console.log('[SH_ENV] Dummy Boden entfernt');
    }
    // Skybox/Landschaft explizit aktiv halten.
    try {
        SHO_applyPreferredSkybox(app);
    } catch (eSky) {}
    SHO_applySafeClearColor(app);
    if (window.SH_SHOW_GROUND === false) {
        if (!app.__shGroundDisabledLogged) {
            app.__shGroundDisabledLogged = true;
            console.log('[SH_ENV] Brauner Boden deaktiviert');
        }
        window._shoMeadow = { ents: ents, app: app, mode: 'ground-disabled' };
        SHO_refreshVisualAfterEnvironment(app);
        return;
    }

    function _buildFallbackTurntable(root) {
        if (!root || !app || !pc) return [];
        var made = [];

        function _findTexByPreferredNames(preferredNames, fallbackKeywords) {
            try {
                var all = app.assets && app.assets.list ? app.assets.list() : [];
                var i, a, n, u, p, k;

                // 1) Exakte/nahe Treffer auf bevorzugte Asset-Namen
                for (p = 0; p < (preferredNames || []).length; p++) {
                    var pref = String(preferredNames[p] || '').toLowerCase();
                    if (!pref) continue;
                    for (i = 0; i < all.length; i++) {
                        a = all[i];
                        if (!a || a.type !== 'texture') continue;
                        n = String(a.name || '').toLowerCase();
                        u = (a.file && a.file.url) ? String(a.file.url).toLowerCase() : '';
                        if (n === pref || n.indexOf(pref) >= 0 || u.indexOf(pref) >= 0) return a;
                    }
                }

                // 2) Fallback auf Keywords
                for (var i = 0; i < all.length; i++) {
                    a = all[i];
                    if (!a || a.type !== 'texture') continue;
                    n = String(a.name || '').toLowerCase();
                    u = (a.file && a.file.url) ? String(a.file.url).toLowerCase() : '';
                    for (k = 0; k < (fallbackKeywords || []).length; k++) {
                        var kw = String(fallbackKeywords[k] || '').toLowerCase();
                        if (!kw) continue;
                        if (n.indexOf(kw) >= 0 || u.indexOf(kw) >= 0) return a;
                    }
                }
            } catch (e0) {}
            return null;
        }
        function _bindTexture(mat, texAsset, tiling) {
            if (!mat || !texAsset) return;
            function _apply() {
                try {
                    if (!texAsset.resource) return;
                    mat.diffuseMap = texAsset.resource;
                    mat.diffuse = new pc.Color(1, 1, 1);
                    mat.diffuseMapTiling = new pc.Vec2(tiling, tiling);
                    mat.update();
                } catch (eTex) {}
            }
            try {
                if (texAsset.resource) _apply();
                else {
                    if (!texAsset.loading) app.assets.load(texAsset);
                    texAsset.ready(_apply);
                }
            } catch (eLoad) {}
        }
        function _bindPbrMaps(mat, normalAsset, roughAsset, tilingNormal, tilingRough) {
            if (!mat) return;
            var tN = tilingNormal;
            var tR = (tilingRough !== undefined && tilingRough !== null) ? tilingRough : tilingNormal;
            function _applyNormal(a) {
                try {
                    if (!a || !a.resource) return;
                    mat.normalMap = a.resource;
                    // Ruhiger Boden beim Drehen: schwache Normalmap verhindert Flimmern/Shimmering.
                    mat.bumpiness = (typeof window.SH_GROUND_BUMPINESS === 'number') ? window.SH_GROUND_BUMPINESS : 0.18;
                    mat.normalMapTiling = new pc.Vec2(tN, tN);
                    mat.update();
                } catch (eN) {}
            }
            function _applyRough(a) {
                try {
                    if (!a || !a.resource) return;
                    if ('glossMap' in mat) {
                        mat.glossMap = a.resource;
                        mat.glossMapTiling = new pc.Vec2(tR, tR);
                        mat.gloss = 0.12;
                    }
                    mat.update();
                } catch (eR) {}
            }
            try {
                if (normalAsset) {
                    if (normalAsset.resource) _applyNormal(normalAsset);
                    else { if (!normalAsset.loading) app.assets.load(normalAsset); normalAsset.ready(function(){ _applyNormal(normalAsset); }); }
                }
                if (roughAsset) {
                    if (roughAsset.resource) _applyRough(roughAsset);
                    else { if (!roughAsset.loading) app.assets.load(roughAsset); roughAsset.ready(function(){ _applyRough(roughAsset); }); }
                }
            } catch (eMaps) {}
        }
        function _removeLegacyPadsAndPlates() {
            var names = [
                'SH_HOUSE_PAD', 'sh-shadow-catcher', 'platform', 'ground_old',
                'house-pad', 'housepad', 'milchglas', 'glass-plate', 'glass_plate',
                'start-pad', 'start-marker', 'start-square', 'placeholder-pad'
            ];
            try {
                for (var i = 0; i < names.length; i++) {
                    var n = names[i];
                    var e = app.root.findByName(n);
                    if (e) { try { e.destroy(); } catch (d) { e.enabled = false; } }
                }
            } catch (eRm) {}

            // Fallback: gelegentlich liegt ein kleines weißes Quadrat aus der Szene am Startpunkt.
            // Wir erkennen und entfernen flache, sehr helle Marker in Bodennähe
            // sowohl für 'render' als auch für 'model' Komponenten.
            try {
                function _removeWhiteFlatCandidates(comps, meshGetter) {
                    for (var r = 0; r < comps.length; r++) {
                        var comp = comps[r];
                        var ent = comp && comp.entity;
                        if (!ent || !ent.enabled) continue;

                        var nm = String(ent.name || '').toLowerCase();
                        if (nm.indexOf('sun') >= 0 || nm.indexOf('sky') >= 0 || nm.indexOf('camera') >= 0) continue;

                        var pos = ent.getPosition ? ent.getPosition() : null;
                        if (!pos || pos.y > 0.90) continue;

                        var scl = ent.getLocalScale ? ent.getLocalScale() : null;
                        if (!scl) continue;
                        var minXZ = Math.min(Math.abs(scl.x), Math.abs(scl.z));
                        var maxXZ = Math.max(Math.abs(scl.x), Math.abs(scl.z));
                        var flat = (minXZ > 0.06 && maxXZ < 3.2 && Math.abs(scl.y) < 0.45);
                        if (!flat) continue;

                        var isWhite = false;
                        try {
                            var mis = meshGetter(comp) || [];
                            for (var miIdx = 0; miIdx < mis.length; miIdx++) {
                                var mi = mis[miIdx];
                                var m = mi && mi.material;
                                if (m && m.diffuse) {
                                    var d = m.diffuse;
                                    if (d.r > 0.80 && d.g > 0.80 && d.b > 0.80) { isWhite = true; break; }
                                }
                            }
                        } catch (eMat) {}
                        if (!isWhite) continue;

                        try { ent.destroy(); } catch (eD) { ent.enabled = false; }
                    }
                }

                var renderComps = app.root.findComponents ? app.root.findComponents('render') : [];
                var modelComps = app.root.findComponents ? app.root.findComponents('model') : [];
                _removeWhiteFlatCandidates(renderComps, function (c) { return c && c.meshInstances; });
                _removeWhiteFlatCandidates(modelComps, function (c) { return c && c.meshInstances; });
            } catch (eScan) {}
        }
        function _buildRoundPlateMesh(segments, uvPerturb) {
            var seg = Math.max(24, segments || 220);
            var topCenter = 0;
            var topStart = 1;
            var bottomCenter = topStart + seg;
            var bottomStart = bottomCenter + 1;
            var sideTopStart = bottomStart + seg;
            var sideBottomStart = sideTopStart + seg;
            var vCount = sideBottomStart + seg;

            var pos = new Float32Array(vCount * 3);
            var nor = new Float32Array(vCount * 3);
            var uvs = new Float32Array(vCount * 2);
            var i, a, c, s, x, z;

            function _perturbPlanarU(x, z, isTop) {
                if (!uvPerturb) {
                    return { u: 0.5 + x * 0.5, v: 0.5 + z * 0.5 };
                }
                var u0 = 0.5 + x * 0.5;
                var v0 = 0.5 + z * 0.5;
                // Kein atan2: Winkel-Sprung an -X würde eine sichtbare Textur-Naht erzeugen.
                var du = 0.053 * (
                    Math.sin(x * 2.8 + z * 1.6) + 0.42 * Math.sin(x * 5.1 - z * 3.0) + 0.22 * Math.sin((x + z) * 4.0 + 0.35)
                );
                var dv = 0.053 * (
                    Math.cos(x * 1.85 - z * 2.1) + 0.38 * Math.sin(x * 2.65 + z * 2.35) + 0.2 * Math.cos(x * 3.05 - z * 2.7)
                );
                if (isTop && Math.abs(x) < 1e-7 && Math.abs(z) < 1e-7) {
                    du += 0.015 * Math.sin(1.17);
                    dv += 0.015 * Math.cos(0.83);
                }
                return { u: u0 + du, v: v0 + dv };
            }

            // Top center
            pos[topCenter * 3 + 0] = 0; pos[topCenter * 3 + 1] = 0.5; pos[topCenter * 3 + 2] = 0;
            nor[topCenter * 3 + 0] = 0; nor[topCenter * 3 + 1] = 1;   nor[topCenter * 3 + 2] = 0;
            {
                var tp0 = _perturbPlanarU(0, 0, true);
                uvs[topCenter * 2 + 0] = tp0.u; uvs[topCenter * 2 + 1] = tp0.v;
            }

            // Bottom center
            pos[bottomCenter * 3 + 0] = 0; pos[bottomCenter * 3 + 1] = -0.5; pos[bottomCenter * 3 + 2] = 0;
            nor[bottomCenter * 3 + 0] = 0; nor[bottomCenter * 3 + 1] = -1;   nor[bottomCenter * 3 + 2] = 0;
            {
                var bp0 = _perturbPlanarU(0, 0, false);
                uvs[bottomCenter * 2 + 0] = bp0.u; uvs[bottomCenter * 2 + 1] = bp0.v;
            }

            for (i = 0; i < seg; i++) {
                a = (i / seg) * Math.PI * 2;
                c = Math.cos(a); s = Math.sin(a);
                x = c; z = s;

                // Top ring
                var vt = topStart + i;
                pos[vt * 3 + 0] = x; pos[vt * 3 + 1] = 0.5; pos[vt * 3 + 2] = z;
                nor[vt * 3 + 0] = 0; nor[vt * 3 + 1] = 1;   nor[vt * 3 + 2] = 0;
                {
                    var tpu = _perturbPlanarU(x, z, true);
                    uvs[vt * 2 + 0] = tpu.u; uvs[vt * 2 + 1] = tpu.v;
                }

                // Bottom ring
                var vb = bottomStart + i;
                pos[vb * 3 + 0] = x; pos[vb * 3 + 1] = -0.5; pos[vb * 3 + 2] = z;
                nor[vb * 3 + 0] = 0; nor[vb * 3 + 1] = -1;   nor[vb * 3 + 2] = 0;
                {
                    var bpu = _perturbPlanarU(x, z, false);
                    uvs[vb * 2 + 0] = bpu.u; uvs[vb * 2 + 1] = bpu.v;
                }

                // Side top
                var vst = sideTopStart + i;
                pos[vst * 3 + 0] = x; pos[vst * 3 + 1] = 0.5; pos[vst * 3 + 2] = z;
                nor[vst * 3 + 0] = x; nor[vst * 3 + 1] = 0;   nor[vst * 3 + 2] = z;
                uvs[vst * 2 + 0] = i / seg; uvs[vst * 2 + 1] = 0;

                // Side bottom
                var vsb = sideBottomStart + i;
                pos[vsb * 3 + 0] = x; pos[vsb * 3 + 1] = -0.5; pos[vsb * 3 + 2] = z;
                nor[vsb * 3 + 0] = x; nor[vsb * 3 + 1] = 0;    nor[vsb * 3 + 2] = z;
                uvs[vsb * 2 + 0] = i / seg; uvs[vsb * 2 + 1] = 1;
            }

            var triCount = seg * 4; // top + bottom + side(2)
            var ind = new Uint16Array(triCount * 3);
            var q = 0;
            for (i = 0; i < seg; i++) {
                var ni = (i + 1) % seg;
                // Top cap
                ind[q++] = topCenter;
                ind[q++] = topStart + ni;
                ind[q++] = topStart + i;
                // Bottom cap
                ind[q++] = bottomCenter;
                ind[q++] = bottomStart + i;
                ind[q++] = bottomStart + ni;
                // Side quad
                ind[q++] = sideTopStart + i;
                ind[q++] = sideTopStart + ni;
                ind[q++] = sideBottomStart + i;

                ind[q++] = sideBottomStart + i;
                ind[q++] = sideTopStart + ni;
                ind[q++] = sideBottomStart + ni;
            }

            var mesh = new pc.Mesh(app.graphicsDevice);
            mesh.setPositions(pos);
            mesh.setNormals(nor);
            if (typeof mesh.setUvs === 'function') mesh.setUvs(0, uvs);
            mesh.setIndices(ind);
            mesh.update(pc.PRIMITIVE_TRIANGLES);
            return mesh;
        }

        function _turntableFit() {
            var k = window.SHK || {};
            var xOff = (typeof k._xOff_ref === 'number') ? k._xOff_ref : 0;
            var totalW = (typeof k._totalW_ref === 'number') ? k._totalW_ref : 4.8;
            var endW = (typeof k._END_W_ref === 'number') ? k._END_W_ref : 0.3182;
            var wcmMinX = (k._wcm_ref && typeof k._wcm_ref.minX === 'number') ? k._wcm_ref.minX : 0;
            var zFront = (typeof k._zFront_ref === 'number') ? k._zFront_ref : endW;
            var zBack = (typeof k._zBack_ref === 'number') ? k._zBack_ref : (totalW - endW);
            var sideSpan = Math.max(2.8, (zBack + endW) - zFront);
            var centerX = (xOff - wcmMinX) + (totalW * 0.5);
            var centerZ = zFront + (sideSpan * 0.5);
            var rHouse = (typeof window.SHO_houseFootprintRadiusXZ === 'function') ? window.SHO_houseFootprintRadiusXZ(k) : (Math.max(totalW, sideSpan) * 0.5);
            // Größere Präsentationsfläche (Windrose + Rand) — optional: window.SH_TURNTABLE_PLATE_RADIUS_MUL (z. B. 1.5–2.2)
            var _plateMul = (typeof window.SH_TURNTABLE_PLATE_RADIUS_MUL === 'number' && window.SH_TURNTABLE_PLATE_RADIUS_MUL > 0.5)
                ? window.SH_TURNTABLE_PLATE_RADIUS_MUL : 1.78;
            var r = rHouse * _plateMul;
            var floorY = (k._sys === '200') ? 0.282 : 0.380;
            // WikiHouse-Regel: Bodenoberkante min. 380 mm über Geländeoberkante.
            // Wir interpretieren die Drehscheibe als Gelände-Ersatz.
            var minClearanceToGround = 0.380; // Meter
            // Deck-Top liegt bei lokal +0.20 (0.11 Position + 0.09 halbe Höhe).
            var deckTopLocalY = 0.20;
            var targetDeckTopY = floorY - minClearanceToGround;
            var yShift = targetDeckTopY - deckTopLocalY;
            return { cx: centerX, cz: centerZ, r: Math.max(1.38, r), yShift: yShift };
        }

        var deckMat = new pc.StandardMaterial();
        /* Etwas gedämpfter Grundton — zusammen mit Textur weniger „knallweiß“ in der Szene */
        deckMat.diffuse = new pc.Color(0.90, 0.93, 0.91);
        deckMat.emissive = new pc.Color(0.012, 0.018, 0.016);
        deckMat.metalness = 0.0;
        deckMat.shininess = 18;
        try { deckMat.specular = new pc.Color(0.10, 0.12, 0.11); } catch (eDeckSpec) {}
        try { if ('gloss' in deckMat) deckMat.gloss = 0.18; } catch (eDeckGloss) {}
        try { deckMat.normalMap = null; deckMat.bumpiness = 0; } catch (eNm) {}
        deckMat.update();
        /** Vollflächige Präsentationsplatte: Windrose + Branding — weiches Mineral-/Sagegrau statt reinweißer Fläche */
        function _makeTurntableDeckPlateTexture() {
            var W = 4096, H = 4096;
            var c = document.createElement('canvas');
            c.width = W; c.height = H;
            var g = c.getContext('2d');
            var mx = W * 0.5, my = H * 0.5;
            var g0 = g.createRadialGradient(mx, my, 20, mx, my, W * 0.72);
            g0.addColorStop(0, '#dce8e4');
            g0.addColorStop(0.2, '#cddbd6');
            g0.addColorStop(0.42, '#b8cac4');
            g0.addColorStop(0.64, '#9fb2ab');
            g0.addColorStop(0.84, '#8a9e96');
            g0.addColorStop(1, '#768a84');
            g.fillStyle = g0;
            g.fillRect(0, 0, W, H);
            g.save();
            g.globalAlpha = 0.055;
            for (var n = 0; n < 9000; n++) {
                var rx = Math.random() * W, ry = Math.random() * H;
                g.fillStyle = Math.random() > 0.42 ? '#1a2e1c' : '#f0f4f2';
                g.fillRect(rx, ry, 1, 1);
            }
            g.restore();
            g.strokeStyle = 'rgba(71, 85, 105, 0.42)';
            g.lineWidth = 1;
            for (var gi = 1; gi <= 24; gi++) {
                var gr = (gi / 24) * W * 0.49;
                g.beginPath();
                g.arc(mx, my, gr, 0, Math.PI * 2);
                g.stroke();
            }
            var Rrim = W * 0.485;
            g.strokeStyle = 'rgba(71, 85, 105, 0.65)';
            g.lineWidth = 14;
            g.beginPath();
            g.arc(mx, my, Rrim, 0, Math.PI * 2);
            g.stroke();
            g.strokeStyle = 'rgba(44, 95, 46, 0.92)';
            g.lineWidth = 5;
            g.beginPath();
            g.arc(mx, my, W * 0.452, 0, Math.PI * 2);
            g.stroke();
            g.strokeStyle = 'rgba(30, 67, 32, 0.32)';
            g.lineWidth = 1.5;
            for (var ti = 0; ti < 144; ti++) {
                var a = (ti / 144) * Math.PI * 2 - Math.PI / 2;
                var major = ti % 12 === 0;
                var Rtick = W * 0.468;
                var r0 = major ? Rtick - 36 : Rtick - 14;
                g.beginPath();
                g.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0);
                g.lineTo(mx + Math.cos(a) * Rtick, my + Math.sin(a) * Rtick);
                g.stroke();
            }
            function cardLabel(ch, ang, radPx, fontPx) {
                var Rl = radPx;
                var x = mx + Math.cos(ang) * Rl, y = my + Math.sin(ang) * Rl;
                g.font = 'bold ' + fontPx + 'px system-ui, -apple-system, \"Segoe UI\", sans-serif';
                g.lineWidth = 7;
                g.strokeStyle = 'rgba(241, 245, 244, 0.75)';
                g.fillStyle = '#0f2912';
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.strokeText(ch, x, y);
                g.fillText(ch, x, y);
            }
            cardLabel('N', -Math.PI / 2, W * 0.418, 168);
            cardLabel('O', 0, W * 0.418, 168);
            cardLabel('S', Math.PI / 2, W * 0.418, 168);
            cardLabel('W', Math.PI, W * 0.418, 168);
            g.font = '600 40px system-ui, sans-serif';
            g.fillStyle = 'rgba(30, 41, 39, 0.72)';
            g.textAlign = 'center';
            g.fillText('ORIENTIERUNG · SnapHouse Präsentation', mx, my - W * 0.204);
            var snapCol = '#0f1720', houseCol = '#1e4a22';
            g.font = '800 168px system-ui, -apple-system, \"Segoe UI\", sans-serif';
            g.textAlign = 'right';
            g.fillStyle = snapCol;
            g.fillText('Snap', mx - 12, my - 36);
            g.font = 'italic 800 168px Georgia, \"Times New Roman\", serif';
            g.textAlign = 'left';
            g.fillStyle = houseCol;
            g.fillText('House', mx + 12, my - 36);
            g.font = '600 72px system-ui, sans-serif';
            g.textAlign = 'center';
            g.letterSpacing = '0.38em';
            g.fillStyle = '#1a1f1e';
            g.fillText('HERRMANN', mx, my + 118);
            g.letterSpacing = '0';
            g.font = '500 38px system-ui, sans-serif';
            g.fillStyle = 'rgba(26, 74, 30, 0.92)';
            g.fillText('WikiHouse Skylark', mx, my + 198);
            g.strokeStyle = 'rgba(26, 60, 30, 0.35)';
            g.lineWidth = 2;
            g.beginPath();
            g.arc(mx, my, W * 0.2, 0, Math.PI * 2);
            g.stroke();
            var pxf = (typeof pc.PIXELFORMAT_R8_G8_B8_A8 !== 'undefined') ? pc.PIXELFORMAT_R8_G8_B8_A8 : pc.PIXELFORMAT_R8_G8_B8;
            var tex = new pc.Texture(app.graphicsDevice, {
                width: W, height: H, format: pxf, mipmaps: true,
                minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR,
                addressU: pc.ADDRESS_CLAMP, addressV: pc.ADDRESS_CLAMP
            });
            tex.setSource(c);
            try {
                if (app && app.graphicsDevice && app.graphicsDevice.maxAnisotropy) tex.anisotropy = Math.min(8, app.graphicsDevice.maxAnisotropy);
            } catch (eAn) {}
            try { tex.upload(); } catch (eUp) {}
            return tex;
        }
        try {
            deckMat.diffuseMap = _makeTurntableDeckPlateTexture();
            deckMat.diffuse = new pc.Color(1, 1, 1);
            try { deckMat.diffuseMapTiling = new pc.Vec2(1, 1); } catch (eTl) {}
            deckMat.update();
        } catch (eDeckTex) {}
        var deckMesh = _buildRoundPlateMesh(256, false);
        var deck = new pc.Entity('SH_TURNTABLE_DECK');
        deck.addComponent('render', { meshInstances: [new pc.MeshInstance(deckMesh, deckMat)] });
        try { deck.render.castShadows = false; deck.render.receiveShadows = true; } catch (eRs) {}
        root.addChild(deck);
        made.push(deck);

        var rimMat = new pc.StandardMaterial();
        rimMat.diffuse = new pc.Color(0.52, 0.56, 0.55);
        rimMat.emissive = new pc.Color(0.03, 0.038, 0.036);
        rimMat.metalness = 0.12;
        rimMat.shininess = 48;
        try { rimMat.specular = new pc.Color(0.22, 0.23, 0.24); if ('gloss' in rimMat) rimMat.gloss = 0.55; } catch (eRimMat) {}
        rimMat.update();
        var rim = new pc.Entity('SH_PRESENTATION_DARK_RIM');
        rim.addComponent('render', { meshInstances: [new pc.MeshInstance(_buildRoundPlateMesh(220, false), rimMat)] });
        try { rim.render.castShadows = false; rim.render.receiveShadows = true; } catch (eRimRs) {}
        root.addChild(rim);
        made.push(rim);

        var envRoot = new pc.Entity('SH_ENV_DECOR');
        root.addChild(envRoot);
        made.push(envRoot);

        function _applyTurntableFit() {
            var fit = _turntableFit();
            var cx = fit.cx, cz = fit.cz, r = fit.r, yShift = fit.yShift || 0;
            deck.setPosition(cx, 0.11 + yShift, cz);
            // r aus _turntableFit (≈1.78× Haus-Footprint-Radius, per SH_TURNTABLE_PLATE_RADIUS_MUL steuerbar)
            deck.setLocalScale(r * 1.02, 0.18, r * 1.02);
            rim.setPosition(cx, 0.045 + yShift, cz);
            rim.setLocalScale(r * 1.06, 0.08, r * 1.06);
            envRoot.setPosition(0, yShift, 0);
        }
        _removeLegacyPadsAndPlates();
        _applyTurntableFit();
        try {
            if (window.SH_ENV_AUTO_SCATTER !== false && window.SH_WIESE_USE_GLB_DECOR === true) {
                SHO_scatterWieseLowPolyPlants(app, envRoot, made, null);
                if (!app.__shEnvDecoLogged) {
                    app.__shEnvDecoLogged = true;
                    console.log('[SH_ENV] Wiese: GLB-Deko (langsam) — schnell ohne GLB: SH_WIESE_USE_GLB_DECOR nicht setzen / false');
                }
            } else if (!app.__shEnvDecoLogged) {
                app.__shEnvDecoLogged = true;
                console.log('[SH_ENV] Drehscheibe: Windrose-Vollfläche (kein Erd-Albedo). GLB-Deko: SH_WIESE_USE_GLB_DECOR=true');
            }
        } catch (eDeco) {
            console.warn('[SH_ENV] Wiese-Deko fehlgeschlagen', eDeco);
        }
        try {
            var _camsTT = app.root.findComponents('camera');
            if (_camsTT && _camsTT.length) {
                _camsTT[0].clearColor = new pc.Color(0.86, 0.89, 0.91, 1);
            }
        } catch (eClrTT) {}
        window.SHO_updateHousePadPosition = _applyTurntableFit;

        // Scheibe bewusst statisch halten (keine Auto-Rotation)
        if (window.__SH_TURNTABLE_ROTATOR__) {
            try { clearInterval(window.__SH_TURNTABLE_ROTATOR__); } catch (eClr) {}
            window.__SH_TURNTABLE_ROTATOR__ = null;
        }
        return made;
    }

    // Fokusmodus: leichte Ersatzplattform statt fotorealistischem Boden.
    if (window.SH_USE_TURNTABLE_PLATFORM === undefined) window.SH_USE_TURNTABLE_PLATFORM = true;
    if (window.SH_USE_TURNTABLE_PLATFORM) {
        try {
            var meadowRootLite = (SHO && SHO.roots && SHO.roots.meadow) ? SHO.roots.meadow : app.root;
            var turntableEnts = _buildFallbackTurntable(meadowRootLite);
            for (var ti = 0; ti < turntableEnts.length; ti++) ents.push(turntableEnts[ti]);
            if (!app.__shTurntableLogged) {
                app.__shTurntableLogged = true;
                console.log('[SH_ENV] Ersatzplattform aktiv (futuristische Drehscheibe)');
            }
        } catch (eTurntable) {
            console.warn('[SH_ENV] Ersatzplattform fehlgeschlagen, fahre ohne Boden fort', eTurntable);
        }
        if (typeof window.SHO_updateHousePadPosition !== 'function') {
            window.SHO_updateHousePadPosition = function () {};
        }
        window._shoMeadow = { ents: ents, app: app, mode: 'turntable-platform' };
        SHO_refreshVisualAfterEnvironment(app);
        return;
    }

    function _findTextureAsset(candidates) {
        for (var i = 0; i < candidates.length; i++) {
            var n = candidates[i];
            if (!n) continue;
            try {
                var a = app.assets.find(n, 'texture') || app.assets.find(n);
                if (a) return a;
            } catch (eFind) {}
        }
        return null;
    }
    function _findTextureByPartials(partials) {
        if (!partials || !partials.length) return null;
        try {
            var all = app.assets.list ? app.assets.list() : [];
            for (var i = 0; i < all.length; i++) {
                var it = all[i];
                if (!it || it.type !== 'texture') continue;
                var name = String(it.name || '').toLowerCase();
                var url = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
                for (var p = 0; p < partials.length; p++) {
                    var frag = String(partials[p] || '').toLowerCase();
                    if (!frag) continue;
                    if (name.indexOf(frag) >= 0 || url.indexOf(frag) >= 0) return it;
                }
            }
        } catch (eP) {}
        return null;
    }
    function _applyGroundTexture(material, texAsset, tilingX, tilingY) {
        if (!material || !texAsset) return;
        function _setTex() {
            if (!texAsset.resource) return;
            material.diffuseMap = texAsset.resource;
            try { material.diffuseMapTiling = new pc.Vec2(tilingX, tilingY); } catch (eT) {}
            material.update();
        }
        if (texAsset.resource) {
            _setTex();
            return;
        }
        try {
            if (!texAsset.loading) app.assets.load(texAsset);
            texAsset.ready(_setTex);
        } catch (eL) {}
    }

    try {
        var meadowRoot = SHO.roots.meadow || app.root;

        try {
            ['SH_DETAIL_STONES', 'SH_DETAIL_PLANTS'].forEach(function (nm) {
                var e = app.root.findByName(nm);
                if (e) { try { e.destroy(); } catch (d0) { e.enabled = false; } }
            });
        } catch (eLegacyDetail) {}

        if (!app.__shLowPolyEnvRemovedLogged) {
            app.__shLowPolyEnvRemovedLogged = true;
            console.log('[SH_ENV] künstliche Low-Poly-Deko entfernt (Pflanzen & Steine)');
        }

        var _grassMatIdRaw = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.grassGroundMaterialAssetId', null) : null;
        var _grassMatId = (_grassMatIdRaw !== null && _grassMatIdRaw !== undefined && _grassMatIdRaw !== '')
            ? (typeof _grassMatIdRaw === 'number' ? _grassMatIdRaw : parseInt(String(_grassMatIdRaw), 10))
            : NaN;
        var _gPbr = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.groundPbr', null) : null;
        var _pbrOn = _gPbr && _gPbr.enabled !== false;
        // Stabilitätsmodus: schweren Bodenpfad deaktivieren (verhindert WebGL OOM/Context-Loss).
        if (window.SH_FORCE_LIGHT_ENV === undefined) window.SH_FORCE_LIGHT_ENV = true;
        if (window.SH_FORCE_LIGHT_ENV) _pbrOn = false;

        function _applyProceduralOrTextureGround(landEnt) {
            if (!landEnt || !landEnt.render) return;
            var groundMat = new pc.StandardMaterial();
            // Neutraler Boden ohne Grünstich
            groundMat.diffuse = new pc.Color(0.52, 0.52, 0.50);
            groundMat.specular = new pc.Color(0, 0, 0);
            groundMat.shininess = 1;
            try {
                groundMat.useMetalness = false;
                groundMat.metalness = 0;
                groundMat.gloss = 0.02;
            } catch (eM0) {}
            try {
                groundMat.emissive = new pc.Color(0, 0, 0);
            } catch (eEm) {}
            groundMat.update();
            landEnt.render.meshInstances[0].material = groundMat;
        }

        if (!isNaN(_grassMatId)) {
            var landscapeGround = new pc.Entity('SH_REALISTIC_GROUND');
            landscapeGround.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: true });
            landscapeGround.setLocalScale(300, 1, 300);
            landscapeGround.setPosition(0, 0, 0);
            var _editorGrassOk = false;
            try {
                var _gMatAsset = app.assets.get(_grassMatId);
                if (_gMatAsset) {
                    function _assignClonedGrass() {
                        if (!_gMatAsset.resource) return false;
                        try {
                            var _cloned = _gMatAsset.resource.clone();
                            landscapeGround.render.meshInstances[0].material = _cloned;
                            try { _cloned.update(); } catch (eUp) {}
                            if (!app.__shGrassEditorMatLogged) {
                                app.__shGrassEditorMatLogged = true;
                                console.log('[SH_ENV] Gras-Material aus Editor (Asset-ID ' + _grassMatId + ')');
                            }
                            return true;
                        } catch (eCl) {
                            console.warn('[SH_ENV] Gras-Material konnte nicht geklont werden:', eCl);
                            return false;
                        }
                    }
                    if (_assignClonedGrass()) _editorGrassOk = true;
                    else {
                        try {
                            _gMatAsset.ready(function () {
                                if (!_assignClonedGrass()) _applyProceduralOrTextureGround(landscapeGround);
                            });
                            if (!_gMatAsset.loading) app.assets.load(_gMatAsset);
                            _editorGrassOk = true;
                        } catch (eLd) {
                            _editorGrassOk = false;
                        }
                    }
                } else if (!app.__shGrassMatMissingLogged) {
                    app.__shGrassMatMissingLogged = true;
                    console.warn('[SH_ENV] grassGroundMaterialAssetId: kein Asset mit ID', _grassMatId);
                }
            } catch (eGrassCfg) {}
            if (!_editorGrassOk) _applyProceduralOrTextureGround(landscapeGround);
            meadowRoot.addChild(landscapeGround);
            ents.push(landscapeGround);
        } else if (_pbrOn) {
            try {
                SHO_applyPhotorealGroundKit(app, meadowRoot, ents, _gPbr);
            } catch (ePbr) {
                console.warn('[SH_ENV] groundPbr abgebrochen, Fallback Einfachboden', ePbr);
                var landscapeGroundFB = new pc.Entity('SH_REALISTIC_GROUND');
                landscapeGroundFB.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: true });
                landscapeGroundFB.setLocalScale(300, 1, 300);
                landscapeGroundFB.setPosition(0, 0, 0);
                _applyProceduralOrTextureGround(landscapeGroundFB);
                meadowRoot.addChild(landscapeGroundFB);
                ents.push(landscapeGroundFB);
            }
        } else {
            var landscapeGround = new pc.Entity('SH_REALISTIC_GROUND');
            landscapeGround.addComponent('render', { type: 'plane', castShadows: false, receiveShadows: true });
            landscapeGround.setLocalScale(300, 1, 300);
            landscapeGround.setPosition(0, 0, 0);
            _applyProceduralOrTextureGround(landscapeGround);
            meadowRoot.addChild(landscapeGround);
            ents.push(landscapeGround);
        }

        window.SHO_updateHousePadPosition = function () {};

        if (!app.__shGroundRealisticLogged) {
            app.__shGroundRealisticLogged = true;
            console.log('[SH_ENV] realistischer Boden aktiv');
            console.log('[SNAPHOUSE] Realistischer Boden aktiv');
        }
    } catch (eGroundBuild) {}

    window._shoMeadow = { ents: ents, app: app, mode: 'realistic-ground' };
    SHO_refreshVisualAfterEnvironment(app);
    return;

    function _noiseCanvas(w, h, baseR, baseG, baseB, varAmt) {
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var ctx = c.getContext('2d');
        var id = ctx.createImageData(w, h);
        for (var i = 0; i < id.data.length; i += 4) {
            var n = (Math.random() - 0.5) * varAmt;
            id.data[i]   = Math.max(0, Math.min(255, (baseR + n) * 255));
            id.data[i+1] = Math.max(0, Math.min(255, (baseG + n) * 255));
            id.data[i+2] = Math.max(0, Math.min(255, (baseB + n) * 255));
            id.data[i+3] = 255;
        }
        ctx.putImageData(id, 0, 0);
        return c;
    }

    function _applySkyEnvironment(_app) {
        if (!_app || !_app.scene) return false;
        var scene = _app.scene;
        var skyApplied = false;
        var HDR_NAME = 'kloofendal_48d_partly_cloudy_puresky_4k.hdr';
        var HDR_PATH_HINT = 'assets/textures/environment/hdri/';
        var CUBEMAP_FALLBACK_NAME = 'sky_22_2k_cubemap';

        function _applyHdrAsset(asset) {
            if (!asset || !asset.resource) return false;
            var ok = false;
            try {
                // Environment Lighting aktivieren (PBR-Reaktion der Materialien).
                if (scene.envAtlas !== undefined) {
                    scene.envAtlas = asset.resource;
                    ok = true;
                }
            } catch (eEnv) {}
            return ok;
        }

        function _findHdrAsset() {
            var a = null;
            try { a = _app.assets.find(HDR_NAME); } catch (e0) {}
            if (a) return a;
            try {
                var list = _app.assets.find(HDR_NAME.replace(/\.hdr$/i, '')) || null;
                if (list) return list;
            } catch (e1) {}
            try {
                var all = _app.assets.list ? _app.assets.list() : [];
                for (var i = 0; i < all.length; i++) {
                    var it = all[i];
                    var u = (it && it.file && it.file.url) ? String(it.file.url) : '';
                    var n = (it && it.name) ? String(it.name) : '';
                    if ((u.indexOf(HDR_PATH_HINT) >= 0 && u.toLowerCase().indexOf('.hdr') >= 0) || n === HDR_NAME) {
                        return it;
                    }
                }
            } catch (e2) {}
            return null;
        }
        function _findCubemapFallback() {
            try { return _app.assets.find(CUBEMAP_FALLBACK_NAME, 'cubemap') || _app.assets.find(CUBEMAP_FALLBACK_NAME); } catch (e0) {}
            return null;
        }
        try {
            // Re-aktiviert vorhandene Editor-Skybox (falls vorhanden) + Environment Lighting.
            scene.skyboxIntensity = 1.0;
            if (scene.skybox !== null || scene.envAtlas) skyApplied = true;
        } catch (e0) {}
        try {
            var cfgSkyId = (window.SH_CONFIG && SH_CONFIG.get) ? SH_CONFIG.get('SCENE.skyboxAssetId', null) : null;
            if (cfgSkyId != null) {
                var a = _app.assets.get(cfgSkyId);
                if (a && a.resource) {
                    skyApplied = _applyHdrAsset(a) || skyApplied;
                }
            }
        } catch (e1) {}
        try {
            var hdrAsset = _findHdrAsset();
            if (hdrAsset && hdrAsset.resource) {
                skyApplied = _applyHdrAsset(hdrAsset) || skyApplied;
            }
        } catch (e2) {}
        try {
            if (!skyApplied) {
                var cubemapAsset = _findCubemapFallback();
                if (cubemapAsset && cubemapAsset.resource) {
                    skyApplied = _applyHdrAsset(cubemapAsset) || skyApplied;
                }
            }
        } catch (e3) {}
        return skyApplied;
    }

    // ── Himmel: Skybox bevorzugen, sonst später Sky-Sphere als Platzhalter ───
    var _hasSkyboxEnv = _applySkyEnvironment(app);

    var cams=app.root.findComponents('camera');
    if(cams&&cams.length){
        try{
            cams[0].clearColor = new pc.Color(0.52,0.72,0.90,1);
        }catch(e){}
    }

    // Sky-Sphere nur als Platzhalter, wenn keine Skybox/HDR verfügbar ist.
    if (!_hasSkyboxEnv) try{
        var skyC = document.createElement('canvas');
        skyC.width=4; skyC.height=256;
        var skyCtx=skyC.getContext('2d');
        var skyG=skyCtx.createLinearGradient(0,0,0,256);
        skyG.addColorStop(0.00,'#3d6a8c');
        skyG.addColorStop(0.28,'#5c8faf');
        skyG.addColorStop(0.55,'#8eb8d4');
        skyG.addColorStop(0.78,'#c8dce8');
        skyG.addColorStop(0.90,'#e8e4dc');
        skyG.addColorStop(1.00,'#ebe6de');
        skyCtx.fillStyle=skyG;
        skyCtx.fillRect(0,0,4,256);
        var skyTex=new pc.Texture(app.graphicsDevice,{
            width:4,height:256,format:pc.PIXELFORMAT_R8_G8_B8,
            mipmaps:false,addressU:pc.ADDRESS_CLAMP_TO_EDGE,addressV:pc.ADDRESS_CLAMP_TO_EDGE
        });
        skyTex.setSource(skyC);
        var skyMat=new pc.StandardMaterial();
        skyMat.emissiveMap=skyTex;
        skyMat.emissive=new pc.Color(1,1,1);
        skyMat.diffuse=new pc.Color(0,0,0);
        skyMat.useLighting=false;
        skyMat.cull=pc.CULLFACE_FRONT;
        skyMat.depthWrite=false;
        skyMat.update();
        var skyEnt=new pc.Entity('sky-dome');
        skyEnt.addComponent('render',{type:'sphere',material:skyMat,castShadows:false,receiveShadows:false});
        skyEnt.setLocalScale(900,900,900);
        _meadowRoot.addChild(skyEnt);
        ents.push(skyEnt);
        try{ skyMat.depthTest=false; skyEnt.render.meshInstances[0].drawOrder=-9999; }catch(e){}
    }catch(e){ console.warn('[SHO] Sky-Sphere Fehler:',e); }

    // Boden — Wiese mit feiner Struktur (prozedurale Textur)
    var gnd=new pc.Entity('meadow-gnd');
    gnd.addComponent('render',{type:'plane'});
    gnd.setLocalScale(300,1,300);
    gnd.setPosition(0,-0.015,0);
    var grassSrc = _noiseCanvas(128, 128, 0.30, 0.48, 0.22, 0.06);
    var grassTex = new pc.Texture(app.graphicsDevice, {
        width: 128, height: 128, format: pc.PIXELFORMAT_R8_G8_B8_A8, mipmaps: true,
        minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR,
        addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT
    });
    grassTex.setSource(grassSrc);
    var gm = new pc.StandardMaterial();
    gm.diffuse = new pc.Color(0.85, 0.85, 0.85);
    gm.diffuseMap = grassTex;
    try { gm.diffuseMapTiling = new pc.Vec2(48, 48); } catch (eT) {}
    gm.specular = new pc.Color(0.04, 0.06, 0.03);
    gm.shininess = 12;
    try { gm.useMetalness = true; gm.gloss = 0.18; } catch (eG) {}
    gm.update();
    gnd.render.meshInstances[0].material = gm;
    _meadowRoot.addChild(gnd);
    ents.push(gnd);

    // Kies-/Erdreich-Ring nah am Haus (Materialität, nicht dominant)
    var gravel = new pc.Entity('meadow-gravel');
    gravel.addComponent('render', { type: 'plane' });
    gravel.setLocalScale(42, 1, 42);
    gravel.setPosition(0, -0.008, 0);
    var grSrc = _noiseCanvas(96, 96, 0.38, 0.35, 0.30, 0.04);
    var grTex = new pc.Texture(app.graphicsDevice, {
        width: 96, height: 96, format: pc.PIXELFORMAT_R8_G8_B8_A8, mipmaps: true,
        minFilter: pc.FILTER_LINEAR_MIPMAP_LINEAR, magFilter: pc.FILTER_LINEAR,
        addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT
    });
    grTex.setSource(grSrc);
    var grM = new pc.StandardMaterial();
    grM.diffuseMap = grTex;
    grM.diffuse = new pc.Color(0.9, 0.9, 0.88);
    try { grM.diffuseMapTiling = new pc.Vec2(14, 14); } catch (eT2) {}
    grM.specular = new pc.Color(0.05, 0.05, 0.05);
    grM.shininess = 22;
    grM.update();
    gravel.render.meshInstances[0].material = grM;
    _meadowRoot.addChild(gravel);
    ents.push(gravel);

    function addTree(px, pz, sc) {
        var trunk = new pc.Entity('meadow-tree-trunk');
        trunk.addComponent('render', { type: 'cylinder' });
        trunk.setLocalScale(0.14 * sc, 0.75 * sc, 0.14 * sc);
        trunk.setPosition(px, 0.38 * sc, pz);
        var tm = new pc.StandardMaterial();
        tm.diffuse = new pc.Color(0.32, 0.22, 0.14);
        tm.shininess = 8; tm.update();
        trunk.render.meshInstances[0].material = tm;
        _meadowRoot.addChild(trunk); ents.push(trunk);
        var fol = new pc.Entity('meadow-tree-fol');
        fol.addComponent('render', { type: 'cone' });
        fol.setLocalScale(1.15 * sc, 1.65 * sc, 1.15 * sc);
        fol.setPosition(px, 1.25 * sc, pz);
        var fm = new pc.StandardMaterial();
        fm.diffuse = new pc.Color(0.16, 0.34, 0.14);
        fm.specular = new pc.Color(0.03, 0.05, 0.03);
        fm.shininess = 14; fm.update();
        fol.render.meshInstances[0].material = fm;
        _meadowRoot.addChild(fol); ents.push(fol);
    }
    var treePos = [[-32,12,1.1],[38,-18,0.95],[-28,-35,1.0],[45,22,1.05],[-40,-8,0.9],[28,36,1],[15,-42,0.85],[-12,40,0.92]];
    for (var ti = 0; ti < treePos.length; ti++)
        addTree(treePos[ti][0], treePos[ti][1], treePos[ti][2]);

    // Blumen — kleine farbige Kugeln auf Stäbchen verteilt
    var flowerData=[
        // [x, z, r, g, b]
        [-12,  8, 0.95,0.30,0.30], [-18, 14, 0.98,0.75,0.15],
        [ 16, 10, 0.35,0.55,0.90], [-22, -6, 0.95,0.45,0.70],
        [ 20, -8, 0.98,0.80,0.20], [ 14, 18, 0.50,0.85,0.35],
        [-10,-16, 0.90,0.20,0.60], [ 22, 16, 0.95,0.60,0.15],
        [ -8, 20, 0.20,0.65,0.90], [ 18, -18, 0.95,0.35,0.35],
        [-20, 18, 0.98,0.72,0.12], [ 10, -20, 0.40,0.80,0.45],
    ];

    flowerData.forEach(function(f){
        // Stängel
        var stem=new pc.Entity('flower-stem');
        stem.addComponent('render',{type:'cylinder'});
        stem.setLocalScale(0.04,0.25,0.04);
        stem.setPosition(f[0],0.12,f[1]);
        var sm=new pc.StandardMaterial();
        sm.diffuse=new pc.Color(0.18,0.55,0.12);sm.update();
        stem.render.meshInstances[0].material=sm;
        _meadowRoot.addChild(stem);ents.push(stem);
        // Blüte
        var bloom=new pc.Entity('flower-bloom');
        bloom.addComponent('render',{type:'sphere'});
        bloom.setLocalScale(0.18,0.18,0.18);
        bloom.setPosition(f[0],0.28,f[1]);
        var bm=new pc.StandardMaterial();
        bm.diffuse=new pc.Color(f[2],f[3],f[4]);
        bm.emissive=new pc.Color(f[2]*0.25,f[3]*0.25,f[4]*0.25);
        bm.update();
        bloom.render.meshInstances[0].material=bm;
        _meadowRoot.addChild(bloom);ents.push(bloom);
    });

    try {
        if (window.SH_VISUAL && typeof SH_VISUAL.applyPostMeadow === 'function')
            SH_VISUAL.applyPostMeadow(app);
    } catch (eVis) {}

    window._shoMeadow={ents:ents,app:app};
    console.log('[SHO] Wiese aufgebaut (Premium-Umgebung)');
}

// Szene-Modus umschalten: meadow ↔ satellite
function SHO_setSceneMode(mode){
    // mode = 'meadow' oder 'satellite'
    var app=window.SHK&&window.SHK.app; if(!app) return;
    var cams=app.root.findComponents('camera');

    if(mode==='satellite'){
        // ── Wiese komplett ausblenden (3 Wege für Zuverlässigkeit) ──────────
        // 1. Root-Entity deaktivieren (beste Methode)
        if(SHO.roots&&SHO.roots.meadow) SHO.roots.meadow.enabled=false;
        // 2. Einzelne Entities deaktivieren (Fallback)
        if(window._shoMeadow&&window._shoMeadow.ents)
            window._shoMeadow.ents.forEach(function(e){try{e.enabled=false;}catch(x){}});
        // 3. Nach Name suchen und deaktivieren
        try{
            var meadowGnd=app.root.findByName('meadow-gnd');
            if(meadowGnd) meadowGnd.enabled=false;
        }catch(e){}

    } else {
        // Meadow aktiv (realistische Bodenfläche), Satellitenbild ausblenden.
        if(!window._shoMeadow) SHO_buildMeadow(app);
        if(SHO.roots&&SHO.roots.meadow) SHO.roots.meadow.enabled=true;
        if(window._shoMeadow&&window._shoMeadow.ents)
            window._shoMeadow.ents.forEach(function(e){try{e.enabled=true;}catch(x){}});
        // Satellitenbild entfernen
        SHO_satDestroy();
    }
}

// ── Satellitenansicht — Binding & Logic ──────────────────────────────────────
function SHO_bindSatPanel(self){
    if(!window.SHO3) window.SHO3={};
    if(!SHO3._sat) SHO3._sat={active:false,lat:null,lng:null,address:'',rotY:0,
        _leafMap:null,_satEntity:null,_satRoot:null,
        terrainOffX:0,terrainOffZ:0,movingTerrain:false};
    var sat=SHO3._sat;

    // ── Toggle ──
    var tog=document.getElementById('sho-sat-toggle');
    var fields=document.getElementById('sho-sat-fields');
    var knob=document.getElementById('sho-sat-knob');
    if(tog)tog.addEventListener('click',function(){
        sat.active=!sat.active;
        tog.style.background=sat.active?'#2C5F2E':'rgba(0,0,0,0.12)';
        if(knob)knob.style.left=sat.active?'22px':'2px';
        if(fields)fields.style.display=sat.active?'':'none';
        if(sat.active){
            SHO_setSceneMode('satellite');
            SHO_toast(t('map.sat_on'));
            SHO_satInitLeaflet();
        } else {
            SHO_setSceneMode('meadow');
            SHO_toast(t('map.sat_off'));
        }
    });

    // ── Adresssuche ──
    var addrIn=document.getElementById('sho-sat-addr');
    var searchBtn=document.getElementById('sho-sat-search');
    var statusEl=document.getElementById('sho-sat-status');
    function doSearch(){
        var addr=addrIn?addrIn.value.trim():'';
        if(!addr){SHO_toast(t('msg.addr_required')||'Please enter address',true);return;}
        sat.address=addr;
        if(statusEl){statusEl.style.color='#6E6E73';statusEl.textContent='🔍 Suche...';}
        fetch('https://nominatim.openstreetmap.org/search?q='+encodeURIComponent(addr)+'&format=json&limit=1',
            {headers:{'Accept-Language':'de','User-Agent':'SnapHouseConfigurator/7'}})
        .then(function(r){return r.json();})
        .then(function(data){
            if(!data||!data.length){
                if(statusEl){statusEl.style.color='#C0392B';statusEl.textContent=t('map.not_found');}
                return;
            }
            sat.lat=parseFloat(data[0].lat); sat.lng=parseFloat(data[0].lon);
            var short=data[0].display_name.split(',')[0];
            if(statusEl){statusEl.style.color='#2C5F2E';statusEl.textContent='✅ '+short;}
            if(sat._leafMap) sat._leafMap.setView([sat.lat,sat.lng],17);
            SHO_satUpdateFootprint();
        })
        .catch(function(){if(statusEl){statusEl.style.color='#C0392B';statusEl.textContent='❌ Netzwerkfehler';}});
    }
    if(searchBtn)searchBtn.addEventListener('click',doSearch);
    if(addrIn)addrIn.addEventListener('keydown',function(e){if(e.key==='Enter')doSearch();});

    // ── Rotations-Slider ──
    var rotSlider=document.getElementById('sho-sat-rot');
    var rotVal=document.getElementById('sho-sat-rot-val');
    if(rotSlider)rotSlider.addEventListener('input',function(){
        sat.rotY=parseInt(this.value);
        if(rotVal)rotVal.textContent=sat.rotY+'°';
        if(sat._satRoot) sat._satRoot.setLocalEulerAngles(0,sat.rotY,0);
        SHO_satUpdateFootprint();
    });

    // ── Satellitenbild laden ──
    var loadBtn=document.getElementById('sho-sat-load');
    if(loadBtn)loadBtn.addEventListener('click',function(){
        if(!sat.lat){SHO_toast(t('map.addr_first'),true);return;}
        if(statusEl){statusEl.style.color='#6E6E73';statusEl.textContent='⏳ Lade Satellitenbild...';}
        SHO_satLoadTiles(sat.lat,sat.lng,statusEl);
    });

    // ── Verschieben Toggle — SVG Hand-Icons ──
    var moveBtn=document.getElementById('sho-sat-move');
    var SVG_HAND_OPEN='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink:0"><path d="M8 2v6M6 3v5M4 4v4M10 3v5M12 5v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M4 8c0 0 0 5 4 5s4-5 4-5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    var SVG_HAND_GRAB='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink:0"><path d="M4 6.5V10c0 2.5 1.5 4 4 4s4-1.5 4-4V6.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 6.5C4 5.7 4.7 5 5.5 5S7 5.7 7 6.5M7 6.5C7 5.7 7.7 5 8.5 5S10 5.7 10 6.5M10 6.5C10 5.7 10.7 5 11.5 5S13 5.7 13 6.5V8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M4 6.5V4c0-.8.7-1.5 1.5-1.5S7 3.2 7 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

    function updateMoveBtn(){
        if(!moveBtn) return;
        var on = sat.movingTerrain;
        moveBtn.style.cssText='padding:9px 10px;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-family:DM Sans,sans-serif;font-size:0.74rem;font-weight:600;transition:all 0.15s;'+
            (on ? 'border:1.5px solid rgba(44,95,46,0.5);background:rgba(44,95,46,0.12);color:#2C5F2E;box-shadow:0 0 0 3px rgba(44,95,46,0.08);'
                : 'border:1px solid rgba(0,0,0,0.12);background:#fff;color:#57534E;');
        moveBtn.innerHTML = (on ? SVG_HAND_GRAB : SVG_HAND_OPEN) +
            '<span>'+(on?t('map.fix_btn')||'Fixieren (schließen)':t('map.move_btn'))+'</span>';
        // Canvas-Cursor setzen
        var cvs=document.querySelector('canvas');
        if(cvs) cvs.style.cursor=on?'grab':'';
    }

    if(moveBtn)moveBtn.addEventListener('click',function(){
        sat.movingTerrain=!sat.movingTerrain;
        updateMoveBtn();
        if(!sat.movingTerrain){
            // Fixiert → Panel schließen
            SHO_toast(t('map.fixed_toast')||'Map fixed ✓');
            setTimeout(function(){ if(window.SHO_closePanel) SHO_closePanel(); }, 400);
        } else {
            SHO_toast(t('map.drag_toast')||'LMB drag to move map');
        }
    });
    updateMoveBtn();

    // Leaflet init wenn aktiv
    if(sat.active) SHO_satInitLeaflet();
}

function SHO_satInitLeaflet(){
    var sat=SHO3._sat;
    var container=document.getElementById('sho-leaflet-map');
    if(!container||sat._leafMap) return;
    var placeholder=document.getElementById('sho-map-placeholder');

    function init(){
        if(placeholder)placeholder.style.display='none';
        if(sat._leafMap){sat._leafMap.invalidateSize();return;}
        var lmap=window.L.map(container,{
            zoomControl:true,scrollWheelZoom:true,
            doubleClickZoom:true,dragging:true,
            attributionControl:false
        }).setView([sat.lat||48.2,sat.lng||7.2],sat.lat?17:5);
        // Street layer default
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            {maxZoom:20,attribution:'© OSM'}).addTo(lmap);
        sat._leafMap=lmap;
        setTimeout(function(){lmap.invalidateSize();},100);
        // Click auf Karte → neue Position setzen
        lmap.on('click',function(e){
            sat.lat=e.latlng.lat; sat.lng=e.latlng.lng;
            SHO_satUpdateFootprint();
            var st=document.getElementById('sho-sat-status');
            if(st){st.style.color='#2C5F2E';st.textContent='✅ Position gesetzt ('+sat.lat.toFixed(5)+', '+sat.lng.toFixed(5)+')';}
        });
    }

    if(window.L){ init(); return; }
    // Leaflet dynamisch laden
    var lnk=document.createElement('link');lnk.rel='stylesheet';
    lnk.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(lnk);
    var sc=document.createElement('script');
    sc.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    sc.onload=function(){init();};
    document.head.appendChild(sc);
}

// Haus-Footprint auf der Leaflet-Karte zeichnen
function SHO_satUpdateFootprint(){
    var sat=SHO3&&SHO3._sat;
    if(!sat||!sat._leafMap||!sat.lat) return;
    var lmap=sat._leafMap;
    lmap.setView([sat.lat,sat.lng],lmap.getZoom()||17);

    // Footprint
    var k=window.SHK;
    var lenM=(k&&k._nFloor_ref?k._nFloor_ref*0.6:4.8);
    var widM=(k&&k._totalW_ref?k._totalW_ref:4.8);
    var hL=lenM/2, hW=widM/2;
    var theta=(sat.rotY||0)*Math.PI/180;
    var cosT=Math.cos(theta),sinT=Math.sin(theta);
    var mLat=111111, mLng=111111*Math.cos(sat.lat*Math.PI/180);
    var corners=[[-hW,-hL],[hW,-hL],[hW,hL],[-hW,hL]];
    var latlngs=corners.map(function(c){
        var eR=c[0]*cosT-c[1]*sinT, nR=c[0]*sinT+c[1]*cosT;
        return [sat.lat+nR/mLat, sat.lng+eR/mLng];
    });

    // Altes Polygon entfernen
    if(sat._footprint){lmap.removeLayer(sat._footprint);}
    sat._footprint=window.L.polygon(latlngs,{
        color:'rgba(61,107,79,0.9)',weight:2.5,
        fillColor:'rgba(61,107,79,0.15)',fillOpacity:1
    }).addTo(lmap).bindTooltip('SnapHouse',{permanent:true,direction:'center',
        className:'sh-map-tooltip'});
}

// Satellite Tiles → PlayCanvas Texture
function SHO_satLoadTiles(lat,lng,statusEl){
    var sat=SHO3._sat;
    var ZOOM=18,GRID=3,TILE=256,SIZE=GRID*TILE;
    var tile=SHO_latLngToTile(lat,lng,ZOOM);
    var off=Math.floor(GRID/2);
    var cvs=document.createElement('canvas');
    cvs.width=SIZE;cvs.height=SIZE;
    var ctx=cvs.getContext('2d');
    var loaded=0,total=GRID*GRID;
    function done(){
        loaded++;
        if(loaded<total)return;
        SHO_satApplyTexture(cvs,lat,ZOOM,GRID);
        if(statusEl){statusEl.style.color='#2C5F2E';statusEl.textContent='🗺️ Lageplan geladen · '+Math.round(GRID*SHO_tileSizeM(lat,ZOOM))+'×'+Math.round(GRID*SHO_tileSizeM(lat,ZOOM))+' m';}
    }
    for(var dy=0;dy<GRID;dy++){
        for(var dx=0;dx<GRID;dx++){
            (function(tx,ty,cx,cy){
                var img=new Image();img.crossOrigin='anonymous';
                img.onload=function(){ctx.drawImage(img,cx,cy,TILE,TILE);done();};
                img.onerror=done;
                img.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+ZOOM+'/'+ty+'/'+tx;
            })(tile.x-off+dx,tile.y-off+dy,dx*TILE,dy*TILE);
        }
    }
}

function SHO_satApplyTexture(cvs,lat,zoom,grid){
    var sat=SHO3._sat;
    var app=window.SHK&&window.SHK.app;
    if(!app)return;
    SHO_satDestroy();
    var tileM=SHO_tileSizeM(lat,zoom);
    var sizeM=grid*tileM;
    var tex=new pc.Texture(app.graphicsDevice,{
        width:cvs.width,height:cvs.height,
        format:pc.PIXELFORMAT_R8_G8_B8_A8,
        addressU:pc.ADDRESS_CLAMP_TO_EDGE,addressV:pc.ADDRESS_CLAMP_TO_EDGE,
        minFilter:pc.FILTER_LINEAR_MIPMAP_LINEAR,magFilter:pc.FILTER_LINEAR,mipmaps:true
    });
    tex.setSource(cvs);
    var mat=new pc.StandardMaterial();
    mat.emissiveMap=tex;mat.emissive=new pc.Color(1,1,1);
    mat.diffuse=new pc.Color(0,0,0);mat.useLighting=false;
    mat.opacity=0.92;mat.blendType=pc.BLEND_NORMAL;mat.update();
    var root=new pc.Entity('sat-root');
    root.setLocalPosition(0,-0.18,0);
    root.setLocalEulerAngles(0,sat.rotY||0,0);
    SHO_ensureSceneRoots(app);
    (SHO.roots.satellite||app.root).addChild(root);
    var ground=new pc.Entity('sat-ground');
    ground.addComponent('model',{type:'plane'});
    ground.model.meshInstances[0].material=mat;
    ground.setLocalScale(sizeM,1,sizeM);
    ground.setLocalPosition(sat.terrainOffX||0,0,sat.terrainOffZ||0);
    root.addChild(ground);
    sat._satRoot=root;sat._satEntity=ground;
    sat._terrLerpX=sat.terrainOffX||0;sat._terrLerpZ=sat.terrainOffZ||0;
    // ── Wiese ausblenden wenn Satellitenbild aktiv ────────────────────────────
    try{
        var mr=SHO.roots&&SHO.roots.meadow;
        if(mr&&mr.enabled!==undefined) mr.enabled=false;
        // Auch einzelne meadow-gnd Entities suchen und ausblenden
        var mgnd=app.root.findByName('meadow-gnd');
        if(mgnd) mgnd.enabled=false;
    }catch(e){}
    SHO_toast('🗺️ Satellitenbild aktiv');
}

function SHO_satDestroy(){
    var sat=SHO3&&SHO3._sat;if(!sat)return;
    if(sat._satRoot){try{sat._satRoot.destroy();}catch(e){}sat._satRoot=null;sat._satEntity=null;}
    // ── Wiese wieder einblenden wenn Satellitenbild entfernt ─────────────────
    try{
        var app=window.SHK&&window.SHK.app;
        var mr=SHO.roots&&SHO.roots.meadow;
        if(mr&&mr.enabled!==undefined) mr.enabled=true;
        var mgnd=app&&app.root.findByName('meadow-gnd');
        if(mgnd) mgnd.enabled=true;
    }catch(e){}
}

function SHO_latLngToTile(lat,lng,z){
    var n=Math.pow(2,z);
    var x=Math.floor((lng+180)/360*n);
    var latR=lat*Math.PI/180;
    var y=Math.floor((1-Math.log(Math.tan(latR)+1/Math.cos(latR))/Math.PI)/2*n);
    return{x:x,y:y};
}
function SHO_tileSizeM(lat,z){
    return 256*156543.03392*Math.cos(lat*Math.PI/180)/Math.pow(2,z);
}

// ── Build (Phase 2) ──────────────────────────────────────────────────────────
// ── Bestätigungs-Modal (Öffnungen löschen) ───────────────────────────────────
function SHO_confirmClear(n, onConfirm){
    // Altes Modal entfernen falls vorhanden
    var old=document.getElementById('sho-confirm-ov');if(old)old.remove();
    var ov=document.createElement('div');
    ov.id='sho-confirm-ov';
    ov.style.cssText='position:fixed;inset:0;z-index:99500;background:rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;';
    ov.innerHTML=
        '<div style="background:#fff;border-radius:16px;padding:28px;max-width:360px;width:90%;box-shadow:0 24px 64px rgba(0,0,0,0.28);font-family:\'DM Sans\',sans-serif;">'+
        '<div style="font-size:1rem;font-weight:700;color:#1D1D1F;margin-bottom:10px;">'+t('dlg.title')+'</div>'+
        '<div style="font-size:0.80rem;color:#6E6E73;line-height:1.65;margin-bottom:22px;">'+
        t('dlg.rebuild_msg_1')+'<strong>'+n+' '+t('dlg.rebuild_msg_openings')+'</strong>'+t('dlg.rebuild_msg_2')+
        '</div>'+
        '<div style="display:flex;gap:8px;justify-content:flex-end;">'+
        '<button id="sho-conf-cancel" style="padding:8px 18px;border-radius:8px;border:1px solid #E0E0E0;background:#fff;color:#6E6E73;font-size:0.74rem;font-weight:500;cursor:pointer;font-family:inherit;">'+t('dlg.cancel')+'</button>'+
        '<button id="sho-conf-ok" style="padding:8px 18px;border-radius:8px;border:none;background:#c43c28;color:#fff;font-size:0.74rem;font-weight:600;cursor:pointer;font-family:inherit;">'+t('dlg.rebuild')+'</button>'+
        '</div></div>';
    document.body.appendChild(ov);
    document.getElementById('sho-conf-ok').addEventListener('click',function(){ov.remove();onConfirm();});
    document.getElementById('sho-conf-cancel').addEventListener('click',function(){ov.remove();});
    ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
}

function SHO_build(self, opts){
    if(!SHO.konf||SHO.konf._building)return;
    opts = opts || {};
    // Warnung wenn Öffnungen vorhanden (neues System)
    var openCount = (window.SHO3&&SHO3.state&&SHO3.state.openings)?SHO3.state.openings.length:0;
    if(openCount>0 && opts.skipOpeningConfirm){
        if(window.SHO3&&SHO3.apply&&SHO3.core){
            try{ SHO3.apply.restoreAll(); }catch(eRestore){}
            try{ SHO3.core.clearAll(); }catch(eClear){}
        }
        SHO_doBuild(self, opts);
        return;
    }
    if(openCount>0){
        SHO_confirmClear(openCount,function(){
            // Alle Öffnungen löschen (Wände wiederherstellen)
            if(window.SHO3&&SHO3.apply&&SHO3.core){
                SHO3.apply.restoreAll();
                SHO3.core.clearAll();
            }
            SHO_doBuild(self, opts||{});
        });
        return;
    }
    SHO_doBuild(self, opts||{});
}

function SHO_doBuild(self, opts){
    if(!SHO.konf||SHO.konf._building)return;
    opts = opts || {};
    var v=function(id){return document.getElementById(id);};
    function _finishBuildSuccess(){
        if(opts.closePanelOnDone && window.SHO_closePanel){
            if(SHO.panelOpen === 'geo'){
                SHO_closePanel();
            }
        }
    }
    function _onOverlaysReadySync(){
        try{
            if(window.SHO3&&SHO3.boot&&SHO3.boot.buildSlots) SHO3.boot.buildSlots();
            if(window.SHM_applyAll) window.SHM_applyAll();
            if(window.SH_ampelRefresh) window.SH_ampelRefresh();
            if(window.SHO_refreshDimensions) SHO_refreshDimensions();
            if(window.SHO3&&SHO3.ui&&SHO3.ui._pickSmartReset) SHO3.ui._pickSmartReset();
            else if(window._tagCellEntities) window._tagCellEntities();
            try{ if (typeof window.SH_syncCompassToHouse === 'function') window.SH_syncCompassToHouse(); }catch(eC){}
        }catch(ex){
            console.warn('[SHO_doBuild] Overlay-Sync Fehler:', ex);
        }
    }

    // ── Phase-1-Brücke: UI-Werte über houseState leiten ──────────
    if(window.SH_setState){
        if (!opts.skipDomToState) {
            var patch = {};
            if(v('sho-span'))   patch.span          = v('sho-span').value;
            if(v('sho-etg'))    patch.floors         = parseInt(v('sho-etg').value);
            if(v('sho-nfl'))    patch.lengthModules  = parseInt(v('sho-nfl').value);
            if(v('sho-rt'))     patch.roofType       = v('sho-rt').value;
            if(v('sho-no-floor')) patch.includeBaseFloor = !!v('sho-no-floor').checked;
            var wha = SH_get('wallHeights') || ['XL','XL','XL'];
            for(var fi=0;fi<3;fi++){var wh=v('sho-wh-'+fi);if(wh)wha[fi]=wh.value;}
            patch.wallHeights = wha;
            SH_setState(patch, {silent: true});
        }

        function _projectLoadFollowup(){
            if (!opts.projectLoadFollowup) return;
            var pack = window._SH_PROJECT_LOAD_OPENINGS3;
            window._SH_PROJECT_LOAD_OPENINGS3 = null;

            function _applyOpeningsPack(p){
                if (!p || !window.SHO3) return;
                try {
                    if (SHO3.apply) SHO3.apply.restoreAll();
                    if (SHO3.state) {
                        SHO3.state.openings = (p.openings && p.openings.slice) ? p.openings.slice() : [];
                        SHO3.state.nextId = typeof p.nextId === 'number' ? p.nextId : 1;
                        SHO3.state.mode = SHO_cloneJson(p.mode) || { expert: true };
                        SHO3.state.walls = SHO_cloneJson(p.walls) || {};
                    }
                    if (SHO3.core && SHO3.core.rebuildAllLogicalWalls) SHO3.core.rebuildAllLogicalWalls();
                    if (SHO3.apply && SHO3.apply.reapplyAll) SHO3.apply.reapplyAll();
                } catch (eO) { console.warn('[SHO] Projekt laden: openings3', eO); }
            }

            function _postGrundrissIframe(){
                try {
                    var grIf = document.getElementById('sho-grundriss-if');
                    if (grIf && grIf.contentWindow && window.SHO_grundrissBuildLoadPayload) {
                        grIf.contentWindow.postMessage({ type: 'sh:grundriss:load', data: SHO_grundrissBuildLoadPayload(self) }, '*');
                    }
                } catch (eG) {}
            }

            _applyOpeningsPack(pack);
            _postGrundrissIframe();

            var nOpen = (pack && pack.openings && pack.openings.length) ? pack.openings.length : 0;
            if (nOpen > 0 && window.SHO3 && SHO3.boot && typeof SHO3.boot.reapplyAllOpenings === 'function') {
                setTimeout(function () {
                    try { SHO3.boot.reapplyAllOpenings({ trigger: 'project-load-800', skipBuildSlots: false }); } catch (e1) {}
                }, 800);
                setTimeout(function () {
                    try { SHO3.boot.reapplyAllOpenings({ trigger: 'project-load-1800', skipBuildSlots: true }); } catch (e2) {}
                }, 1800);
                setTimeout(function () {
                    try { SHO3.boot.reapplyAllOpenings({ trigger: 'project-load-3200', skipBuildSlots: true }); } catch (e3) {}
                }, 3200);
            } else {
                var grLast = window._SH_GRUNDRISS_LAST;
                var hasPlan = !!(grLast && grLast.floors && (
                    (grLast.floors.eg && grLast.floors.eg.openings && grLast.floors.eg.openings.length) ||
                    (grLast.floors.og && grLast.floors.og.openings && grLast.floors.og.openings.length) ||
                    (grLast.roof && grLast.roof.openings && grLast.roof.openings.length)
                ));
                if (hasPlan && typeof window.SHO_scheduleGrundrissOpeningsImport === 'function') {
                    try { SHO_scheduleGrundrissOpeningsImport(grLast); } catch (eI) {
                        console.warn('[SHO] Projekt: Grundriss-Öffnungen importieren', eI);
                    }
                }
            }

            setTimeout(_postGrundrissIframe, 900);
            setTimeout(_postGrundrissIframe, 2200);

            try { if (window.SHO_refreshUI) SHO_refreshUI(self); } catch (eR) {}
        }

        SHO.wallReg=[];
        SH_applyStateToKonfAndRebuild({
            onComplete: function(){
                SHO_updateInf();
                _finishBuildSuccess();
                if(window.SH_once) SH_once('shg:overlays:ready', _onOverlaysReadySync);
                setTimeout(_onOverlaysReadySync, 350);
                setTimeout(_onOverlaysReadySync, 1100);
                setTimeout(_onOverlaysReadySync, 1900);
                setTimeout(_projectLoadFollowup, 420);
                // ── AUTO-PREIS: Preis automatisch nach Rebuild berechnen ─────
                setTimeout(function(){
                    try{ if(window.SHO_buildStuecklisteHTML) window.SHO_buildStuecklisteHTML(); }
                    catch(e){ console.warn('[SHO] Auto-Preis:',e); }
                }, 800);
            }
        });
    } else {
        // Fallback: alter direkter Weg (Abwärtskompatibilität)
        if(v('sho-span'))SHO.konf._span=v('sho-span').value;
        if(v('sho-etg'))SHO.konf._etagen=parseInt(v('sho-etg').value);
        if(v('sho-nfl'))SHO.konf._nFloor=parseInt(v('sho-nfl').value);
        if(v('sho-rt'))SHO.konf._roofType=v('sho-rt').value;
        if(v('sho-no-floor'))SHO.konf._withBaseFloor=!!v('sho-no-floor').checked;
        for(var fi2=0;fi2<3;fi2++){var wh2=v('sho-wh-'+fi2);if(wh2)SHO.konf._wallHArr[fi2]=wh2.value;}
        SHO.konf._wallH=SHO.konf._wallHArr[0]||'XL';
        SHO.wallReg=[]; SHO.konf._rebuild();

        // Phase-2: Event-basiert statt Polling (Fallback: altes Polling)
        if(window.SH_once){
            SH_once('rebuild:done', function(){
                try{
                    SHO_updateInf();
                    _finishBuildSuccess();
                    setTimeout(function(){ SHO_forceStartCameraPreset('build-finish+80'); }, 80);
                    setTimeout(function(){ SHO_forceStartCameraPreset('build-finish+900'); }, 900);
                    if(window.SH_once) SH_once('shg:overlays:ready', _onOverlaysReadySync);
                    setTimeout(_onOverlaysReadySync, 350);
                    setTimeout(_onOverlaysReadySync, 1100);
                    setTimeout(_onOverlaysReadySync, 1900);
                    // ── AUTO-PREIS: Nach jedem Rebuild automatisch Preis berechnen ──
                    setTimeout(function(){
                        try {
                            if (window.SHO_buildStuecklisteHTML) {
                                window.SHO_buildStuecklisteHTML();
                                console.log('[SHO] Auto-Preis berechnet');
                            } else {
                                console.warn('[SHO] SHO_buildStuecklisteHTML nicht verfügbar');
                            }
                        } catch(e) { console.warn('[SHO] Auto-Preis Fehler:', e); }
                    }, 600);
                    // ── AUTO-MASS: Maßlinien automatisch anzeigen ──
                    setTimeout(function(){
                        try {
                            if (!window._SHO_DIM_MODE || window._SHO_DIM_MODE === 'off') {
                                window._SHO_DIM_MODE = 'house';
                            }
                            if (window.SHO_updateDimUI) window.SHO_updateDimUI();
                        } catch(e) { console.warn('[SHO] Auto-Maß Fehler:', e); }
                    }, 800);
                }catch(e){
                    console.warn('[SHO_doBuild] Rebuild-Finish Fehler:', e);
                }
            });
        } else {
            // Letzter Fallback: Polling (nur wenn Event-System nicht geladen)
            clearInterval(SHO.rbTimer);
            SHO.rbTimer=setInterval(function(){
                try{
                    if(SHO.konf && !SHO.konf._building){
                        clearInterval(SHO.rbTimer);
                        if(window.SHO3_buildModuleSlots) window.SHO3_buildModuleSlots();
                        SHO_updateInf();
                        _finishBuildSuccess();
                        if(window.SHO_refreshDimensions) SHO_refreshDimensions();
                        _onOverlaysReadySync();
                        // ── AUTO-PREIS: Fallback-Pfad ──
                        setTimeout(function(){
                            try {
                                if (window.SHO_buildStuecklisteHTML) {
                                    window.SHO_buildStuecklisteHTML();
                                    console.log('[SHO] Auto-Preis berechnet (Fallback)');
                                }
                            } catch(e) { console.warn('[SHO] Auto-Preis Fehler:', e); }
                        }, 600);
                        // ── AUTO-MASS: Maßlinien automatisch anzeigen ──
                        setTimeout(function(){
                            try {
                                if (!window._SHO_DIM_MODE || window._SHO_DIM_MODE === 'off') {
                                    window._SHO_DIM_MODE = 'house';
                                }
                                if (window.SHO_updateDimUI) window.SHO_updateDimUI();
                            } catch(e) { console.warn('[SHO] Auto-Maß Fehler:', e); }
                        }, 800);
                    }
                }catch(e){
                    clearInterval(SHO.rbTimer);
                    console.warn('[SHO_doBuild] Rebuild-Finish Fehler:', e);
                }
            },150);
        }
    }
}


// ── Responsive Viewport Detection ─────────────────────────────────────────────
function SHO_getViewportClass(){
    var w = window.innerWidth;
    var h = window.innerHeight;
    var isLandscape = w > h;
    var isMobile  = w <= 760 || (isLandscape && h <= 520 && w <= 950);
    var isTablet  = !isMobile && (w <= 1024);
    return {
        device: isMobile ? 'sho-mobile' : (isTablet ? 'sho-tablet' : 'sho-desktop'),
        orient: isLandscape ? 'sho-landscape' : 'sho-portrait'
    };
}

function SHO_applyViewportClasses(){
    var vp = SHO_getViewportClass();
    var cl = document.body.classList;
    ['sho-mobile','sho-tablet','sho-desktop'].forEach(function(c){ cl.remove(c); });
    ['sho-portrait','sho-landscape'].forEach(function(c){ cl.remove(c); });
    cl.add(vp.device);
    cl.add(vp.orient);
    // Hook for components that need to react to mobile/tablet placement
    try {
        window.dispatchEvent(new CustomEvent('sho:viewport', { detail: vp }));
    } catch(e) {}

    // On mobile portrait: panel transition needs display:block not display:none
    // We use transform-based hide instead — handled by CSS above.
    // When closing panel on mobile, still remove .on
}

function SHO_initResponsive(){
    // Ensure viewport meta tag is set for proper mobile scaling
    var vm = document.querySelector('meta[name="viewport"]');
    if(!vm){
        vm = document.createElement('meta');
        vm.name = 'viewport';
        document.head.appendChild(vm);
    }
    vm.content = 'width=device-width,initial-scale=1,viewport-fit=cover';

    // Apply classes immediately
    SHO_applyViewportClasses();

    // Update on resize and orientation change
    var _resizeTimer = null;
    window.addEventListener('resize', function(){
        clearTimeout(_resizeTimer);
        _resizeTimer = setTimeout(SHO_applyViewportClasses, 120);
    });
    window.addEventListener('orientationchange', function(){
        setTimeout(SHO_applyViewportClasses, 350);
    });

    // Add touch-friendly close: tap outside panel closes it on mobile
    document.addEventListener('touchstart', function(e){
        var vp = SHO_getViewportClass();
        if(vp.device !== 'sho-mobile' && vp.device !== 'sho-tablet') return;
        if(SHO.panelOpen === 'map') return;
        var panel = document.getElementById('sho-panel');
        var dock  = document.getElementById('sho-dock');
        var ctx   = document.getElementById('sho-ctx');
        if(!panel || !panel.classList.contains('on')) return;
        var target = e.target;
        if(!panel.contains(target) && (!dock || !dock.contains(target)) && (!ctx || !ctx.contains(target))){
            SHO_closePanel && SHO_closePanel();
        }
    }, {passive:true});
}

window.SHO_initResponsive = SHO_initResponsive;
window.SHO_applyViewportClasses = SHO_applyViewportClasses;

function SHO_updateInf(){
    // Sprache/Währung-Chip aktualisieren
    SHO_updateLangCurrChip();
    // Phase-1: Ampel aktualisieren
    if(window.SH_ampelRefresh) window.SH_ampelRefresh();
}

function SHO_getOpeningsCount(){
    try{
        if(window.SHO3 && SHO3.state && Array.isArray(SHO3.state.openings)){
            return SHO3.state.openings.length;
        }
    }catch(e){}
    try{
        return Object.keys((window.SHO && SHO.openMap) ? SHO.openMap : {}).length;
    }catch(e2){}
    return 0;
}

// ── Zentraler Preis-Chip-Update ───────────────────────────────────────────────
// Einzige Funktion die #sho-price beschreibt.
// Rufen beide auf: SHO_buildStuecklisteHTML UND update().
function SHO_updatePriceChip() {
    var _pel = document.getElementById('sho-price');
    if (!_pel) return;
    if (!window._SHO_CACHED_TOTAL_GBP) {
        // Stückliste noch nicht geöffnet/berechnet → neutraler Platzhalter
        if (_pel.dataset.last !== 'pending') {
            _pel.dataset.last = 'pending';
            _pel.innerHTML = '— <span style="font-size:0.7em;opacity:0.6;">'+t('price.label')+'</span>';
        }
        return;
    }
    var _c = window.SHO_CURR || {sym:'\u20ac', rate:1.0};
    var _v = Math.round(window._SHO_CACHED_TOTAL_GBP * _c.rate / 0.86 / 1000);
    var _key = String(_v) + _c.code;  // ändert sich auch bei Währungswechsel
    if (_pel.dataset.last === _key) return;
    _pel.dataset.last = _key;
    _pel.innerHTML = _v + ' <span>Tsd.\u200a' + _c.sym + '</span>';
}
window.SHO_updatePriceChip = SHO_updatePriceChip;

// ── Dock-Beschriftungen i18n-aktualisieren ────────────────────────────────────
function SHO_updateDockLabels(){
    // Dock-Labels und alle globalen data-i18n Textelemente aktualisieren
    document.querySelectorAll('[data-i18n]').forEach(function(el){
        var v=t(el.getAttribute('data-i18n')); if(v) el.textContent=v;
    });
    // Button-Tooltips
    document.querySelectorAll('[data-i18n-tip]').forEach(function(el){
        var v=t(el.getAttribute('data-i18n-tip')); if(v) el.title=v;
    });
}
window.SHO_updateDockLabels=SHO_updateDockLabels;

function SHO_updateLangCurrChip(){
    var curr=window.SHO_CURR||{code:'EUR',sym:'€',country:'DE'};
    var lang=window.SHO_LANG||{code:'de'};
    var cc=(curr.country||'DE').toUpperCase();
    // Text-Badge: nur Länderkürzel (kein CDN nötig)
    var flagEl=document.getElementById('sho-flag-img');
    if(flagEl){
        flagEl.textContent=cc;
    }
    var ccEl=document.getElementById('sho-curr-code');
    var lcEl=document.getElementById('sho-lang-code');
    if(ccEl)   ccEl.textContent=curr.code+' '+curr.sym;
    if(lcEl)   lcEl.textContent=cc+' · '+(lang.code||'de').toUpperCase();
    // Dock-Labels in neuer Sprache rendern
    SHO_updateDockLabels();
}

function SHO_initLangCurrChip(self){
    var chip=document.getElementById('sho-lang-curr');
    if(!chip)return;
    SHO_updateLangCurrChip();

    // Währungs-/Sprachen-Popup
    var _SH_CURR_INFO_local={
        EUR:{sym:'\u20ac',name:'Euro',flag:'\uD83C\uDDE9\uD83C\uDDEA'},
        GBP:{sym:'\u00a3',name:'Britisches Pfund',flag:'\uD83C\uDDEC\uD83C\uDDE7'},
        CHF:{sym:'Fr.',name:'Schweizer Franken',flag:'\uD83C\uDDE8\uD83C\uDDED'},
        NOK:{sym:'kr',name:'Norweg. Krone',flag:'\uD83C\uDDF3\uD83C\uDDF4'},
        SEK:{sym:'kr',name:'Schwed. Krone',flag:'\uD83C\uDDF8\uD83C\uDDEA'},
        DKK:{sym:'kr',name:'D\u00e4n. Krone',flag:'\uD83C\uDDE9\uD83C\uDDF0'},
        USD:{sym:'$',name:'US-Dollar',flag:'\uD83C\uDDFA\uD83C\uDDF8'},
        PLN:{sym:'z\u0142',name:'Poln. Zloty',flag:'\uD83C\uDDF5\uD83C\uDDF1'},
        CZK:{sym:'Kč',name:'Tschech. Krone',flag:'🇨🇿'},
        HUF:{sym:'Ft',name:'Ung. Forint',flag:'🇭🇺'},
        CAD:{sym:'CA$',name:'Kanad. Dollar',flag:'🇨🇦'},
        AUD:{sym:'A$',name:'Austr. Dollar',flag:'🇦🇺'},
        JPY:{sym:'¥',name:'Japan. Yen',flag:'🇯🇵'},
        CNY:{sym:'¥',name:'Chines. Yuan',flag:'🇨🇳'},
        INR:{sym:'₹',name:'Ind. Rupie',flag:'🇮🇳'}
    };
    // v7.19-UI: Kernmärkte + PL (weitere über SH_setCurrencyForCC / Welcome)
    var _CC2CURR={
        DE:'EUR',
        FR:'EUR',
        GB:'GBP',
        ES:'EUR',
        PL:'PLN'
    };
    var _CURR_RATES={EUR:1,GBP:0.86,CHF:0.97,NOK:11.5,SEK:11.3,DKK:7.46,
        PLN:4.30,CZK:25.0,HUF:395,USD:1.08,CAD:1.47,AUD:1.64,JPY:162,CNY:7.80,INR:91.0};

    // ── Flag-Emoji Helper (lokal) ─────────────────────────────────────────────
    function _ccToFlagEmoji(c){
        if(!c||c.length!==2)return '\uD83C\uDF0D';
        try{return String.fromCodePoint(0x1F1E0+c.charCodeAt(0)-65,0x1F1E0+c.charCodeAt(1)-65);}catch(e2){return '\uD83C\uDF0D';}
    }
    // v7.19-UI: DE, EN, FR, ES, PL (Fallback: en)
    var _CC2LANG_FB={
        DE:'de',
        FR:'fr',
        GB:'en',
        ES:'es',
        PL:'pl'
    };

    function _applyCountry(cc, popup){
        // ── Single Source of Truth: SH_setCurrencyForCC (snaphouse_welcome.js)
        if(window.SH_setCurrencyForCC){
            window.SH_setCurrencyForCC(cc);
        } else {
            var code=_CC2CURR[cc]||'EUR';
            var rate=_CURR_RATES[code]||1;
            var info=_SH_CURR_INFO_local[code]||{sym:code};
            var lang=_CC2LANG_FB[cc]||'en';
            window.SHO_CURR=window.SHO_CURR||{code:'EUR',sym:'\u20ac',rate:1.0,country:'DE'};
            window.SHO_CURR.code=code; window.SHO_CURR.sym=info.sym;
            window.SHO_CURR.rate=rate; window.SHO_CURR.country=cc;
            window.SHO_LANG=window.SHO_LANG||{code:'de'};
            window.SHO_LANG.code=lang;
        }
        try {
            if (window.SHO_LANG && window.SHO_LANG.code && (window.SHO_LANG.code === 'de' || window.SHO_LANG.code === 'en' || window.SHO_LANG.code === 'fr' || window.SHO_LANG.code === 'es' || window.SHO_LANG.code === 'pl')) {
                localStorage.setItem('sh_lang', window.SHO_LANG.code);
            }
        } catch (e) {}
        SHO_updateLangCurrChip();
        var _pElReset=document.getElementById('sho-price');
        if(_pElReset) _pElReset.dataset.last='';
        SHO_updatePriceChip();
        try{document.dispatchEvent(new Event('sho-lang-changed'));}catch(e){}
        if(popup&&popup.parentNode) popup.parentNode.removeChild(popup);
    }

    // Einmalig Popup-CSS injizieren
    if(!document.getElementById('sh-lc-flag-css')){
        var _fcs=document.createElement('style');
        _fcs.id='sh-lc-flag-css';
        _fcs.textContent=
            '#sh-lc-popup{position:fixed;z-index:9500;background:#fff;border-radius:14px;'+
            'box-shadow:0 8px 32px rgba(0,0,0,0.18);padding:12px;min-width:230px;max-height:440px;overflow:hidden;display:flex;flex-direction:column;}'+
            '#sh-lc-grid{overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;gap:3px;flex:1;margin:6px 0;}'+
            '.sh-lc-row{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;cursor:pointer;transition:background 0.1s;border:1.5px solid transparent;}'+
            '.sh-lc-row:hover{background:#F0F5F0;}'+
            '.sh-lc-row.sel{background:rgba(44,95,46,0.10);border-color:rgba(44,95,46,0.25);}'+
            '.sh-lc-flag{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;border-radius:4px;background:#E9EEF3;border:1px solid #D0D6DF;flex-shrink:0;font-size:0.58rem;font-weight:800;color:#1D1D1F;letter-spacing:0.03em;padding:0 3px;}'+
            '.sh-lc-cc{font-size:0.72rem;font-weight:700;color:#1D1D1F;min-width:20px;}'+
            '.sh-lc-cur{font-size:0.62rem;color:#6E6E73;white-space:nowrap;}';
        document.head.appendChild(_fcs);
    }

    chip.addEventListener('click',function(e){
        e.stopPropagation();
        var old=document.getElementById('sh-lc-popup');
        if(old){old.parentNode.removeChild(old);return;}

        var curCC=(window.SHO_CURR&&window.SHO_CURR.country)||'DE';
        var gridHtml=Object.keys(_CC2CURR).map(function(cc){
            var code=_CC2CURR[cc];
            var info=_SH_CURR_INFO_local[code]||{sym:code,name:code};
            var isSel=cc===curCC;
            return '<div class="sh-lc-row'+(isSel?' sel':'')+'" data-cc="'+cc+'" title="'+info.name+'">'+
                '<span class="sh-lc-flag">'+cc+'</span>'+
                '<span class="sh-lc-cc">'+cc+'</span>'+
                '<span class="sh-lc-cur">'+code+'\u202f'+info.sym+'</span>'+
            '</div>';
        }).join('');

        var popup=document.createElement('div');
        popup.id='sh-lc-popup';
        var rect=chip.getBoundingClientRect();
        popup.style.top=(rect.bottom+6)+'px';
        popup.style.right=(window.innerWidth-rect.right)+'px';
        popup.innerHTML=
            '<div style="font-size:0.68rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6E6E73;">\uD83C\uDF0D '+(t('shoc.lc_title')||'Language')+'</div>'+
            '<div id="sh-lc-grid">'+gridHtml+'</div>'+
            '<button class="sh-lc-close" id="sh-lc-close-btn">'+(t('shoc.lc_close')||'Close')+'</button>';
        document.body.appendChild(popup);

        document.getElementById('sh-lc-grid').addEventListener('click',function(ev){
            var row=ev.target.closest ? ev.target.closest('[data-cc]') : null;
            if(!row) for(var n=ev.target;n&&n!==this;n=n.parentNode){if(n.getAttribute&&n.getAttribute('data-cc')){row=n;break;}}
            if(!row) return;
            document.querySelectorAll('.sh-lc-row').forEach(function(r){r.classList.remove('sel');});
            row.classList.add('sel');
            _applyCountry(row.getAttribute('data-cc'), popup);
        });
        document.getElementById('sh-lc-close-btn').addEventListener('click',function(){
            if(popup.parentNode)popup.parentNode.removeChild(popup);
        });
        setTimeout(function(){
            document.addEventListener('click',function close(ev){
                if(!popup.contains(ev.target)&&ev.target!==chip){
                    if(popup.parentNode)popup.parentNode.removeChild(popup);
                    document.removeEventListener('click',close);
                }
            });
        },10);
    });

    // Speichern-Button
    var saveBtn=document.getElementById('sho-save-btn');
    if(saveBtn){
        saveBtn.addEventListener('click',function(){
            if(window.SH_KALK_saveProject){
                var name=prompt('Projektname eingeben:','Mein_SnapHouse_Projekt');
                if(name!==null){
                    window.SH_KALK_saveProject(name||'SnapHouse_Projekt');
                    SHO_toast('💾 Projekt gespeichert!');
                }
            } else {
                SHO_toast('⚠ Kalkulation nicht geladen');
            }
        });
    }
    // Laden-Button
    var loadBtn=document.getElementById('sho-load-btn');
    if(loadBtn){
        loadBtn.addEventListener('click',function(){
            if(window.SH_KALK_loadProject){
                window.SH_KALK_loadProject(null,function(p){
                    if(p){SHO_toast('📂 Projekt "'+p.name+'" geladen');}
                    else{SHO_toast('⚠ Laden fehlgeschlagen');}
                });
            }
        });
    }
    var orderBtn=document.getElementById('sho-order-btn');
    if(orderBtn){
        orderBtn.addEventListener('click',function(){
            SHO_ensureProjectMetaBeforePrint(function(){ SHO_printNFO({priceMode:'herrmann'}); });
        });
    }
    SHO_initCameraDebugTool();
}
function SHO_toast(msg){var tv=document.getElementById('sho-toast');if(!tv)return;tv.textContent=msg;tv.classList.add('on');clearTimeout(SHO.toastTimer);SHO.toastTimer=setTimeout(function(){tv.classList.remove('on');},2500);}

function SHO_forceStartCameraPreset(reason){
    var k = window.SHK || (window.SHO && SHO.konf) || null;
    if(!k || !k.orbit || !k.orbit.target) return false;
    var et = parseInt(k._etagen, 10) || 1;
    try {
        if(window.SHO && SHO.konf && SHO.konf._etagen != null) et = parseInt(SHO.konf._etagen, 10) || et;
    } catch(eEt) {}
    var p = et >= 2
        ? { yaw:23.20, pitch:-0.20, dist:23.50, fov:45.25, target:{ x:2.50, y:4.75, z:2.25 } }
        : { yaw:18.96, pitch:-3.80, dist:19.36, fov:44.00, target:{ x:2.40, y:5.05, z:3.02 } };
    try {
        if(k._showcaseAnim) k._showcaseAnim = null;
        if(k.orbit.minDist != null) k.orbit.minDist = Math.min(k.orbit.minDist, p.dist);
        if(k._zoomSafe) k._zoomSafe.minDist = Math.min(k._zoomSafe.minDist || p.dist, p.dist);
        k.orbit.yaw = p.yaw;
        k.orbit.pitch = p.pitch;
        k.orbit.dist = p.dist;
        if(k.orbit.target.set) k.orbit.target.set(p.target.x, p.target.y, p.target.z);
        else k.orbit.target = { x:p.target.x, y:p.target.y, z:p.target.z };
        if(typeof k.setCameraFovOverride === 'function') k.setCameraFovOverride(p.fov);
        else k._cameraFovOverride = p.fov;
        if(k._camNow && k._camNow.target && k._camNow.target.copy && k.orbit.target.clone) {
            k._camNow.yaw = p.yaw;
            k._camNow.pitch = p.pitch;
            k._camNow.dist = p.dist;
            k._camNow.target.copy(k.orbit.target);
        } else if(k.orbit.target.clone) {
            k._camNow = { yaw:p.yaw, pitch:p.pitch, dist:p.dist, target:k.orbit.target.clone() };
        }
        if(k.entity && k.entity.setPosition && k.entity.lookAt) {
            var yy = p.yaw * Math.PI / 180;
            var pp = p.pitch * Math.PI / 180;
            k.entity.setPosition(
                p.target.x + p.dist * Math.cos(pp) * Math.sin(yy),
                p.target.y + p.dist * Math.sin(pp),
                p.target.z + p.dist * Math.cos(pp) * Math.cos(yy)
            );
            k.entity.lookAt(k.orbit.target);
            if(k.entity.camera) k.entity.camera.fov = p.fov;
        }
        console.log('[SH_CAMERA] UI-Startpreset gesetzt', reason || '', { floors:et, preset:p });
        var _app = (k && k.app) || (window.SHO && window.SHO._self && window.SHO._self.app) || null;
        if (_app) {
            try { SHO_applyPreferredSkybox(_app); } catch (eSky) {}
        }
        return true;
    } catch(e) {
        console.warn('[SH_CAMERA] UI-Startpreset Fehler', e);
        return false;
    }
}

function SHO_initCameraDebugTool(){
    var btn = document.getElementById('sho-camdbg-btn');
    if(!btn || document.getElementById('sho-camdbg-panel')) return;
    var panel = document.createElement('div');
    panel.id = 'sho-camdbg-panel';
    panel.innerHTML = [
        '<div class="sho-camdbg-head">',
        '  <div><div class="sho-camdbg-title">Kamera Debug</div><div class="sho-camdbg-sub">Ansicht einstellen, dann Werte kopieren und mir schicken.</div></div>',
        '  <button class="sho-camdbg-close" id="sho-camdbg-close">×</button>',
        '</div>',
        '<div class="sho-camdbg-body">',
        '  <div class="sho-camdbg-grid">',
        '    <label class="sho-camdbg-row">Yaw <input id="camdbg-yaw" type="range" min="-180" max="180" step="0.1"><input id="camdbg-yaw-n" type="number" step="0.1"></label>',
        '    <label class="sho-camdbg-row">Pitch <input id="camdbg-pitch" type="range" min="-45" max="88" step="0.1"><input id="camdbg-pitch-n" type="number" step="0.1"></label>',
        '    <label class="sho-camdbg-row">Dist <input id="camdbg-dist" type="range" min="2" max="80" step="0.1"><input id="camdbg-dist-n" type="number" step="0.1"></label>',
        '    <label class="sho-camdbg-row">FOV <input id="camdbg-fov" type="range" min="20" max="80" step="0.1"><input id="camdbg-fov-n" type="number" step="0.1"></label>',
        '    <label class="sho-camdbg-row">Target X <input id="camdbg-tx" type="range" min="-20" max="20" step="0.05"><input id="camdbg-tx-n" type="number" step="0.05"></label>',
        '    <label class="sho-camdbg-row">Target Y <input id="camdbg-ty" type="range" min="-2" max="12" step="0.05"><input id="camdbg-ty-n" type="number" step="0.05"></label>',
        '    <label class="sho-camdbg-row">Target Z <input id="camdbg-tz" type="range" min="-20" max="20" step="0.05"><input id="camdbg-tz-n" type="number" step="0.05"></label>',
        '  </div>',
        '  <div class="sho-camdbg-actions">',
        '    <button id="sho-camdbg-refresh">Werte lesen</button>',
        '    <button id="sho-camdbg-copy" class="primary">Werte kopieren</button>',
        '    <button id="sho-camdbg-shot">Als Startansicht merken</button>',
        '    <button id="sho-camdbg-reset">Startanimation erneut</button>',
        '  </div>',
        '  <pre id="sho-camdbg-output">Noch keine Werte gelesen.</pre>',
        '</div>'
    ].join('');
    document.body.appendChild(panel);
    var ids = ['yaw','pitch','dist','fov','tx','ty','tz'];
    function shk(){ return window.SHK || (window.SHO && SHO.konf) || null; }
    function camEnt(){ return window.SHO && SHO.cam ? SHO.cam : (shk() && shk().entity); }
    function getState(){
        var k = shk(), cam = camEnt();
        if(!k || !k.orbit) return null;
        var o = k.orbit, t = o.target || {x:0,y:0,z:0};
        return {
            yaw:Number(o.yaw||0), pitch:Number(o.pitch||0), dist:Number(o.dist||0),
            fov: cam && cam.camera ? Number(cam.camera.fov||0) : 0,
            target:{ x:Number(t.x||0), y:Number(t.y||0), z:Number(t.z||0) },
            position: cam && cam.getPosition ? cam.getPosition() : null,
            mode: k._cameraMode || window.SH_CAMERA_MODE || 'human'
        };
    }
    function fmt(n){ return Number(n||0).toFixed(2); }
    function output(s){
        if(!s) return 'Kamera noch nicht bereit. Bitte erst Haus bauen und dann CAM öffnen.';
        var p = s.position;
        return [
            'SnapHouse Kamera-Werte',
            'mode: '+s.mode,
            'yaw: '+fmt(s.yaw),
            'pitch: '+fmt(s.pitch),
            'dist: '+fmt(s.dist),
            'fov: '+fmt(s.fov),
            'target: { x:'+fmt(s.target.x)+', y:'+fmt(s.target.y)+', z:'+fmt(s.target.z)+' }',
            p ? ('position: { x:'+fmt(p.x)+', y:'+fmt(p.y)+', z:'+fmt(p.z)+' }') : 'position: -',
            '',
            'Code-Vorschlag:',
            'yaw='+fmt(s.yaw)+', pitch='+fmt(s.pitch)+', dist='+fmt(s.dist)+', fov='+fmt(s.fov)+', target=('+fmt(s.target.x)+','+fmt(s.target.y)+','+fmt(s.target.z)+')'
        ].join('\n');
    }
    function setPair(id, v){
        var r=document.getElementById('camdbg-'+id), n=document.getElementById('camdbg-'+id+'-n');
        if(r) r.value = v;
        if(n) n.value = Number(v||0).toFixed(id === 'dist' || id === 'fov' ? 1 : 2);
    }
    function readToUi(){
        var s = getState();
        if(s){
            setPair('yaw', s.yaw); setPair('pitch', s.pitch); setPair('dist', s.dist); setPair('fov', s.fov);
            setPair('tx', s.target.x); setPair('ty', s.target.y); setPair('tz', s.target.z);
        }
        var out=document.getElementById('sho-camdbg-output'); if(out) out.textContent = output(s);
        return s;
    }
    function applyFromUi(){
        var k = shk(), cam = camEnt();
        if(!k || !k.orbit) return;
        function val(id){ var el=document.getElementById('camdbg-'+id); return el ? Number(el.value) : 0; }
        k.orbit.yaw = val('yaw');
        k.orbit.pitch = val('pitch');
        k.orbit.dist = val('dist');
        if(k.orbit.target && k.orbit.target.set) k.orbit.target.set(val('tx'), val('ty'), val('tz'));
        else k.orbit.target = {x:val('tx'), y:val('ty'), z:val('tz')};
        if(k && typeof k.setCameraFovOverride === 'function') k.setCameraFovOverride(val('fov'));
        else if(cam && cam.camera) cam.camera.fov = val('fov');
        if(k._camNow && k._camNow.target && k._camNow.target.copy && k.orbit.target) {
            k._camNow.yaw = k.orbit.yaw; k._camNow.pitch = k.orbit.pitch; k._camNow.dist = k.orbit.dist; k._camNow.target.copy(k.orbit.target);
        }
        readToUi();
    }
    ids.forEach(function(id){
        var r=document.getElementById('camdbg-'+id), n=document.getElementById('camdbg-'+id+'-n');
        function syncFrom(src, dst){ if(dst) dst.value = src.value; applyFromUi(); }
        if(r) r.addEventListener('input', function(){ syncFrom(r,n); });
        if(n) n.addEventListener('change', function(){ syncFrom(n,r); });
    });
    btn.addEventListener('click', function(){ panel.classList.toggle('on'); if(panel.classList.contains('on')) readToUi(); });
    var close=document.getElementById('sho-camdbg-close'); if(close) close.addEventListener('click', function(){ panel.classList.remove('on'); });
    var refresh=document.getElementById('sho-camdbg-refresh'); if(refresh) refresh.addEventListener('click', readToUi);
    var copy=document.getElementById('sho-camdbg-copy'); if(copy) copy.addEventListener('click', function(){
        var txt = output(readToUi());
        try { navigator.clipboard.writeText(txt); SHO_toast('Kamera-Werte kopiert'); }
        catch(e){ window.prompt('Kamera-Werte kopieren:', txt); }
    });
    var shot=document.getElementById('sho-camdbg-shot'); if(shot) shot.addEventListener('click', function(){
        var s=readToUi(); try{ localStorage.setItem('sh_cam_debug_last', JSON.stringify(s)); }catch(e){}
        SHO_toast('Startansicht-Werte gemerkt');
    });
    var reset=document.getElementById('sho-camdbg-reset'); if(reset) reset.addEventListener('click', function(){
        var k=shk(); if(k && typeof k._startShowcaseCamera === 'function') k._startShowcaseCamera(); else SHO_toast('Startanimation nicht verfügbar');
        setTimeout(readToUi, 900);
    });
}

// ── Öffnungen (Phase 2 Wand-Interaktion) ────────────────────────────────────
function SHO_initInter(self){
    try{
        // Sprache/Währung-Chip initialisieren
        try{SHO_initLangCurrChip(self);}catch(e){console.warn('[SHO] LangCurrChip:',e);}
        var canvas=document.querySelector('canvas');if(!canvas)return;
        SHO.matHov=new pc.StandardMaterial();SHO.matHov.diffuse=new pc.Color(0.18,0.42,0.20);SHO.matHov.emissive=new pc.Color(0.05,0.12,0.05);SHO.matHov.shininess=20;SHO.matHov.update();
        SHO.matSel=new pc.StandardMaterial();SHO.matSel.diffuse=new pc.Color(0.22,0.55,0.24);SHO.matSel.emissive=new pc.Color(0.06,0.16,0.06);SHO.matSel.shininess=30;SHO.matSel.update();
        var tip=document.getElementById('sho-tip');

        // ── Wiese + Himmel aufbauen ───────────────────────────────────────────
        SHO_buildMeadow(self.app);

        // ── Ray → Y=0 Ebene (Canvas-Koordinaten direkt) ──────────────────────
        function _rayHitY0(cx, cy){
            var cam=SHO.cam&&SHO.cam.camera; if(!cam) return null;
            var nr=new pc.Vec3(), fr=new pc.Vec3();
            cam.screenToWorld(cx, cy, 0.001, nr);
            cam.screenToWorld(cx, cy, 500,   fr);
            var dx=fr.x-nr.x, dy=fr.y-nr.y, dz=fr.z-nr.z;
            if(Math.abs(dy)<0.0001) return null;
            var t=-nr.y/dy;
            if(t<0||t>500) return null;
            return {x:nr.x+dx*t, z:nr.z+dz*t};
        }

        // ── Terrain-Drag via PlayCanvas app.mouse (Canvas-Koordinaten direkt) ─
        var _satDrag=false, _satAnchorX=0, _satAnchorZ=0;

        self.app.mouse.on(pc.EVENT_MOUSEDOWN, function(e){
            var sat=window.SHO3&&SHO3._sat;
            if(!sat||!sat.movingTerrain||e.button!==0) return;
            var hit=_rayHitY0(e.x, e.y); // e.x/e.y = Canvas-Koordinaten
            if(!hit) return;
            _satDrag=true;
            _satAnchorX=hit.x-(sat.terrainOffX||0);
            _satAnchorZ=hit.z-(sat.terrainOffZ||0);
            canvas.style.cursor='grabbing';
            e.event.stopPropagation();
        });

        self.app.mouse.on(pc.EVENT_MOUSEMOVE, function(e){
            var sat=window.SHO3&&SHO3._sat;
            if(sat&&sat.movingTerrain&&!_satDrag) canvas.style.cursor='grab';
            if(!_satDrag||!sat||!sat._satEntity) return;
            var hit=_rayHitY0(e.x, e.y);
            if(!hit) return;
            sat.terrainOffX=hit.x-_satAnchorX;
            sat.terrainOffZ=hit.z-_satAnchorZ;
        });

        self.app.mouse.on(pc.EVENT_MOUSEUP, function(e){
            if(_satDrag){
                _satDrag=false;
                var sat=window.SHO3&&SHO3._sat;
                canvas.style.cursor=sat&&sat.movingTerrain?'grab':'';
            }
        });

        // Standard wall-hover mousemove (non-capture, runs after terrain)
        canvas.addEventListener('mousemove',function(e){
            try{
                if(!SHO.cam||(SHO.konf&&SHO.konf._building))return;
                var sat=window.SHO3&&SHO3._sat;
                if(sat&&sat.movingTerrain) return; // terrain mode: skip wall hover
                var rect=canvas.getBoundingClientRect();
                var hit=SHO_pick(e.clientX-rect.left,e.clientY-rect.top);
                if(hit!==SHO.hovered){
                    // SHO3 übernimmt das Hover-Feedback — kein grüner Balken mehr
                    SHO.hovered=hit;
                    if(hit){canvas.style.cursor='pointer';}
                    else canvas.style.cursor='';
                }
                if(tip){if(hit){var op=SHO.openMap[hit.posKey];tip.textContent=hit.isCorner?'Corner gesperrt':(op?'Bearbeiten':'→ Klicken');tip.style.left=(e.clientX+12)+'px';tip.style.top=(e.clientY-10)+'px';tip.classList.add('on');}else tip.classList.remove('on');}
            }catch(err){}
        });
        canvas.addEventListener('click',function(e){try{if(!SHO.cam||(SHO.konf&&SHO.konf._building))return;
            var rect=canvas.getBoundingClientRect();var hit=SHO_pick(e.clientX-rect.left,e.clientY-rect.top);
            if(!hit) { SHO_closeCtx(self); SHO_closePanel(); }
            }catch(err){}});
        canvas.addEventListener('mouseleave',function(){try{_satDrag=false;if(SHO.hovered){SHO_restoreMat(SHO.hovered);SHO.hovered=null;}canvas.style.cursor='';if(tip)tip.classList.remove('on');}catch(err){}});
    }catch(e){}
}

// SHO_pick: Liest aus SHG.cells (einzige Quelle) mit wallReg-Fallback
function SHO_pick(mx,my){
    try{
        var cam=SHO.cam&&SHO.cam.camera; if(!cam)return null;
        var near=new pc.Vec3(),far=new pc.Vec3();
        cam.screenToWorld(mx,my,0.01,near);
        cam.screenToWorld(mx,my,500,far);
        var dir=new pc.Vec3().sub2(far,near).normalize();
        var ray=new pc.Ray(near,dir),best=null,bestD=Infinity,res=new pc.Vec3();

        // Primär: SHG.cells (einzige Quelle)
        var cells = window.SHG && window.SHG.cells;
        if(cells && Object.keys(cells).length > 0){
            Object.keys(cells).forEach(function(key){
                var cell=cells[key];
                if(!cell.entity||!cell.entity.enabled) return;
                var ry=((cell.ry%360)+360)%360;
                var hx=(ry===90||ry===270)?0.14:0.32;
                var hz=(ry===90||ry===270)?0.32:0.14;
                var aabb=new pc.BoundingBox(new pc.Vec3(cell.px,cell.py+1.55,cell.pz),new pc.Vec3(hx,1.55,hz));
                if(aabb.intersectsRay(ray,res)){
                    var d=res.distance(near);
                    if(d<bestD){bestD=d;best={
                        entity:cell.entity,posKey:cell.posKey,
                        px:cell.px,py:cell.py,pz:cell.pz,
                        ry:cell.ry,isCorner:false,
                        _shg:cell.entity._shg
                    };}
                }
            });
            // Corner aus wallReg ergänzen (nicht im SHG.cells)
            var reg=SHO.wallReg||[];
            for(var i=0;i<reg.length;i++){
                var w=reg[i];
                if(!w.isCorner||!w.entity||!w.entity.enabled) continue;
                var ry2=((w.ry%360)+360)%360,hx2=(ry2===90||ry2===270)?0.14:0.14,hz2=hx2;
                var aabb2=new pc.BoundingBox(new pc.Vec3(w.px,w.py+1.55,w.pz),new pc.Vec3(hx2,1.55,hz2));
                if(aabb2.intersectsRay(ray,res)){
                    var d2=res.distance(near);
                    if(d2<bestD){bestD=d2;best=w;}
                }
            }
            return best;
        }

        // Fallback: wallReg (wenn Grid noch nicht bereit)
        var regFB=SHO.wallReg||[];
        if(!regFB.length) return null;
        for(var j=0;j<regFB.length;j++){
            var wf=regFB[j]; if(!wf.entity||!wf.entity.enabled) continue;
            var ryf=((wf.ry%360)+360)%360,hxf=(ryf===90||ryf===270)?0.14:0.32,hzf=(ryf===90||ryf===270)?0.32:0.14;
            var aabbf=new pc.BoundingBox(new pc.Vec3(wf.px,wf.py+1.55,wf.pz),new pc.Vec3(hxf,1.55,hzf));
            if(aabbf.intersectsRay(ray,res)){var df=res.distance(near);if(df<bestD){bestD=df;best=wf;}}
        }
        return best;
    }catch(e){return null;}
}
function SHO_applyMat(w,mat){
    try{
        // Standard: kein direktes Umfärben der Wand-Module, um "grüne Wand"-Artefakte zu vermeiden.
        if(window.SH_DISABLE_WALL_TINT === undefined) window.SH_DISABLE_WALL_TINT = true;
        if(window.SH_DISABLE_WALL_TINT) return;
        if(w&&w.entity)w.entity.findComponents('render').forEach(function(rc){rc.meshInstances.forEach(function(mi){mi.material=mat;});});
    }catch(e){}
}
function SHO_restoreMat(w){try{if(!w||SHO.openMap[w.posKey])return;var mat=window.SHM&&window.SHM.mat;if(mat&&w.entity)w.entity.findComponents('render').forEach(function(rc){rc.meshInstances.forEach(function(mi){mi.material=mat;});});}catch(e){}}

function SHO_openCtx(self,w){
    try{
        var ci=document.getElementById('sho-ci');if(!ci)return;
        var k=SHO.konf,sys=k?k._sys:'250',wH=k?(k._wallHArr[0]||'XL'):'XL';
        var isSaddle=k&&k._roofType==='saddle',existOp=SHO.openMap[w.posKey];
        var html='<button class="sho-cc" id="sho-cclose">✕</button><div class="sho-ct">Wand-Modul</div><div class="sho-cs">Skylark '+sys+' · '+wH+'</div>';
        if(w.isCorner){html+='<div class="sho-corner"><div style="font-size:24px;margin-bottom:7px;">🔒</div><div style="font-size:0.72rem;color:#6E6E73;"><strong style="color:#C8A96E;display:block;margin-bottom:3px;">Corner — Gesperrt</strong>Strukturell tragend.</div></div>';ci.innerHTML=html;}
        else{
            var tabs=['Fenster','Türen'];if(isSaddle&&sys==='250')tabs.push('Dachfenster');
            html+='<div class="sho-tabs">'+tabs.map(function(tb,i){return '<button class="sho-tab'+(i===0?' on':'')+'" data-ti="'+i+'">'+tb+'</button>';}).join('')+'</div><div id="sho-cw"></div><div class="sho-acts" id="sho-cacts"></div>';
            ci.innerHTML=html;var picked=existOp?existOp.cat:null;
            function renderTab(ti){
                var area=document.getElementById('sho-cw'),acts=document.getElementById('sho-cacts');if(!area)return;
                var type=ti===0?'window':ti===1?'door':'skylight';
                var entries=type==='skylight'?SH_CAT.forSky(sys,k?k._span:'M'):SH_CAT.forWall(sys,wH,type);
                if(!entries.length){area.innerHTML='<div class="sho-nope">Keine Module verfügbar</div>';if(acts)acts.innerHTML='';return;}
                var cards='<div class="sho-cards">';
                entries.forEach(function(e){var ico=e.type==='window'?'🪟':e.type==='door'?'🚪':'☀️';var isI=picked&&picked.id===e.id;
                    cards+='<div class="sho-card'+(isI?' on':'')+'" data-eid="'+e.id+'">'+(isI?'<div class="sho-cbadge">✓</div>':'')+'<div class="sho-cico">'+ico+'</div><div class="sho-ctit">'+e.label+'</div><div class="sho-csub">'+e.hint+'</div><div class="sho-cdim">'+e.openW+' × '+e.openH+' mm</div></div>';
                });
                cards+='</div>';area.innerHTML=cards;
                area.querySelectorAll('.sho-card').forEach(function(card){
                    card.addEventListener('click',function(){
                        area.querySelectorAll('.sho-card').forEach(function(c){c.classList.remove('on');var b=c.querySelector('.sho-cbadge');if(b)b.remove();});
                        this.classList.add('on');picked=entries.find(function(e){return e.id===this.getAttribute('data-eid');}.bind(this));upActs();
                    });
                });
                function upActs(){if(!acts)return;var h='';if(picked)h+='<button class="sho-bins" id="sho-dins">Einsetzen</button>';if(existOp)h+='<button class="sho-brem" id="sho-drem">Entfernen</button>';acts.innerHTML=h;
                    var ins=document.getElementById('sho-dins'),rem=document.getElementById('sho-drem');
                    if(ins)ins.addEventListener('click',function(){if(picked)SHO_insert(self,w,picked);});
                    if(rem)rem.addEventListener('click',function(){SHO_remove(self,w);});
                }upActs();
            }
            renderTab(0);
            ci.querySelectorAll('.sho-tab').forEach(function(tb){tb.addEventListener('click',function(){ci.querySelectorAll('.sho-tab').forEach(function(x){x.classList.remove('on');});this.classList.add('on');renderTab(parseInt(this.getAttribute('data-ti')));});});
        }
        var ccl=document.getElementById('sho-cclose');if(ccl)ccl.addEventListener('click',function(){SHO_closeCtx(self);});
        var ctx=document.getElementById('sho-ctx');if(ctx){ctx.classList.add('on');makeDraggable(ctx);}
        SHO_applyMat(w,SHO.matSel);
    }catch(e){console.warn('[SHO] ctx:',e);}
}
function SHO_closeCtx(self){var ctx=document.getElementById('sho-ctx');if(ctx)ctx.classList.remove('on');if(SHO.selected){SHO_restoreMat(SHO.selected);SHO.selected=null;}}
function SHO_restoreAllWallBaseMats(){
    try{
        var base = window.SHM && SHM.mat;
        if(!base) return;
        var cells = (window.SHG && SHG.cells) ? SHG.cells : null;
        if(cells){
            Object.keys(cells).forEach(function(k){
                var c=cells[k];
                if(c&&c.entity&&c.entity.enabled!==false){
                    c.entity.findComponents('render').forEach(function(rc){
                        rc.meshInstances.forEach(function(mi){ mi.material=base; });
                    });
                }
            });
        }
        var reg = (window.SHO && SHO.wallReg) ? SHO.wallReg : [];
        reg.forEach(function(w){
            if(w&&w.entity&&w.entity.enabled!==false){
                w.entity.findComponents('render').forEach(function(rc){
                    rc.meshInstances.forEach(function(mi){ mi.material=base; });
                });
            }
        });
    }catch(e){}
}
function SHO_suppressHeatmapFlash(ms){
    try{
        var prev = !!window._shsHeatmapUserEnabled;
        var until = Date.now() + (ms || 1200);
        window._shsHeatmapRestoreActive = prev;
        window._shsHeatmapSuppressUntil = until;
        window._shsHeatmapActive = false;
        SHO_restoreAllWallBaseMats();
        setTimeout(function(){
            try{
                if(window._shsHeatmapSuppressUntil && window._shsHeatmapSuppressUntil > until) return;
                window._shsHeatmapSuppressUntil = 0;
                window._shsHeatmapActive = prev;
                window._shsHeatmapUserEnabled = prev;
                window._shsHeatmapRestoreActive = undefined;
                if(prev && window.SHS && SHS.ui && SHS.ui.refreshWallHeatmap){
                    SHS.ui.refreshWallHeatmap();
                }
            }catch(e2){}
        }, ms||1200);
    }catch(e){}
}
function SHO_insert(self,w,cat){try{var pk=w.posKey,old=SHO.openMap[pk];if(old){if(old.ph)old.ph.destroy();if(old.glb)old.glb.destroy();}if(w.entity)w.entity.enabled=false;var ph=SHO_placeholder(self,w,cat);SHO.openMap[pk]={cat:cat,ph:ph,glb:null,wd:w};SHO_closeCtx(self);SHO_suppressHeatmapFlash(1400);SHO_toast(cat.label+' eingesetzt');SHO_updateInf();if(window.SHO_refreshDimensions)SHO_refreshDimensions();}catch(e){}}
function SHO_remove(self,w){try{var pk=w.posKey,op=SHO.openMap[pk];if(!op)return;if(op.ph)op.ph.destroy();if(op.glb)op.glb.destroy();delete SHO.openMap[pk];if(w.entity)w.entity.enabled=true;SHO_closeCtx(self);SHO_suppressHeatmapFlash(900);SHO_toast('Öffnung entfernt');SHO_updateInf();if(window.SHO_refreshDimensions)SHO_refreshDimensions();}catch(e){}}
function SHO_clearAll(self){try{Object.keys(SHO.openMap).forEach(function(k){var op=SHO.openMap[k];if(op.ph)op.ph.destroy();if(op.glb)op.glb.destroy();if(op.wd&&op.wd.entity)op.wd.entity.enabled=true;});SHO.openMap={};}catch(e){}}
function SHO_placeholder(self,w,cat){try{var e=new pc.Entity('SHO_'+cat.id);e.addComponent('render',{type:'box'});var cols={window:[0.28,0.65,0.82],door:[0.82,0.52,0.20],skylight:[0.95,0.80,0.25]};var c=cols[cat.type]||[0.5,0.5,0.5];var mat=new pc.StandardMaterial();mat.diffuse=new pc.Color(c[0],c[1],c[2]);mat.opacity=0.75;mat.blendType=pc.BLEND_NORMAL;mat.update();e.render.meshInstances[0].material=mat;var wm=cat.blockMm/1000,hm=cat.openH/1000,dm=0.09,ry=((w.ry%360)+360)%360;if(ry===90||ry===270)e.setLocalScale(dm,hm,wm);else e.setLocalScale(wm,hm,dm);e.setPosition(w.px,w.py+hm/2,w.pz);var _opRoot=SHO.roots.openings||self.app.root;_opRoot.addChild(e);return e;}catch(e){return null;}}




// ── Hilfe / Assistent Panel (WikiHouse Design Guide Regeln) ──────────────────
// Wird auch von Fehlermeldungen als Kontexthilfe aufgerufen: window.SHO_showHelp(topic)

window.SHO_showHelp = function(topic) {
    // Panel öffnen und direkt zum Topic scrollen
    if(window.SHO && SHO._self) SHO_openPanel(SHO._self, 'hlp');
    if(topic) {
        setTimeout(function() {
            var el = document.getElementById('sh-help-' + topic);
            if(el) el.scrollIntoView({ behavior:'smooth', block:'start' });
        }, 150);
    }
};

function SHO_helpCurrentContext(){
    var sec = (window.SHO && SHO.panelOpen) ? SHO.panelOpen : 'hlp';
    if(sec==='geo') return { key:'config', topic:'design' };
    if(sec==='op') return { key:'openings', topic:'openings' };
    if(sec==='map') return { key:'site', topic:'envelope' };
    if(sec==='nfo' || sec==='stu') return { key:'overview', topic:'rules' };
    if(sec==='hlp') return { key:'help', topic:'quickstart' };
    return { key:'general', topic:'quickstart' };
}
function SHO_helpContextSignals(){
    var st = (window.SHO3 && SHO3.state) ? SHO3.state : {};
    var cfg = st.config || {};
    var k = (window.SHO && SHO.konf) ? SHO.konf : {};
    var ui = (window.SHO3 && SHO3.uiState) ? SHO3.uiState : {};
    var op = Array.isArray(st.openings) ? st.openings : [];
    var roofType = (k._roofType || cfg.roofType || 'saddle');
    var floors = Number(k._etagen || cfg.floors || 1) || 1;
    var dimMode = window._SHO_DIM_MODE || 'off';
    var lastFace = ui.lastFace || '';
    var isExpert = !!(st.mode && st.mode.expert);
    var hasSkylight = false;
    for(var i=0;i<op.length;i++){
        var o = op[i] || {};
        if(o.family==='skylight' || o.type==='skylight'){ hasSkylight = true; break; }
        if(o.face==='roof-front' || o.face==='roof-back' || o.wall==='roof-front' || o.wall==='roof-back'){ hasSkylight = true; break; }
    }
    return { roofType:roofType, floors:floors, dimMode:dimMode, lastFace:lastFace, isExpert:isExpert, hasSkylight:hasSkylight };
}
function SHO_helpContextBadgeParts(sig){
    var p = [];
    p.push((t('help.ctx_roof')||'Roof')+': '+sig.roofType);
    p.push((t('help.ctx_storey')||'Storeys')+': '+sig.floors);
    p.push((t('help.ctx_dim')||'Dimensioning')+': '+sig.dimMode);
    if(sig.lastFace) p.push((t('help.ctx_face')||'Face')+': '+sig.lastFace);
    if(sig.isExpert) p.push((t('help.ctx_expert')||'Expert')+': on');
    if(sig.hasSkylight) p.push((t('help.ctx_skylight')||'Skylight')+': yes');
    return p;
}
function SHO_helpSuggestedQuestions(ctxKey, sig){
    var lang = (window.SHO_LANG && window.SHO_LANG.code) || 'de';
    var q = {
        de:{
            config:[
                'Was ist der Unterschied zwischen Skylark 200 und 250?',
                'Welche Spannweiten sind im aktuellen System sinnvoll?',
                'Welche Dachform passt zu meinem Entwurf?'
            ],
            openings:[
                'Wie gross duerfen Oeffnungen in diesem Bereich sein?',
                'Welche Mindestabstaende gelten zwischen Oeffnungen?',
                'Wann braucht eine Oeffnung einen besonderen Lintel?'
            ],
            site:[
                'Wie nutze ich Orientierung und Verschattung im Lageplan?',
                'Welche Standortfaktoren sollte ich frueh pruefen?',
                'Was bedeutet der Standortkontext fuer die Planung?'
            ],
            overview:[
                'Welche Punkte muss ich vor der Freigabe pruefen?',
                'Welche Themen muessen mit Statik oder Planung geklaert werden?',
                'Was ist im Konfigurator enthalten und was nicht?'
            ],
            help:[
                'Wie starte ich am schnellsten mit WikiHouse?',
                'Welche Guide-Kapitel sollte ich zuerst lesen?',
                'Wie hilft mir der Assistent kontextbezogen?'
            ]
        },
        en:{
            config:[
                'What is the difference between Skylark 200 and 250?',
                'Which spans are sensible for this setup?',
                'Which roof type fits my design intent?'
            ],
            openings:[
                'How large can openings be in this context?',
                'Which minimum distances apply between openings?',
                'When does an opening need a special lintel?'
            ],
            site:[
                'How do orientation and shading affect the site plan?',
                'Which site factors should I verify early?',
                'What does site context mean for planning decisions?'
            ],
            overview:[
                'What should I verify before finalizing?',
                'Which topics require structural or planning review?',
                'What is included in the configurator and what is not?'
            ],
            help:[
                'What is the fastest way to start with WikiHouse?',
                'Which guide chapters should I read first?',
                'How does the assistant help with context?'
            ]
        },
        fr:{
            config:[
                'Quelle est la difference entre Skylark 200 et 250 ?',
                'Quelles portees sont pertinentes pour ce projet ?',
                'Quel type de toiture convient a mon concept ?'
            ],
            openings:[
                'Quelle taille d ouverture est possible ici ?',
                'Quelles distances minimales entre ouvertures ?',
                'Quand faut-il un linteau special ?'
            ],
            site:[
                'Comment utiliser orientation et ombrage sur le plan ?',
                'Quels facteurs de site verifier des le debut ?',
                'Quel impact du contexte de site sur la conception ?'
            ],
            overview:[
                'Que verifier avant la validation finale ?',
                'Quels sujets exigent une verification structurelle ?',
                'Que couvre le configurateur et que ne couvre-t-il pas ?'
            ],
            help:[
                'Quelle est la meilleure facon de commencer ?',
                'Quels chapitres du guide lire en premier ?',
                'Comment l assistant aide selon le contexte ?'
            ]
        },
        es:{
            config:[
                'Cual es la diferencia entre Skylark 200 y 250?',
                'Que luces son adecuadas para esta configuracion?',
                'Que tipo de cubierta encaja mejor con mi diseno?'
            ],
            openings:[
                'Que tamano pueden tener las aperturas aqui?',
                'Que distancias minimas hay entre aperturas?',
                'Cuando hace falta un lintel especial?'
            ],
            site:[
                'Como usar orientacion y sombreado en el plano?',
                'Que factores del sitio revisar al inicio?',
                'Como afecta el contexto del sitio a la planificacion?'
            ],
            overview:[
                'Que debo comprobar antes de finalizar?',
                'Que temas requieren revision estructural o tecnica?',
                'Que incluye el configurador y que no incluye?'
            ],
            help:[
                'Cual es la forma mas rapida de empezar?',
                'Que capitulos de la guia leer primero?',
                'Como ayuda el asistente segun el contexto?'
            ]
        },
        pl:{
            config:[
                'Czym różnią się Skylark 200 i 250?',
                'Jakie rozpiętości są sensowne w tym układzie?',
                'Jaki typ dachu pasuje do mojego projektu?'
            ],
            openings:[
                'Jak duże mogą być otwory w tym miejscu?',
                'Jakie minimalne odstępy obowiązują między otworami?',
                'Kiedy otwór wymaga specjalnego nadproża?'
            ],
            site:[
                'Jak wykorzystać orientację i nasłonecznienie na planie działki?',
                'Które czynniki lokalizacji sprawdzić na początku?',
                'Co kontekst działki oznacza dla planowania?'
            ],
            overview:[
                'Co zweryfikować przed finalizacją?',
                'Które kwestie wymagają oceny konstrukcyjnej lub planistycznej?',
                'Co zawiera konfigurator, a czego nie obejmuje?'
            ],
            help:[
                'Jak najszybciej zacząć z WikiHouse?',
                'Które rozdziały przewodnika przeczytać najpierw?',
                'Jak asystent pomaga w zależności od kontekstu?'
            ]
        }
    };
    var L = q[lang] || q.de;
    var base = (L[ctxKey] || L.help || []).slice(0,3);
    if(!sig) return base;
    var extras = [];
    if(sig.hasSkylight){
        extras.push({
            de:'Was muss ich bei Dachfenstern und Dachstruktur beachten?',
            en:'What should I check for skylights and roof structure?',
            fr:'Que verifier pour les fenetres de toit et la structure?',
            es:'Que revisar para lucernarios y estructura de cubierta?',
            pl:'Na co zwrócić uwagę przy oknach dachowych i konstrukcji dachu?'
        }[lang] || 'What should I check for skylights and roof structure?');
    }
    if(sig.floors >= 2){
        extras.push({
            de:'Welche zusaetzlichen Bracing-Regeln gelten fuer 2+ Geschosse?',
            en:'Which additional bracing rules apply for 2+ storeys?',
            fr:'Quelles regles de contreventement pour 2+ niveaux ?',
            es:'Que reglas adicionales de arriostramiento aplican para 2+ plantas?',
            pl:'Jakie dodatkowe zasady usztywnień obowiązują przy 2+ kondygnacjach?'
        }[lang] || 'Which additional bracing rules apply for 2+ storeys?');
    }
    if(sig.roofType === 'flat10' || sig.roofType === 'saddle'){
        extras.push({
            de:'Wie beeinflusst die gewaehlte Dachform Oeffnungen und Spannweiten?',
            en:'How does the selected roof type affect openings and spans?',
            fr:'Quel impact du type de toit sur ouvertures et portees ?',
            es:'Como afecta el tipo de cubierta a aperturas y luces?'
        }[lang] || 'How does the selected roof type affect openings and spans?');
    }
    if(sig.lastFace === 'roof-front' || sig.lastFace === 'roof-back'){
        extras.push({
            de:'Welche Regeln gelten genau fuer Oeffnungen auf dieser Dachflaeche?',
            en:'Which rules apply specifically to openings on this roof face?',
            fr:'Quelles regles pour les ouvertures sur cette face de toit ?',
            es:'Que reglas aplican a aperturas en esta cara de cubierta?',
            pl:'Jakie zasady dotyczą otworów na tej połaci dachu?'
        }[lang] || 'Which rules apply specifically to openings on this roof face?');
    }
    return extras.concat(base).slice(0,3);
}
function SHO_helpAssistantAsk(question, mode){
    if(!question) return;
    var q = String(question);
    var ctx = SHO_helpCurrentContext();
    var prefix = '['+(t('help.ctx_hint')||'Context')+': '+ctx.key+'] ';
    var full = prefix + q;
    function fire(){
        try{
            var A = window.SH_ASSISTANT;
            if(A){
                if(typeof A.show === 'function') A.show();
                else if(typeof A.open === 'function') A.open();
                if(typeof A.ask === 'function') A.ask(full, mode||'short');
                else if(typeof A.query === 'function') A.query(full, mode||'short');
                else if(typeof A.setInputAndSend === 'function') A.setInputAndSend(full);
                return;
            }
            if(typeof window._aideSearch === 'function'){
                var res = window._aideSearch(q);
                if(res && res.a){
                    var plain = String(res.a).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
                    if(plain.length > 420) plain = plain.slice(0,420)+'…';
                    SHO_toast(plain);
                    return;
                }
            }
            SHO_toast('⚠ Assistant not ready');
        }catch(e){
            console.warn('[SHO] Assistant ask failed', e);
        }
    }
    try{
        SHO_ensureV0AssistantModules(function(){
            fire();
        });
    }catch(e){
        fire();
    }
}
function SHO_buildHelpHTML() {
    return '';
}
function SHO_helpGuideProgress(pct, text){
    try{
        var p = Math.max(0, Math.min(100, Math.round(Number(pct)||0)));
        var bar = document.getElementById('sho-help-load-bar');
        var txt = document.getElementById('sho-help-load-text');
        if(bar) bar.style.width = p + '%';
        if(txt) txt.textContent = (text || 'Hilfe wird geladen...') + ' ' + p + '%';
    }catch(e){}
}
function SHO_mountHelpGuide(){
    var frame = document.getElementById('sho-help-guide-frame');
    if(!frame) return;
    var src = './snaphouse_guide_v3.html';
    try{
        var app = (window.pc && pc.Application && pc.Application.getApplication) ? pc.Application.getApplication() : null;
        if(app && app.assets){
            var a = app.assets.find('snaphouse_guide_v3.html') || app.assets.find('snaphouse_guide_v3');
            if(a){
                var u = (typeof a.getFileUrl === 'function') ? a.getFileUrl() : (a.file && a.file.url ? a.file.url : '');
                if(u) src = u;
            }
        }
    }catch(eResolve){}
    console.log('[SHO] Guide URL resolved:', src);
    try { window._SHO_HELP_GUIDE_LAST_SRC = src; } catch (eSrc) {}
    SHO_helpGuideProgress(8, 'Hilfe wird geladen...');
    if(window._SH_GUIDE_HTML_CACHE){
        try{
            var cached = String(window._SH_GUIDE_HTML_CACHE || '');
            try{ var _blob=new Blob([cached],{type:'text/html'}); frame.src=URL.createObjectURL(_blob); }catch(_be){ frame.srcdoc=cached; }
            frame.onload = function(){
                SHO_helpGuideProgress(100, 'Hilfe bereit');
                SHO_syncHelpGuideLang();
            };
            SHO_helpGuideProgress(84, 'Inhalt wird aufgebaut...');
            return;
        }catch(eCache){}
    }
    try{
        fetch(src, { cache: 'force-cache' })
            .then(function(res){
                if(!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
                SHO_helpGuideProgress(42, 'Inhalt empfangen...');
                return res.text();
            })
            .then(function(html){
                if(typeof html !== 'string' || !html.trim()) throw new Error('Leere Hilfe-Datei');
                window._SH_GUIDE_HTML_CACHE = html;
                SHO_helpGuideProgress(76, 'Inhalt wird aufgebaut...');
                try{ var _fblob=new Blob([html],{type:'text/html'}); frame.src=URL.createObjectURL(_fblob); }catch(_fbe){ frame.srcdoc=html; }
                frame.onload = function(){ SHO_helpGuideProgress(100, 'Hilfe bereit'); };
            })
            .catch(function(err){
                console.warn('[SHO] Hilfeportal konnte nicht geladen werden:', err);
                SHO_helpGuideProgress(100, 'Fehler beim Laden');
                var fallback = document.getElementById('sho-help-fallback-link');
                if(fallback){
                    fallback.href = '#';
                    fallback.onclick = function(ev){
                        try{ if(ev && ev.preventDefault) ev.preventDefault(); }catch(e){}
                        if(typeof window.SH_showAide === 'function'){
                            try { window.SH_showAide(function(){}); } catch(e2){}
                            return false;
                        }
                        try{ window.open(src, '_blank'); }catch(e3){}
                        return false;
                    };
                    fallback.style.display = 'inline-block';
                }
                try{
                    frame.srcdoc = '<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:16px;color:#333"><h3 style="margin:0 0 8px">Hilfe derzeit nicht direkt ladbar</h3><p style="margin:0 0 8px">Das Guide-Asset liefert HTTP 400 im Launch-Build.</p><p style="margin:0">Bitte den Link „Hilfe öffnen“ benutzen.</p></body></html>';
                }catch(eFrame){}
            });
    }catch(e){
        console.warn('[SHO] Hilfeportal init error:', e);
        SHO_helpGuideProgress(100, 'Fehler beim Laden');
    }
}
function SHO_bindHelpInteractionShield(){
    var panel = document.getElementById('sho-panel');
    if(!panel || panel.dataset.helpShieldBound === '1') return;
    panel.dataset.helpShieldBound = '1';
    var stop = function(e){
        try{ if(e && e.stopImmediatePropagation) e.stopImmediatePropagation(); }catch(x){}
        try{ if(e && e.stopPropagation) e.stopPropagation(); }catch(x2){}
    };
    ['mousedown','mouseup','mousemove','pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','wheel'].forEach(function(ev){
        panel.addEventListener(ev, stop, { capture:true, passive:false });
    });
}

// ── Statik Panel (deaktiviert — Icon aus Dock entfernt) ──────────────────────

function SHO_buildStatikHTML() {
    var pkg = window.SHS && SHS.state && SHS.state.exportPackage ? SHS.state.exportPackage : null;
    var ready = window.SHS && SHS.state && SHS.state.meta && SHS.state.meta.ready;

    // Hilfsfunktionen
    function sc(st) { return st==='ok'?'ok':st==='warn'?'warn':st==='fail'?'fail':'neutral'; }
    function sl(st) { return st==='ok'?t('sta.ok_lbl'):st==='warn'?t('sta.warn_lbl'):st==='fail'?t('sta.fail_lbl'):'—'; }
    function sico(st) { return st==='ok'?'✓':st==='warn'?'⚠':st==='fail'?'✗':'·'; }
    function rn(v,d){ var n=Number(v); return isNaN(n)?'—':n.toFixed(d!=null?d:2); }
    function wst(checks) {
        if (!checks || !checks.length) return 'neutral';
        var s='ok';
        for (var i=0;i<checks.length;i++){
            if(checks[i].status==='fail')return 'fail';
            if(checks[i].status==='warn')s='warn';
        }
        return s;
    }

    // Gesamt-Status ermitteln
    var totalStatus = 'neutral';
    var wallStatus = 'neutral', opStatus = 'neutral', memberStatus = 'neutral';
    var loads = (window.SHS && SHS.state && SHS.state.loads) ? SHS.state.loads : {};
    var dirs  = (window.SHS && SHS.state && SHS.state.wallDirections) ? SHS.state.wallDirections : {};
    var input = (window.SHS && SHS.state && SHS.state.input) ? SHS.state.input : {};

    if (pkg) {
        var gc = pkg.checks && pkg.checks.grouped ? pkg.checks.grouped : {};
        wallStatus   = wst(gc.walls   || []);
        opStatus     = wst(gc.openings|| []);
        memberStatus = wst(gc.members || []);
        // Gesamt
        var stati = [wallStatus, opStatus, memberStatus];
        totalStatus = stati.indexOf('fail')>=0 ? 'fail' : stati.indexOf('warn')>=0 ? 'warn' : 'ok';
    }

    // DE-Eingaben lesen
    var deIn = (window.SHS && SHS.state && SHS.state.input && SHS.state.input.de)
        ? SHS.state.input.de : {};
    var snowZ = deIn.snowZone || 2;
    var windZ = deIn.windZone || 2;
    var terrain = deIn.terrainCategory || 'III';
    var buildCat = deIn.buildingCategory || 'A';
    var loadMode = (input.loadMode || 'DE-V2');

    // Status-Banner
    var bannerCls = sc(totalStatus);
    var bannerTxt = totalStatus==='neutral' ? t('sta.neutral')
        : totalStatus==='ok' ? t('sta.ok')
        : totalStatus==='warn' ? t('sta.warn')
        : t('sta.fail');
    var bannerIco = totalStatus==='neutral'?'🛡️':totalStatus==='ok'?'✅':totalStatus==='warn'?'⚠️':'🚨';

    // Richtungswerte
    var dirX = dirs.x || {}, dirY = dirs.y || {};
    var dxTxt = dirX.qualifiedWalls != null
        ? dirX.qualifiedWalls + '/' + dirX.minQualifiedWalls + ' '+t('sta.walls')
        : '—';
    var dyTxt = dirY.qualifiedWalls != null
        ? dirY.qualifiedWalls + '/' + dirY.minQualifiedWalls + ' '+t('sta.walls')
        : '—';

    // Kritische Checks (max 6)
    var topChecks = (pkg && pkg.checks && pkg.checks.topCritical)
        ? pkg.checks.topCritical.filter(function(c){return c.status!=='ok';}).slice(0,6)
        : [];

    // HTML aufbauen
    var h = '';

    // Titel
    h += '<div class="sho-pt">Vorstatik <span class="sho-live"><span class="sho-live-dot"></span>Live</span></div>';
    h += '<div class="sho-ps">Qualitative Vorprüfung nach WikiHouse-Prinzipien&nbsp;·&nbsp;DIN EN 1990</div>';

    // Gesamt-Status Banner
    h += '<div class="shs-header">';
    h += '<span class="shs-status-badge shs-'+bannerCls+'">'+bannerIco+' '+bannerTxt+'</span>';
    h += '</div>';

    // Wenn noch kein Haus gebaut
    if (!ready || !pkg) {
        h += '<div class="shs-empty">';
        h += '<div class="shs-empty-ico">🏗️</div>';
        h += '<div style="font-size:0.76rem;font-weight:600;color:var(--shd);margin-bottom:6px;">'+t('sta.no_house')+'</div>';
        h += '<div>'+t('sta.no_house_hint')+'</div>';
        h += '</div>';
    } else {

        // 3 Ampel-Karten
        h += '<div class="shs-cards">';
        var cards3 = [
            { lbl:t('sta.walls'), ico:'🧱', st:wallStatus, sub: dirX.grade&&dirY.grade ? 'X:'+sc(dirX.grade)+' Y:'+sc(dirY.grade) : dxTxt },
            { lbl:t('sta.openings_lbl'), ico:'🪟', st:opStatus, sub: (input.openings||0) + ' '+t('sta.set_count') },
            { lbl:t('sta.members'), ico:'🏗️', st:memberStatus, sub:'Boden · Dach' }
        ];
        cards3.forEach(function(c3){
            h += '<div class="shs-card '+sc(c3.st)+'">';
            h += '<div class="shs-card-ico">'+c3.ico+'</div>';
            h += '<div class="shs-card-lbl">'+c3.lbl+'</div>';
            h += '<div class="shs-card-val '+sc(c3.st)+'">'+sico(c3.st)+' '+sl(c3.st)+'</div>';
            h += '<div class="shs-card-sub">'+c3.sub+'</div>';
            h += '</div>';
        });
        h += '</div>';

        // Lastansätze
        h += '<div class="sho-grp">';
        h += '<div class="sho-gtit">'+t('sta.loads')+'</div>';
        h += '<div class="shs-loads">';
        var loadItems = [
            { lbl:t('sta.snow'), val:rn(loads.snow,2), unit:'kN/m²', ico:'❄️' },
            { lbl:t('sta.wind'), val:rn(loads.wind,2), unit:'kN/m²', ico:'💨' },
            { lbl:t('sta.dead'), val:rn(loads.dead,2), unit:'kN/m²', ico:'🔩' },
            { lbl:t('sta.live'), val:rn(loads.live,2), unit:'kN/m²', ico:'🏠' }
        ];
        loadItems.forEach(function(li){
            h += '<div class="shs-load-item">';
            h += '<span class="shs-load-lbl">'+li.ico+' '+li.lbl+'</span>';
            h += '<span><span class="shs-load-val">'+li.val+'</span><span class="shs-load-unit">'+li.unit+'</span></span>';
            h += '</div>';
        });
        h += '</div>';

        // Aussteifungsrichtungen
        h += '<div style="border-top:1px solid rgba(0,0,0,0.06);padding-top:6px;margin-top:2px;">';
        [[t('sta.x_dir'), dirX], [t('sta.y_dir'), dirY]].forEach(function(dv){
            var dir=dv[1], lbl=dv[0];
            if (!dir || !dir.grade) return;
            var avgPct = dir.averageScore ? Math.round(dir.averageScore*100) : 0;
            var barColor = dir.grade==='ok'?'#16a34a':dir.grade==='warn'?'#d97706':'#dc2626';
            h += '<div class="shs-dir-row">';
            h += '<span class="shs-dir-lbl">'+lbl+'</span>';
            h += '<span class="shs-dir-val" style="color:'+barColor+'">'+(dv[0].indexOf('X')>=0?dxTxt:dyTxt)+'</span>';
            h += '</div>';
            h += '<div class="shs-bar-outer"><div class="shs-bar-inner" style="width:'+avgPct+'%;background:'+barColor+'"></div></div>';
        });
        h += '</div>';
        h += '</div>';

        // Kritische Hinweise
        if (topChecks.length > 0) {
            h += '<div class="sho-grp">';
            h += '<div class="sho-gtit">'+t('sta.hints')+' ('+topChecks.length+')</div>';
            topChecks.forEach(function(c){
                var cls = sc(c.status);
                h += '<div class="shs-check-row '+cls+'">';
                h += '<div class="shs-check-comp">'+escH(c.component||c.group||'—')+'</div>';
                h += '<div class="shs-check-msg">'+escH(c.message||'—')+'</div>';
                if (c.utilization != null) {
                    var pct=Math.min(100,Math.round((c.utilization||0)*100));
                    var bc=cls==='ok'?'#16a34a':cls==='warn'?'#d97706':'#dc2626';
                    h += '<div class="shs-bar-outer" style="margin-top:5px;"><div class="shs-bar-inner" style="width:'+pct+'%;background:'+bc+'"></div></div>';
                }
                h += '<span class="shs-check-pill '+cls+'">'+sl(c.status)+'</span>';
                h += '</div>';
            });
            h += '</div>';
        } else {
            h += '<div class="sho-grp"><div class="sho-gtit">'+t('sta.hints')+'</div>';
            h += '<div style="text-align:center;padding:10px;color:#16a34a;font-size:0.7rem;font-weight:600;">'+t('sta.no_crits')+'</div>';
            h += '</div>';
        }
    }

    // DE Standort-Einstellungen
    h += '<div class="sho-grp">';
    h += '<div class="sho-gtit">'+t('sta.location')+'</div>';
    h += '<div class="shs-input-row">';
    h += '<div><label style="font-size:0.6rem;color:#6E6E73;display:block;margin-bottom:3px;">'+t('sta.snow_zone')+'</label>';
    h += '<select class="sho-sel" id="shs-snow-zone" style="margin-bottom:0;">';
    [1,2,3].forEach(function(z){ h += '<option value="'+z+'"'+(snowZ==z?' selected':'')+'>Zone '+z+'</option>'; });
    h += '</select></div>';
    h += '<div><label style="font-size:0.6rem;color:#6E6E73;display:block;margin-bottom:3px;">'+t('sta.wind_zone')+'</label>';
    h += '<select class="sho-sel" id="shs-wind-zone" style="margin-bottom:0;">';
    [1,2,3,4].forEach(function(z){ h += '<option value="'+z+'"'+(windZ==z?' selected':'')+'>Zone '+z+'</option>'; });
    h += '</select></div>';
    h += '</div>';
    h += '<div class="shs-input-row" style="margin-top:5px;">';
    h += '<div><label style="font-size:0.6rem;color:#6E6E73;display:block;margin-bottom:3px;">'+t('sta.terrain_lbl')+'</label>';
    h += '<select class="sho-sel" id="shs-terrain" style="margin-bottom:0;">';
    [['II',t('sta.terrain_open')],['III',t('sta.terrain_suburb')],['IV',t('sta.terrain_city')]].forEach(function(t){
        h += '<option value="'+t[0]+'"'+(terrain===t[0]?' selected':'')+'>'+t[0]+' – '+t[1]+'</option>';
    });
    h += '</select></div>';
    h += '<div><label style="font-size:0.6rem;color:#6E6E73;display:block;margin-bottom:3px;">'+t('sta.usage')+'</label>';
    h += '<select class="sho-sel" id="shs-build-cat" style="margin-bottom:0;">';
    [['A',t('sta.use_a')],['B',t('sta.use_b')],['C',t('sta.use_c')]].forEach(function(c){
        h += '<option value="'+c[0]+'"'+(buildCat===c[0]?' selected':'')+'>'+c[0]+' – '+c[1]+'</option>';
    });
    h += '</select></div>';
    h += '</div>';
    h += '<div class="shs-input-row" style="margin-top:5px;">';
    h += '<div><label style="font-size:0.6rem;color:#6E6E73;display:block;margin-bottom:3px;">'+t('sta.loadmode')+'</label>';
    h += '<select class="sho-sel" id="shs-load-mode" style="margin-bottom:0;border-color:rgba(44,95,46,0.35);">';
    h += '<option value="DE-V2"'+(loadMode==='DE-V2'?' selected':'')+'>'+t('sta.mode_de')+'</option>';
    h += '<option value="basic"'+(loadMode==='basic'?' selected':'')+'>'+t('sta.mode_basic')+'</option>';
    h += '</select></div>';
    h += '<div></div>';
    h += '</div>';
    h += '<div class="shs-norm-note" style="margin-top:6px;">'+t('sta.disclaimer')+'</div>';
    h += '</div>';

    // Export-Buttons + Heatmap-Toggle
    h += '<div class="sho-grp">';
    h += '<div class="sho-gtit">'+t('sta.heatmap')+'</div>';
    h += '<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;">';
    h += '<div><div style="font-size:0.72rem;font-weight:500;color:#1D1D1F;">'+t('sta.heatmap_lbl')+'</div>';
    h += '<div style="font-size:0.62rem;color:#6E6E73;">'+t('sta.heatmap_sub')+'</div></div>';
    h += '<button id="shs-heatmap-toggle" style="width:44px;height:24px;border-radius:12px;border:none;cursor:pointer;flex-shrink:0;transition:background 0.2s;position:relative;background:rgba(0,0,0,0.12);">';
    h += '<span id="shs-heatmap-knob" style="position:absolute;top:2px;left:2px;width:20px;height:20px;background:#fff;border-radius:50%;transition:left 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.2);"></span>';
    h += '</button>';
    h += '</div></div>';

    h += '<div class="shs-export-btns">';
    h += '<button class="shs-btn-primary" id="shs-btn-detail">📄 Statiker JSON</button>';
    h += '<button class="shs-btn-secondary" id="shs-btn-json">⬇ Kompakt Export</button>';
    h += '</div>';

    return h;
}

function escH(s) {
    return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}


// ── NFO Combined Panel (Info + Flächen + Stückliste) ─────────────────────────

// Flächen-Berechnung aus aktuellen Konfigurationswerten
function SHO_calcAreas(sys,span,nfl,etg,rt,m){
    var smm={XXXS:2400,XXS:3000,XS:3600,S:4200,M:4800,L:5400};
    var spanM = (smm[span]||4800)/1000;    // Spannweite in m
    var lenM  = (nfl||1)*0.6;              // Länge in m
    var floors = etg||1;

    // Wandhöhe: aus State wenn verfügbar, sonst M=2.7m
    var wallHmm = 2700;
    try {
        var st = (window.SHO3&&SHO3.state&&SHO3.state.config) ? SHO3.state.config : {};
        var wh = (st.wallHeights&&st.wallHeights[0]) ? st.wallHeights[0] : null;
        if(!wh&&window.SHO&&SHO.konf&&SHO.konf._wallHArr) wh=SHO.konf._wallHArr[0];
        var wallHmap={S:2400,M:2700,L:3000,XL:3300};
        if(wh&&wallHmap[wh]) wallHmm=wallHmap[wh];
    } catch(e){}
    var wallHm = wallHmm/1000;

    // Grundfläche je Etage
    var floorArea = +(spanM * lenM).toFixed(2);
    var totalFloor = +(floorArea * floors).toFixed(2);

    // Dachfläche
    var roofArea;
    if(rt==='saddle'){
        // Satteldach 42°: beide Dachschenkel
        var halfSpan = spanM/2;
        var cos42 = Math.cos(42*Math.PI/180);
        var slopeLen = halfSpan/cos42;
        roofArea = +(2 * slopeLen * lenM).toFixed(2);
    } else if(rt==='flat10'){
        // Pultdach 10°
        var cos10 = Math.cos(10*Math.PI/180);
        roofArea = +(spanM/cos10 * lenM).toFixed(2);
    } else {
        // Flachdach / Plateau
        roofArea = +(spanM * lenM).toFixed(2);
    }

    // Wandfläche (brutto, vor Öffnungsabzug)
    var perimeter = 2*(spanM + lenM);
    var wallArea  = +(perimeter * wallHm * floors).toFixed(2);

    // Öffnungsfläche
    var openArea = 0;
    try {
        var oMap = SHO.openMap || {};
        Object.keys(oMap).forEach(function(k){
            var op = oMap[k];
            if(op&&op.def){
                openArea += (op.def.openW||0)/1000 * (op.def.openH||0)/1000;
            }
        });
    } catch(e){}
    openArea = +openArea.toFixed(2);

    return {floorArea:floorArea,totalFloor:totalFloor,roofArea:roofArea,
            wallArea:wallArea,openArea:openArea,spanM:spanM,lenM:lenM,
            floors:floors,wallHm:wallHm};
}

function SHO_buildNFOPanelHTML(sys,span,nfl,etg,rt,m){
    var smm={XXXS:2400,XXS:3000,XS:3600,S:4200,M:4800,L:5400};
    var oc2=SHO_getOpeningsCount();
    var rtN={saddle:t('roof.saddle'),flat10:t('roof.flat10'),flat:t('roof.flat'),flat1:t('roof.flat1')};
    var mN={osb:'OSB',plywood:'Sperrholz',pencil:'Bleistift',outline:'Konturen'};

    function row(l,v){
        return '<div class="sho-nfo-row"><span class="sho-nfo-row-l">'+l+'</span><span class="sho-nfo-row-v">'+v+'</span></div>';
    }
    function fmt2(v){ return v.toFixed(2).replace('.',','); }

    var a = SHO_calcAreas(sys,span,nfl,etg,rt,m);

    // Action buttons
    var btns = '<div class="sho-nfo-actions">'+
        '<button id="sho-nfo-print-btn" style="padding:9px 0;background:linear-gradient(135deg,#2C5F2E,#1A3A1C);color:#fff;border:none;border-radius:10px;font-size:0.75rem;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(44,95,46,0.3);">'+t('nfo.print_btn')+'</button>'+
        '<button id="sho-nfo-save-btn" style="padding:9px 0;background:#F5F5F7;color:#1D1D1F;border:1.5px solid #E0E0E5;border-radius:10px;font-size:0.75rem;font-weight:600;cursor:pointer;">'+t('tpl.save')+'</button>'+
        '</div>';

    // Areas section
    var areaSection =
        '<div class="sho-nfo-card">'+
        '<div class="sho-nfo-title">'+t('nfo.area_hdr')+' · m²</div>'+
        row(t('nfo.floor_area'), fmt2(a.floorArea)+' m²')+
        row(t('nfo.total_area'), '<strong>'+fmt2(a.totalFloor)+' m²</strong>')+
        row(t('nfo.roof_area'),  fmt2(a.roofArea)+' m²')+
        row(t('nfo.wall_area'),  fmt2(a.wallArea)+' m²')+
        (a.openArea>0 ? row(t('nfo.opening_area'), fmt2(a.openArea)+' m²') : '')+
        '</div>';

    // Config section
    var cfgSection =
        '<div class="sho-nfo-card">'+
        '<div class="sho-nfo-title">'+t('nfo.config_hdr')+'</div>'+
        row(t('nfo.system'),'Skylark '+sys)+
        row(t('nfo.span'),span+' — '+(smm[span]||'?')+' mm')+
        row(t('nfo.length'),nfl+' × 600 = '+(nfl*600)+' mm')+
        row(t('nfo.floors'),etg||1)+
        row(t('nfo.roof'),rtN[rt]||rt)+
        row(t('nfo.mat'),mN[m]||'—')+
        row(t('nfo.openings'),oc2)+
        '</div>';

    var kpis =
        '<div class="sho-nfo-kpis">'+
            '<div class="sho-nfo-kpi"><div class="sho-nfo-kpi-v">'+fmt2(a.totalFloor)+' m²</div><div class="sho-nfo-kpi-l">'+t('nfo.total_area')+'</div></div>'+
            '<div class="sho-nfo-kpi"><div class="sho-nfo-kpi-v">'+fmt2(a.roofArea)+' m²</div><div class="sho-nfo-kpi-l">'+t('nfo.roof_area')+'</div></div>'+
            '<div class="sho-nfo-kpi"><div class="sho-nfo-kpi-v">'+fmt2(a.wallArea)+' m²</div><div class="sho-nfo-kpi-l">'+t('nfo.wall_area')+'</div></div>'+
            '<div class="sho-nfo-kpi"><div class="sho-nfo-kpi-v">'+oc2+'</div><div class="sho-nfo-kpi-l">'+t('nfo.openings')+'</div></div>'+
        '</div>';

    return '<div class="sho-pt">'+t('dock.nfo')+'</div>'+
        '<div class="sho-ps">'+t('dock.nfo_tip')+'</div>'+
        '<div class="sho-nfo-shell">'+
            btns+
            kpis+
            areaSection+
            cfgSection+
            SHO_buildStuecklisteHTML()+
        '</div>';
}

function SHO_printEsc(s){
    return String(s === undefined || s === null ? '' : s)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
        .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function SHO_printNum(n,dec){
    var d = dec===undefined ? 2 : dec;
    return Number(n||0).toFixed(d).replace('.',',');
}
function SHO_printMoney(v){
    var c = window.SHO_CURR || {sym:'€',rate:1};
    var val = (Number(v)||0) * (Number(c.rate)||1);
    return val.toFixed(2).replace('.',',') + ' ' + (c.sym||'€');
}
function SHO_printFileName(s){
    return String(s || 'SnapHouse_Projekt')
        .replace(/[^a-zA-Z0-9_\-äöüÄÖÜß ]/g,'_')
        .replace(/\s+/g,'_');
}
function SHO_getPrintCompany(){
    var c = (window.SH_CONFIG && SH_CONFIG.COMPANY) || {};
    return {
        name: c.name || 'HERRMANN SARL',
        legal_form: c.legal_form || 'SARL',
        address: c.address || '42 Rue d\\\'Emmersweiler',
        zip_city: c.zip_city || '57600 Forbach',
        country: (c.country && (c.country.de || c.country.fr)) || 'France',
        siren: c.siren || '882 176 530',
        manager: c.manager || 'Michael Herrmann',
        website: c.website || 'https://www.herrmann-sarl.fr',
        email: c.email || 'contact@herrmann-sarl.fr'
    };
}
function SHO_getPrintProjectCore(){
    var st = (window.SHO3&&SHO3.state&&SHO3.state.config)||{};
    var kf = (window.SHO&&SHO.konf)||window.SHK||{};
    return {
        system: kf._sys || st.system || '250',
        span: kf._span || st.span || 'M',
        lengthModules: kf._nFloor || st.moduleLength || 8,
        floors: kf._etagen || st.floors || 1,
        roofType: kf._roofType || st.roofType || 'saddle',
        material: kf._mat || st.material || 'osb',
        wallHeights: (kf._wallHArr && kf._wallHArr.slice()) || st.wallHeights || ['XL','XL','XL']
    };
}
function SHO_getHouseBoundsFromEntities(){
    var kf = window.SHK || (window.SHO && SHO.konf);
    var ents = kf && Array.isArray(kf._entities) ? kf._entities : [];
    var min = new pc.Vec3( 1e9, 1e9, 1e9);
    var max = new pc.Vec3(-1e9,-1e9,-1e9);
    var found = 0;
    for(var i=0;i<ents.length;i++){
        var e = ents[i];
        if(!e || !e.enabled) continue;
        var list = [];
        try{
            if(e.render && e.render.meshInstances) list = e.render.meshInstances;
            else if(e.model && e.model.meshInstances) list = e.model.meshInstances;
        }catch(err){}
        for(var j=0;j<list.length;j++){
            var mi = list[j];
            if(!mi || !mi.aabb) continue;
            var a = mi.aabb;
            min.x = Math.min(min.x, a.getMin().x); min.y = Math.min(min.y, a.getMin().y); min.z = Math.min(min.z, a.getMin().z);
            max.x = Math.max(max.x, a.getMax().x); max.y = Math.max(max.y, a.getMax().y); max.z = Math.max(max.z, a.getMax().z);
            found++;
        }
    }
    if(!found){
        var p = SHO_getPrintProjectCore();
        var smm={XXXS:2.4,XXS:3.0,XS:3.6,S:4.2,M:4.8,L:5.4};
        var width = smm[p.span] || 4.8;
        var len = (p.lengthModules||8) * 0.6;
        var h = (p.wallHeights[0]==='S'?2.1:p.wallHeights[0]==='M'?2.4:p.wallHeights[0]==='L'?2.7:3.0);
        min.set(0,0,0); max.set(width,h,len);
    }
    return {
        min:min,max:max,
        widthMm: Math.round((max.x-min.x)*1000),
        depthMm: Math.round((max.z-min.z)*1000),
        heightMm: Math.round((max.y-min.y)*1000),
        center: new pc.Vec3((min.x+max.x)/2,(min.y+max.y)/2,(min.z+max.z)/2)
    };
}
function SHO_fitPrintDistance(viewW, viewH, fovDeg, aspect, margin){
    var vf = (Number(fovDeg) || 42) * Math.PI / 180;
    var hf = 2 * Math.atan(Math.tan(vf * 0.5) * Math.max(0.1, aspect || 1.6));
    var byH = viewH / (2 * Math.tan(vf * 0.5));
    var byW = viewW / (2 * Math.tan(hf * 0.5));
    return Math.max(byH, byW) * (margin || 1.38);
}
function SHO_getPrintScreenBounds(camEnt, bounds, canvas){
    if(!camEnt || !camEnt.camera || !bounds || !canvas) return null;
    var pts = [
        new pc.Vec3(bounds.min.x,bounds.min.y,bounds.min.z),
        new pc.Vec3(bounds.min.x,bounds.min.y,bounds.max.z),
        new pc.Vec3(bounds.min.x,bounds.max.y,bounds.min.z),
        new pc.Vec3(bounds.min.x,bounds.max.y,bounds.max.z),
        new pc.Vec3(bounds.max.x,bounds.min.y,bounds.min.z),
        new pc.Vec3(bounds.max.x,bounds.min.y,bounds.max.z),
        new pc.Vec3(bounds.max.x,bounds.max.y,bounds.min.z),
        new pc.Vec3(bounds.max.x,bounds.max.y,bounds.max.z)
    ];
    var minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9, found=0;
    for(var i=0;i<pts.length;i++){
        try{
            var s = camEnt.camera.worldToScreen(pts[i], canvas.width, canvas.height);
            if(!s || !isFinite(s.x) || !isFinite(s.y)) continue;
            minX=Math.min(minX,s.x); maxX=Math.max(maxX,s.x);
            minY=Math.min(minY,s.y); maxY=Math.max(maxY,s.y);
            found++;
        }catch(e){}
    }
    if(!found) return null;
    return {
        minX:minX,
        maxX:maxX,
        minY:minY,
        maxY:maxY
    };
}
function SHO_getPrintDimScreenLine(camEnt, bounds, canvas, view){
    if(!camEnt || !camEnt.camera || !bounds || !canvas || !view) return null;
    var y = bounds.min.y;
    var pts;
    var camPos = null;
    try { camPos = camEnt.getPosition ? camEnt.getPosition() : null; } catch(ePos) {}
    if(view.id === 'east' || view.id === 'west'){
        var xFace = bounds.center.x;
        if(camPos) xFace = camPos.x < bounds.center.x ? bounds.min.x : bounds.max.x;
        pts = [
            new pc.Vec3(xFace, y, bounds.min.z),
            new pc.Vec3(xFace, y, bounds.max.z)
        ];
    } else {
        var zFace = bounds.center.z;
        if(camPos) zFace = camPos.z < bounds.center.z ? bounds.min.z : bounds.max.z;
        pts = [
            new pc.Vec3(bounds.min.x, y, zFace),
            new pc.Vec3(bounds.max.x, y, zFace)
        ];
    }
    try{
        var a = camEnt.camera.worldToScreen(pts[0], canvas.width, canvas.height);
        var b = camEnt.camera.worldToScreen(pts[1], canvas.width, canvas.height);
        if(!a || !b || !isFinite(a.x) || !isFinite(b.x) || !isFinite(a.y) || !isFinite(b.y)) return null;
        return {
            x1: Math.min(a.x,b.x),
            x2: Math.max(a.x,b.x),
            y: Math.max(a.y,b.y)
        };
    }catch(e){}
    return null;
}
function SHO_drawDimOverlayOnCapture(srcCanvas,bounds,view){
    view = view || {};
    var viewLabel = view.name || view.label || '';
    var out = document.createElement('canvas');
    out.width = srcCanvas.width; out.height = srcCanvas.height;
    var cx = out.getContext('2d');
    var sb0 = view.screenBounds || null;
    var fit = {scale:1, dx:0, dy:0};
    if(sb0 && isFinite(sb0.minX) && isFinite(sb0.maxX) && isFinite(sb0.minY) && isFinite(sb0.maxY)){
        var bw = Math.max(1, sb0.maxX - sb0.minX);
        var bh = Math.max(1, sb0.maxY - sb0.minY);
        var target = {
            minX: out.width * 0.09,
            maxX: out.width * 0.91,
            minY: out.height * 0.14,
            maxY: out.height * 0.83
        };
        var sx = (target.maxX - target.minX) / bw;
        var sy = (target.maxY - target.minY) / bh;
        fit.scale = Math.min(sx, sy, 1.85);
        fit.scale = Math.max(0.45, fit.scale);
        var desiredCx = (target.minX + target.maxX) * 0.5;
        // Zweigeschossige Häuser tiefer im Bild platzieren, damit das Dach nicht angeschnitten wird.
        var tallHouse = bounds && bounds.heightMm > Math.max(bounds.widthMm || 0, bounds.depthMm || 0) * 0.72;
        var desiredCy = target.minY + (target.maxY - target.minY) * (tallHouse ? 0.61 : 0.56);
        fit.dx = desiredCx - ((sb0.minX + sb0.maxX) * 0.5) * fit.scale;
        fit.dy = desiredCy - ((sb0.minY + sb0.maxY) * 0.5) * fit.scale;
    }
    cx.drawImage(srcCanvas,fit.dx,fit.dy,out.width*fit.scale,out.height*fit.scale);
    var pad = Math.round(out.width * 0.04);
    var boxW = Math.round(out.width * 0.3);
    var boxH = Math.round(out.height * 0.2);
    cx.fillStyle = 'rgba(255,255,255,0.92)';
    cx.fillRect(pad,pad,boxW,boxH);
    cx.strokeStyle = '#1f2937';
    cx.lineWidth = 2;
    cx.strokeRect(pad,pad,boxW,boxH);
    cx.fillStyle = '#111827';
    cx.font = 'bold 24px Arial, sans-serif';
    cx.fillText(viewLabel, pad+14, pad+30);
    cx.font = '18px Arial, sans-serif';
    cx.fillText('Breite: ' + bounds.widthMm + ' mm', pad+14, pad+66);
    cx.fillText('Tiefe: ' + bounds.depthMm + ' mm',  pad+14, pad+94);
    cx.fillText('Höhe: ' + bounds.heightMm + ' mm',  pad+14, pad+122);

    return out.toDataURL('image/png');
}
function SHO_collectQtyMap(){
    var qty = {};
    try{
        var entities=window.SHO&&SHO._self&&SHO._self.app?SHO._self.app.root.find(function(n){return !!(n.model||n.render);}):[];
        var arr=Array.isArray(entities)?entities:(entities?[entities]:[]);
        arr.forEach(function(en){
            if(!en||!en.name)return;
            var k=window.SHO_entToKey?window.SHO_entToKey(en.name):en.name;
            if(k&&window.SHO_BLOCKS&&window.SHO_BLOCKS[k]) qty[k]=(qty[k]||0)+1;
        });
    }catch(e){}
    if(Object.keys(qty).length===0 && window._SHO_LAST_QTY) qty = window._SHO_LAST_QTY;
    return qty;
}
function SHO_buildBOMRows(qty){
    var rows = [];
    var total = 0, totalKg = 0, totalVol = 0;
    var data = window.SH_KALK_DATA || {};
    var hasVolume = false;
    Object.keys(qty).sort().forEach(function(k){
        var q = qty[k]||0;
        var b = window.SHO_BLOCKS && window.SHO_BLOCKS[k];
        var d = data[k] || {};
        var unit = b && b.tc ? Number(b.tc) : 0;
        var pos = unit * q;
        var kgPer = Number(d.ms || 0);
        var kg = kgPer * q;
        // optional volume support: uses existing block fields if available
        var volPer = Number((b && (b.vol || b.volume || b.m3)) || 0);
        var vol = volPer * q;
        if (volPer > 0) hasVolume = true;
        total += pos;
        totalKg += kg;
        totalVol += vol;
        rows.push({
            key:k, qty:q, type:(b&&b.ty)||'-', name:(b&&b.ds)||k, unit:unit, pos:pos, kg:kg, vol:vol
        });
    });
    return {rows:rows,total:total,totalKg:totalKg,totalVol:totalVol,hasVolume:hasVolume};
}
function SHO_buildKalkRows(qty){
    var rows = [];
    var sum = {mat:0,mach:0,energy:0,asm:0,net:0,gross:0,kg:0};
    var K = window.SH_KALK || {};
    var data = window.SH_KALK_DATA || {};
    var vat = Number(K.pVAT||19);
    Object.keys(qty).sort().forEach(function(k){
        var d = data[k];
        var q = Number(qty[k]||0);
        if(!d || !q) return;
        var pWood = Number((K.wood === 'sph' ? K.pWoodSph : K.pWoodOsb) || K.pWood || 23.04);
        var pI250 = Number(K.pInsMw || K.pI250 || 6.34), pI200 = Number(K.pInsPe || K.pI200 || 5.18);
        var pNails = Number(K.pNails||6.91), pMach = Number(K.pMach||83.36);
        var pLab = Number(K.pLabour||83.36), pKwh = Number(K.pKwh||0.35);
        var kwhPerMh = Number(K.kwhPerMachHour||12);
        var insulRate = k.indexOf('250') !== -1 ? pI250 : pI200;
        var mat = (d.sh*pWood + d.im*insulRate + d.fp*pNails) * q;
        var mach = (d.mh*pMach) * q;
        var energy = (d.mh*kwhPerMh*pKwh) * q;
        var asm = (d.ah*pLab) * q;
        var net = mat + mach + energy + asm;
        var gross = net * (1 + vat/100);
        var kg = Number(d.ms || 0) * q;
        sum.mat += mat; sum.mach += mach; sum.energy += energy; sum.asm += asm; sum.net += net; sum.gross += gross;
        sum.kg += kg;
        rows.push({key:k,qty:q,mat:mat,mach:mach,energy:energy,asm:asm,net:net,gross:gross,kg:kg});
    });
    return {rows:rows,sum:sum,vat:vat};
}

function SHO_applyHerrmannPricesForOrder(){
    try {
        if (window.SH_KALK_applyHerrmannPrices) {
            window.SH_KALK_applyHerrmannPrices(false);
            return true;
        }
    } catch(e) {}
    return false;
}

function SHO_getHerrmannPriceMeta(){
    try {
        if (window.SH_KALK_getHerrmannMeta) return window.SH_KALK_getHerrmannMeta() || {};
    } catch(e) {}
    return window.SH_HERRMANN_PRICE_META || {};
}
function SHO_openingCatLabel(catId){
    try {
        if (window.SHO3 && SHO3.cat && typeof SHO3.cat.byId === 'function') {
            var c = SHO3.cat.byId(catId);
            if (c && (c.label || c.name)) return String(c.label || c.name);
        }
    } catch (eC) {}
    var fb = {
        'win-1': 'Fenster 600', 'win-2': 'Fenster 1200', 'win-3': 'Fenster 600 hoch', 'win-4': 'Fenster 1200 hoch',
        'door-1': 'Tür 1200', 'door-2': 'Tür 2400', 'sky-s': 'Dachfenster 1200'
    };
    return fb[catId] || String(catId || '—');
}
function SHO_planFaceUiName(face, L){
    var f = String(face || '');
    var m = {
        top: L.planFaceTop, bottom: L.planFaceBottom, left: L.planFaceLeft, right: L.planFaceRight,
        'roof-front': L.planFaceRoofF, 'roof-back': L.planFaceRoofB, roof: L.planFaceRoofPl
    };
    return m[f] || f || '—';
}
/** Gemeinsame Tabellenlogik für Projekt-PDF (W… / Ö… pro Etage bzw. Dach). */
function SHO__plannerScheduleParts(L, payload){
    if (!payload || !payload.floors) return null;
    function esc(s) { return SHO_printEsc(String(s == null ? '' : s)); }
    function wallRows(floorKey, floorTitle){
        var arr = (payload.floors[floorKey] && payload.floors[floorKey].innerWalls) || [];
        if (!arr.length) return '';
        var h = '<h3>' + esc(floorTitle) + ' — ' + esc(L.planWallListTitle) + '</h3><table><thead><tr>' +
            '<th>' + esc(L.planColNo) + '</th><th>' + esc(L.planColDesc) + '</th><th class="num">' + esc(L.planColLen) + '</th><th>' + esc(L.planColFrom) + '</th><th>' + esc(L.planColTo) + '</th></tr></thead><tbody>';
        for (var i = 0; i < arr.length; i++) {
            var w = arr[i];
            var fr = w.from || [], t = w.to || [];
            var lenStr = w.len_m != null ? String(w.len_m).replace('.', ',') : '—';
            var fromStr = fr.length >= 2 ? fr[0] + ' / ' + fr[1] : '—';
            var toStr = t.length >= 2 ? t[0] + ' / ' + t[1] : '—';
            h += '<tr><td>W' + (i + 1) + '</td><td>' + esc(L.planWallShort) + ' ' + String(i + 1) + '</td><td class="num">' + esc(lenStr) + '</td><td>' + esc(fromStr) + '</td><td>' + esc(toStr) + '</td></tr>';
        }
        h += '</tbody></table>';
        return h;
    }
    function opRows(floorKey, floorTitle, isRoof){
        var arr = isRoof ? ((payload.roof && payload.roof.openings) || []) : ((payload.floors[floorKey] && payload.floors[floorKey].openings) || []);
        if (!arr.length) return '';
        var h = '<h3>' + esc(floorTitle) + ' — ' + esc(L.planOpeningListTitle) + '</h3><table><thead><tr>' +
            '<th>' + esc(L.planColNo) + '</th><th>' + esc(L.planColType) + '</th><th>' + esc(L.planColDesc) + '</th><th>' + esc(L.planColFace) + '</th><th>' + esc(L.planColSlot) + '</th><th class="num">' + esc(L.planColMm) + '</th></tr></thead><tbody>';
        for (var i = 0; i < arr.length; i++) {
            var o = arr[i];
            var cid = String(o.catId || '');
            var typ = cid.indexOf('door') === 0 ? L.planOpDoor : (cid.indexOf('sky') === 0 ? L.planOpSky : L.planOpWin);
            h += '<tr><td>Ö' + (i + 1) + '</td><td>' + esc(typ) + '</td><td>' + esc(SHO_openingCatLabel(o.catId)) + '</td><td>' + esc(SHO_planFaceUiName(o.face, L)) + '</td><td>' + esc(o.slot) + '</td><td class="num">' + esc(o.mm != null ? o.mm : '—') + '</td></tr>';
        }
        h += '</tbody></table>';
        return h;
    }
    return { esc: esc, wallRows: wallRows, opRows: opRows };
}
/** Nur Innenwände + Öffnungen einer Etage / Dach (für PDF: Liste direkt unter dem jeweiligen Plan). */
function SHO_buildPlannerScheduleHtmlForFloor(L, payload, floorId){
    var P = SHO__plannerScheduleParts(L, payload);
    if (!P) return '';
    var out = '<div class="planner-schedule planner-schedule-floor">';
    if (floorId === 'roof') out += P.opRows(null, L.planFloorRoof, true);
    else {
        var ft = floorId === 'eg' ? L.planFloorEg : L.planFloorOg;
        out += P.wallRows(floorId, ft);
        out += P.opRows(floorId, ft, false);
    }
    out += '</div>';
    return out;
}
function SHO_buildPlannerScheduleHtml(L, payload){
    var P = SHO__plannerScheduleParts(L, payload);
    if (!P) return '';
    var st = Number(payload.storeys) || 1;
    var out = '<div class="planner-schedule">';
    out += P.wallRows('eg', L.planFloorEg);
    out += P.opRows('eg', L.planFloorEg, false);
    if (st >= 2) {
        out += P.wallRows('og', L.planFloorOg);
        out += P.opRows('og', L.planFloorOg, false);
    }
    out += P.opRows(null, L.planFloorRoof, true);
    out += '<p class="foot">' + P.esc(L.planScheduleFoot) + '</p></div>';
    return out;
}
/** Bleibt im DOM, damit PDF-Snapshots funktionieren, wenn das Panel auf „Projekt anfragen“ steht (ohne #sho-grundriss-if). */
function SHO_getGrundrissPrintIframeEl(){
    var id = 'sho-grundriss-print-if';
    var ifr = document.getElementById(id);
    if (ifr) return ifr;
    var host = document.createElement('div');
    host.id = 'sho-grundriss-print-host';
    host.setAttribute('aria-hidden', 'true');
    /* opacity:0 lässt manche Browser den Iframe-Inhalt nicht zuverlässig zeichnen — toDataURL dann leer */
    host.style.cssText = 'position:fixed;left:-9999px;top:0;width:1280px;height:960px;opacity:1;pointer-events:none;z-index:-1;overflow:hidden;border:0;margin:0;padding:0;';
    ifr = document.createElement('iframe');
    ifr.id = id;
    ifr.title = 'SnapHouse Grundriss (Druck)';
    ifr.style.cssText = 'width:100%;height:100%;border:0;display:block;';
    host.appendChild(ifr);
    document.body.appendChild(host);
    return ifr;
}
function SHO_initGrundrissPrintIframeIfNeeded(self){
    self = self || (window.SHO && window.SHO._self);
    var ifr = SHO_getGrundrissPrintIframeEl();
    if (ifr._shoGrPrintWired) return ifr;
    ifr._shoGrPrintWired = true;
    function sendLoad(){
        try {
            if (ifr.contentWindow)
                ifr.contentWindow.postMessage({ type: 'sh:grundriss:load', data: SHO_grundrissBuildLoadPayload(self) }, '*');
        } catch (eL) {}
    }
    function wireIframe(){
        var want = '';
        if (window.SH_GRUNDRISS_EDITOR_URL) want = window.SH_GRUNDRISS_EDITOR_URL;
        else if (window.SH_GRUNDRISS_EDITOR_HTML_RAW) want = SHO_grundrissEditorBlobUrl();
        else want = SHO_grundrissEditorAssetOrPathUrl();
        if (want && ifr.getAttribute('src') !== want) ifr.setAttribute('src', want);
        ifr.addEventListener('load', sendLoad);
        try {
            if (ifr.contentDocument && ifr.contentDocument.readyState === 'complete') sendLoad();
        } catch (eR) {}
    }
    if (window.SH_GRUNDRISS_EDITOR_URL || window.SH_GRUNDRISS_EDITOR_HTML_RAW) wireIframe();
    else SHO_ensureGrundrissInlineHtml(wireIframe);
    return ifr;
}
function SHO_getGrundrissIframeForCapture(self){
    var vis = document.getElementById('sho-grundriss-if');
    if (vis && vis.contentWindow) return vis;
    return SHO_initGrundrissPrintIframeIfNeeded(self);
}
function SHO_capturePlannerPrintViews(core, done){
    var seq = [{id:'eg', floor:'eg'}];
    if (Number(core.floors) >= 2) seq.push({id:'og', floor:'og'});
    seq.push({id:'roof', floor:'roof'});
    var self = window.SHO && window.SHO._self;
    var ifr = SHO_getGrundrissIframeForCapture(self);
    if (!ifr || !ifr.contentWindow) { done([]); return; }
    try {
        var pay = SHO_grundrissBuildLoadPayload(self);
        ifr.contentWindow.postMessage({ type: 'sh:grundriss:load', data: pay }, '*');
    } catch (eSync) {}
    function beginCaptureSequence(){
        var results = [];
        var idx = 0;
        function captureFloor(floorItem, attempt, cb){
            var reqId = 'shp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10) + '-a' + attempt;
            var timer = setTimeout(function(){
                try { window.removeEventListener('message', onMsg); } catch(eR) {}
                cb(null);
            }, 8500);
            function onMsg(ev){
                if (!ev.data || ev.data.type !== 'sh:grundriss:capturePlan:done' || ev.data.requestId !== reqId) return;
                clearTimeout(timer);
                window.removeEventListener('message', onMsg);
                cb(ev.data.dataUrl || null);
            }
            window.addEventListener('message', onMsg);
            try {
                ifr.contentWindow.postMessage({type: 'sh:grundriss:capturePlan', requestId: reqId, floor: floorItem.floor, pdfLabels: true}, '*');
            } catch (ePost) {
                clearTimeout(timer);
                try { window.removeEventListener('message', onMsg); } catch(eR2) {}
                cb(null);
            }
        }
        function next(){
            if (idx >= seq.length) { done(results); return; }
            var item = seq[idx];
            captureFloor(item, 0, function(img){
                if (!img) {
                    setTimeout(function(){
                        captureFloor(item, 1, function(img2){
                            results.push({id: item.id, floor: item.floor, img: img2});
                            idx++;
                            setTimeout(next, 160);
                        });
                    }, 700);
                    return;
                }
                results.push({id: item.id, floor: item.floor, img: img});
                idx++;
                setTimeout(next, 160);
            });
        }
        var startDelay = (ifr.id === 'sho-grundriss-print-if') ? 480 : 200;
        setTimeout(next, startDelay);
    }
    var loadFallback = setTimeout(function(){
        try { window.removeEventListener('message', onGrundLoadDone); } catch(eL) {}
        beginCaptureSequence();
    }, 2800);
    function onGrundLoadDone(ev){
        if (!ev.data || ev.data.type !== 'sh:grundriss:load:done') return;
        clearTimeout(loadFallback);
        window.removeEventListener('message', onGrundLoadDone);
        setTimeout(beginCaptureSequence, 200);
    }
    window.addEventListener('message', onGrundLoadDone);
}

function SHO_capturePrintViews(done){
    var kf = window.SHK || (window.SHO && SHO.konf);
    var app = window.SHO && SHO._self && SHO._self.app;
    if(!kf || !kf.orbit || !app || !app.graphicsDevice){
        done({views:[],bounds:SHO_getHouseBoundsFromEntities()});
        return;
    }
    var canvas = app.graphicsDevice.canvas;
    var bounds = SHO_getHouseBoundsFromEntities();
    var old = {yaw:kf.orbit.yaw,pitch:kf.orbit.pitch,dist:kf.orbit.dist,target:kf.orbit.target.clone()};
    if(kf._camNow && kf._camNow.target) old.camNow = {
        yaw:kf._camNow.yaw,pitch:kf._camNow.pitch,dist:kf._camNow.dist,target:kf._camNow.target.clone()
    };
    var cam = window.SHO && SHO.cam;
    var oldFov = null;
    var printFov = 58;
    try { if(cam && cam.camera) { oldFov = cam.camera.fov; cam.camera.fov = printFov; } } catch(eFov) {}
    var wM = Math.max(0.1, bounds.max.x - bounds.min.x);
    var dM = Math.max(0.1, bounds.max.z - bounds.min.z);
    var hM = Math.max(0.1, bounds.max.y - bounds.min.y);
    var aspect = canvas.width / Math.max(1, canvas.height);
    var sideW = Math.max(wM, dM);
    var isTallPrint = hM > Math.max(wM, dM) * 0.72;
    var distSide = SHO_fitPrintDistance(sideW, hM, printFov, aspect, isTallPrint ? 7.25 : 6.35);
    var topDist = SHO_fitPrintDistance(Math.max(wM,dM), Math.max(wM,dM), printFov, aspect, 4.60);
    var def = [
        {id:'north',name:'Nordansicht',yaw:180,pitch:2,dist:distSide,dimMm:bounds.widthMm},
        {id:'south',name:'Südansicht',yaw:0,pitch:2,dist:distSide,dimMm:bounds.widthMm},
        {id:'east',name:'Ostansicht',yaw:90,pitch:2,dist:distSide,dimMm:bounds.depthMm},
        {id:'west',name:'Westansicht',yaw:270,pitch:2,dist:distSide,dimMm:bounds.depthMm},
        {id:'top',name:'Draufsicht',yaw:0,pitch:88,dist:topDist,dimMm:bounds.widthMm}
    ];
    var out = [];
    var i = 0;
    function step(){
        if(i>=def.length){
            kf.orbit.yaw=old.yaw; kf.orbit.pitch=old.pitch; kf.orbit.dist=old.dist; kf.orbit.target.copy(old.target);
            if(old.camNow && kf._camNow){
                kf._camNow.yaw=old.camNow.yaw; kf._camNow.pitch=old.camNow.pitch; kf._camNow.dist=old.camNow.dist; kf._camNow.target.copy(old.camNow.target);
            }
            try { if(cam && cam.camera && oldFov !== null) cam.camera.fov = oldFov; } catch(eFov2) {}
            requestAnimationFrame(function(){ done({views:out,bounds:bounds}); });
            return;
        }
        var v = def[i++];
        kf.orbit.yaw=v.yaw; kf.orbit.pitch=v.pitch; kf.orbit.dist=v.dist;
        var printTarget = bounds.center.clone();
        if(v.id !== 'top') printTarget.y += hM * (isTallPrint ? 0.32 : 0.25);
        kf.orbit.target.copy(printTarget);
        if(kf._camNow){
            kf._camNow.yaw=v.yaw; kf._camNow.pitch=v.pitch; kf._camNow.dist=v.dist;
            if(kf._camNow.target) kf._camNow.target.copy(printTarget);
            else kf._camNow.target = printTarget.clone();
        }
        if(window.SHO){
            SHO.showDimensions = true;
            SHO.showOpeningDimensions = true;
        }
        if(window.SHO_refreshDimensions) SHO_refreshDimensions();
        requestAnimationFrame(function(){
            requestAnimationFrame(function(){
                v.screenBounds = SHO_getPrintScreenBounds(cam,bounds,canvas);
                v.dimLine = SHO_getPrintDimScreenLine(cam,bounds,canvas,v);
                var img = SHO_drawDimOverlayOnCapture(canvas,bounds,v);
                out.push({id:v.id,name:v.name,img:img});
                step();
            });
        });
    }
    step();
}

function SHO_printText(lang){
    lang = (lang || 'de').toLowerCase();
    var de = {
        mailSubject:'Verbindliche SnapHouse Projektanfrage',
        mailGreeting:'Sehr geehrtes HERRMANN SARL Team,',
        mailIntro:'hiermit sende ich Ihnen meine verbindliche SnapHouse Projektanfrage zur technischen und kaufmännischen Prüfung. Mir ist bewusst, dass ich mit dieser E-Mail eine ernsthafte Projektanfrage bzw. ein verbindliches Angebot zum Abschluss eines Geschäfts an HERRMANN SARL richte.',
        mailProject:'Projekt',
        mailClient:'Kunde',
        mailProjectNo:'Projektnummer',
        mailReply:'Rückmeldung an',
        mailTransport:'Hinweis: Transport, Lieferung, Montage, statische Prüfung und weitere Nebenleistungen sind nicht enthalten und werden separat geprüft bzw. angeboten.',
        mailAttach:'Wichtig: Wo Ihr Gerät „Teilen“ mit Datei unterstützt (z. B. viele Smartphones), können Sie die Projekt-JSON direkt an die E-Mail-App anhängen. Sonst wird die Datei heruntergeladen und das E-Mail-Programm geöffnet — bitte die JSON-Datei dann manuell anhängen. Reines mailto kann technisch keinen Anhang setzen.',
        mailLegal:'Ich erkenne an, dass ein Vertrag erst durch eine separate schriftliche Auftragsbestätigung von HERRMANN SARL zustande kommt. Vorher besteht kein Anspruch auf Lieferung, Montage, Preisbindung oder Ausführung.',
        mailClosing:'Mit freundlichen Grüßen',
        printBtn:'Projekt anfragen drucken / PDF speichern',
        mailBtn:'Projektanfrage per Mail',
        tagline:'Création de Qualité · SnapHouse / WikiHouse Projektbeschreibung',
        docLabel:'Projektbeschreibung / Prüfunterlage',
        created:'Erstellt am',
        notOffer:'Vertrag erst nach schriftlicher Auftragsbestätigung',
        projectNo:'Projekt-Nr.',
        reference:'Referenz',
        clientBox:'Kunde / Bauherr',
        name:'Name',
        address:'Adresse',
        email:'E-Mail',
        phone:'Telefon',
        important:'Wichtiger Hinweis',
        notice:'Dieses Dokument ist eine Projekt- und Prüfunterlage. Mit dem Versand der Projektanfrage erklärt der Kunde eine ernsthafte, verbindliche Kaufabsicht bzw. ein Angebot zur Prüfung durch HERRMANN SARL. Ein Vertrag kommt erst durch eine separate schriftliche Auftragsbestätigung von HERRMANN SARL zustande. Transport, Lieferung, Montage, statische Prüfung und weitere Nebenleistungen sind nicht enthalten und werden separat geprüft bzw. angeboten.',
        totalFloor:'Gesamt-Nutzfläche',
        roofArea:'Dachfläche',
        openings:'Öffnungen',
        width:'Breite außen',
        depth:'Tiefe außen',
        height:'Höhe außen',
        totalWeight:'Gesamtgewicht',
        totalVolume:'Gesamtvolumen',
        projectConfig:'Projektdaten / Konfiguration',
        notes:'Notizen',
        viewsTitle:'Ansichten',
        viewsFoot:'Die Ansichten sind reproduzierbar aus festen Kamerawinkeln (Nord/Süd/Ost/West/Top). Die Außenmaße stehen in der Infobox der jeweiligen Ansicht.',
        bomTitle:'Stückliste',
        component:'Bauteil',
        type:'Typ',
        qty:'Menge',
        weightEach:'Gewicht / Stück',
        weightTotal:'Gesamtgewicht',
        volume:'Volumen',
        bomSum:'Summe Stückliste',
        bomEmpty:'Keine Stückliste vorhanden. Bitte Haus bauen.',
        calcTitle:'Kalkulation',
        weight:'Gewicht',
        material:'Material',
        machine:'Maschine',
        energy:'Strom',
        assembly:'Montage',
        net:'Netto',
        sums:'Summen',
        netTotal:'Netto gesamt',
        vat:'MwSt.',
        grossTotal:'Brutto gesamt',
        calcEmpty:'Keine Kalkulationsdaten vorhanden. Bitte Haus bauen bzw. Kalkulation laden.',
        calcFoot:'Kalkulation basiert auf den aktuellen Einstellungen im Konfigurator (Material, Sätze, MwSt.).',
        legalTitle:'Haftungsausschluss & Prüfung',
        legalHead:'Keine Baufreigabe, keine Statik, Vertrag erst nach Auftragsbestätigung.',
        legalBody:'Diese SnapHouse Projektausgabe ist ein digitales Hilfsmittel zur orientierenden Visualisierung, Projekterfassung und Projektprüfung. Sie ersetzt keine professionelle Fach-, Tragwerks-, Brandschutz-, Energie-, Genehmigungs- oder Ausführungsplanung. Maße, Stücklisten, Gewichte und Kostenschätzungen sind vom Kunden und durch HERRMANN SARL bzw. geeignete Fachplaner zu prüfen. Die Projektanfrage ist als ernsthafte Anfrage bzw. als Angebot des Kunden zur weiteren Prüfung zu verstehen. Ein Vertrag entsteht ausschließlich durch eine separate schriftliche Auftragsbestätigung von HERRMANN SARL.',
        customerSign:'Ort, Datum / Unterschrift Kunde<br>Ich bestätige, dass ich den Haftungsausschluss gelesen habe, die Projektanfrage ernsthaft und verbindlich absende und dass ein Vertrag erst durch schriftliche Auftragsbestätigung von HERRMANN SARL zustande kommt.',
        herrmannSign:'Prüfvermerk HERRMANN SARL / Datum',
        cfgProject:'Projektname',
        cfgDate:'Datum',
        cfgLang:'Sprache',
        cfgCurrency:'Währung',
        cfgSystem:'System',
        cfgSpan:'Spannweite',
        cfgLength:'Länge',
        cfgFloors:'Etagen',
        cfgRoof:'Dachtyp',
        cfgMaterial:'Material',
        cfgOpenings:'Öffnungen',
        cfgWidth:'Breite außen',
        cfgDepth:'Tiefe außen',
        cfgHeight:'Höhe außen',
        cfgWeight:'Gesamtgewicht',
        cfgVolume:'Gesamtvolumen',
        cfgClient:'Kunde',
        cfgAddress:'Adresse',
        cfgProjectNo:'Projektnummer',
        plannerViewsTitle:'Planung — Grundrisse (Draufsicht)',
        plannerViewsFoot:'Aus dem Grundriss-Editor: Draufsicht mit Bemaßung und Raster, Zoom „Alles anzeigen“. Entspricht der Planung im Konfigurator; Norden wie eingestellt.',
        plannerEg:'Erdgeschoss (EG)',
        plannerOg:'1. Obergeschoss (OG)',
        plannerRoof:'Dach (Grundriss)',
        plannerUnavailable:'Kein Bild — Grundriss-Editor nicht geladen oder Snapshot nicht möglich.',
        plannerViewsWithLists:'Grundrisse EG, ggf. OG und Dach mit Positionsnummern (W… = Innenwand, Ö… = Öffnung). Darunter die Zuordnungstabellen.',
        planWallListTitle:'Innenwände',
        planOpeningListTitle:'Öffnungen (Fenster, Türen, Dachfenster)',
        planColNo:'Nr.',
        planColType:'Typ',
        planColDesc:'Bezeichnung',
        planColLen:'Länge (m)',
        planColFrom:'Ursprung (x,y) m',
        planColTo:'Ende (x,y) m',
        planColFace:'Wand / Fläche',
        planColSlot:'Rasterfeld',
        planColMm:'Breite (mm)',
        planWallShort:'Innenwand',
        planOpWin:'Fenster',
        planOpDoor:'Tür',
        planOpSky:'Dachfenster',
        planScheduleFoot:'Die Nummern entsprechen den Markierungen auf dem jeweiligen Grundriss (W = Innenwand, Ö = Öffnung).',
        planFloorEg:'Erdgeschoss',
        planFloorOg:'1. Obergeschoss',
        planFloorRoof:'Dach',
        planFaceTop:'Oben', planFaceBottom:'Unten', planFaceLeft:'Links', planFaceRight:'Rechts',
        planFaceRoofF:'Dach vorn', planFaceRoofB:'Dach hinten', planFaceRoofPl:'Dachfläche',
        viewNames:{north:'Nordansicht',south:'Südansicht',east:'Ostansicht',west:'Westansicht',top:'Draufsicht'}
    };
    var packs = {
        en: {
            mailSubject:'Binding SnapHouse project enquiry', mailGreeting:'Dear HERRMANN SARL team,', mailIntro:'I hereby submit my binding SnapHouse project enquiry for technical and commercial review. I understand that this email is a serious project enquiry and an offer to HERRMANN SARL for further processing.', mailProject:'Project', mailClient:'Client', mailProjectNo:'Project number', mailReply:'Reply to', mailTransport:'Note: transport, delivery, assembly, structural review and other ancillary services are not included and will be reviewed or quoted separately.', mailAttach:'Where your device supports sharing files (e.g. many phones), you can attach the project JSON directly to your mail app. Otherwise the file is downloaded and your mail program opens — please attach the JSON manually. Plain mailto cannot add attachments.', mailLegal:'I acknowledge that a contract is concluded only by a separate written order confirmation from HERRMANN SARL. Until then there is no entitlement to delivery, assembly, price binding or execution.', mailClosing:'Kind regards', printBtn:'Print project enquiry / save PDF', mailBtn:'Project enquiry by email', tagline:'Création de Qualité · SnapHouse / WikiHouse project description', docLabel:'Project description / review document', created:'Created on', notOffer:'Contract only after written order confirmation', projectNo:'Project No.', reference:'Reference', clientBox:'Client / owner', name:'Name', address:'Address', email:'Email', phone:'Phone', important:'Important note', notice:'This document is a project and review document. By sending the project enquiry, the customer declares a serious binding purchase intention or an offer for review by HERRMANN SARL. A contract is concluded only by a separate written order confirmation from HERRMANN SARL. Transport, delivery, assembly, structural review and other ancillary services are not included and will be reviewed or quoted separately.', totalFloor:'Total usable area', roofArea:'Roof area', openings:'Openings', width:'External width', depth:'External depth', height:'External height', totalWeight:'Total weight', totalVolume:'Total volume', projectConfig:'Project data / configuration', notes:'Notes', viewsTitle:'Views with dimensions', viewsFoot:'The views are reproducible from fixed camera angles (north/south/east/west/top). Dimensions are embedded in the views.', bomTitle:'Bill of materials', component:'Component', type:'Type', qty:'Qty.', weightEach:'Weight / item', weightTotal:'Total weight', volume:'Volume', bomSum:'BOM total', bomEmpty:'No bill of materials available. Please build the house.', calcTitle:'Calculation', weight:'Weight', material:'Material', machine:'Machine', energy:'Electricity', assembly:'Assembly', net:'Net', sums:'Totals', netTotal:'Total net', vat:'VAT', grossTotal:'Total gross', calcEmpty:'No calculation data available. Please build the house or load calculation data.', calcFoot:'Calculation is based on the current configurator settings (material, rates, VAT).', legalTitle:'Disclaimer & review', legalHead:'No building approval, no structural design; contract only after order confirmation.', legalBody:'This SnapHouse project output is a digital tool for preliminary visualization, project capture and project review. It does not replace professional architectural, structural, fire safety, energy, permit or execution planning. Dimensions, bills of materials, weights and cost estimates must be checked by the client and by HERRMANN SARL or suitable specialists. The project enquiry is to be understood as a serious request or offer by the customer for further review. A contract is created only by a separate written order confirmation from HERRMANN SARL.', customerSign:'Place, date / customer signature<br>I confirm that I have read the disclaimer, that I submit this project enquiry seriously and bindingly, and that a contract is concluded only by written order confirmation from HERRMANN SARL.', herrmannSign:'Review note HERRMANN SARL / date', cfgProject:'Project name', cfgDate:'Date', cfgLang:'Language', cfgCurrency:'Currency', cfgSystem:'System', cfgSpan:'Span', cfgLength:'Length', cfgFloors:'Floors', cfgRoof:'Roof type', cfgMaterial:'Material', cfgOpenings:'Openings', cfgWidth:'External width', cfgDepth:'External depth', cfgHeight:'External height', cfgWeight:'Total weight', cfgVolume:'Total volume', cfgClient:'Client', cfgAddress:'Address', cfgProjectNo:'Project number', plannerViewsTitle:'Planning — floor plans (top view)', plannerViewsFoot:'From the floor-plan editor: top view with dimensions and grid, “fit all” zoom. Matches configurator planning; north as set.', plannerEg:'Ground floor', plannerOg:'First floor', plannerRoof:'Roof plan', plannerUnavailable:'No image — editor not loaded or snapshot failed.', plannerViewsWithLists:'Ground floor, optional first floor and roof plans with position labels (W… = partition, Ö… = opening). Matching schedules below.', planWallListTitle:'Partition walls', planOpeningListTitle:'Openings (windows, doors, skylights)', planColNo:'No.', planColType:'Type', planColDesc:'Description', planColLen:'Length (m)', planColFrom:'From (x,y) m', planColTo:'To (x,y) m', planColFace:'Wall / surface', planColSlot:'Grid slot', planColMm:'Width (mm)', planWallShort:'Partition', planOpWin:'Window', planOpDoor:'Door', planOpSky:'Skylight', planScheduleFoot:'Numbers match the labels on each floor plan (W = partition wall, Ö = opening).', planFloorEg:'Ground floor', planFloorOg:'First floor', planFloorRoof:'Roof', planFaceTop:'Top', planFaceBottom:'Bottom', planFaceLeft:'Left', planFaceRight:'Right', planFaceRoofF:'Roof front', planFaceRoofB:'Roof back', planFaceRoofPl:'Roof plane', viewNames:{north:'North view',south:'South view',east:'East view',west:'West view',top:'Top view'}
        },
        fr: {
            mailSubject:'Demande de commande SnapHouse engageante', mailGreeting:'Madame, Monsieur, équipe HERRMANN SARL,', mailIntro:'je vous transmets ma demande de commande SnapHouse engageante pour vérification technique et commerciale. Je comprends que cet e-mail constitue une demande de commande sérieuse et une offre adressée à HERRMANN SARL pour traitement ultérieur.', mailProject:'Projet', mailClient:'Client', mailProjectNo:'Numéro de projet', mailReply:'Réponse à', mailTransport:'Remarque : le transport, la livraison, le montage, la vérification statique et les autres prestations annexes ne sont pas inclus et seront vérifiés ou proposés séparément.', mailAttach:'Si votre appareil permet le partage de fichiers (souvent sur mobile), vous pouvez joindre le JSON de commande directement à votre messagerie. Sinon le fichier est téléchargé et le client mail s’ouvre — veuillez joindre le JSON manuellement. Un simple mailto ne peut pas ajouter de pièce jointe.', mailLegal:'Je reconnais qu’un contrat n’est conclu qu’après confirmation de commande écrite séparée de HERRMANN SARL. Avant cela, il n’existe aucun droit à livraison, montage, prix ferme ou exécution.', mailClosing:'Cordialement', printBtn:'Imprimer la commande / enregistrer le PDF', mailBtn:'Demande de commande par e-mail', tagline:'Création de Qualité · Description de projet SnapHouse / WikiHouse', docLabel:'Description de projet / document de vérification', created:'Créé le', notOffer:'Contrat seulement après confirmation écrite', projectNo:'N° de projet', reference:'Référence', clientBox:'Client / maître d’ouvrage', name:'Nom', address:'Adresse', email:'E-mail', phone:'Téléphone', important:'Remarque importante', notice:'Ce document est un document de commande et de vérification. Par l’envoi de la demande de commande, le client déclare une intention d’achat sérieuse et engageante ou une offre à vérifier par HERRMANN SARL. Un contrat n’est conclu qu’après confirmation de commande écrite séparée de HERRMANN SARL. Le transport, la livraison, le montage, la vérification statique et les autres prestations annexes ne sont pas inclus et seront vérifiés ou proposés séparément.', totalFloor:'Surface utile totale', roofArea:'Surface de toiture', openings:'Ouvertures', width:'Largeur extérieure', depth:'Profondeur extérieure', height:'Hauteur extérieure', totalWeight:'Poids total', totalVolume:'Volume total', projectConfig:'Données du projet / configuration', notes:'Notes', viewsTitle:'Vues avec cotation', viewsFoot:'Les vues sont reproductibles à partir d’angles de caméra fixes (nord/sud/est/ouest/dessus). Les cotes sont intégrées dans les vues.', bomTitle:'Liste des pièces', component:'Composant', type:'Type', qty:'Qté', weightEach:'Poids / pièce', weightTotal:'Poids total', volume:'Volume', bomSum:'Total liste des pièces', bomEmpty:'Aucune liste des pièces disponible. Veuillez construire la maison.', calcTitle:'Calcul', weight:'Poids', material:'Matériau', machine:'Machine', energy:'Électricité', assembly:'Montage', net:'Net', sums:'Totaux', netTotal:'Total net', vat:'TVA', grossTotal:'Total brut', calcEmpty:'Aucune donnée de calcul disponible. Veuillez construire la maison ou charger le calcul.', calcFoot:'Le calcul est basé sur les réglages actuels du configurateur (matériau, taux, TVA).', legalTitle:'Clause de non-responsabilité & vérification', legalHead:'Pas d’autorisation de construire, pas de statique ; contrat seulement après confirmation de commande.', legalBody:'Cette sortie de projet SnapHouse est un outil numérique d’aide à la visualisation, à la saisie de commande et à la vérification du projet. Elle ne remplace pas une planification professionnelle architecturale, structurelle, incendie, énergétique, administrative ou d’exécution. Les dimensions, listes de pièces, poids et estimations de coûts doivent être vérifiés par le client et par HERRMANN SARL ou des spécialistes qualifiés. La demande de commande doit être comprise comme une commande sérieuse ou une offre du client pour vérification. Un contrat n’est créé que par une confirmation de commande écrite séparée de HERRMANN SARL.', customerSign:'Lieu, date / signature du client<br>Je confirme avoir lu la clause de non-responsabilité, envoyer cette demande de commande sérieusement et de manière engageante, et comprendre qu’un contrat n’est conclu qu’après confirmation écrite de HERRMANN SARL.', herrmannSign:'Note de vérification HERRMANN SARL / date', cfgProject:'Nom du projet', cfgDate:'Date', cfgLang:'Langue', cfgCurrency:'Devise', cfgSystem:'Système', cfgSpan:'Portée', cfgLength:'Longueur', cfgFloors:'Étages', cfgRoof:'Type de toit', cfgMaterial:'Matériau', cfgOpenings:'Ouvertures', cfgWidth:'Largeur extérieure', cfgDepth:'Profondeur extérieure', cfgHeight:'Hauteur extérieure', cfgWeight:'Poids total', cfgVolume:'Volume total', cfgClient:'Client', cfgAddress:'Adresse',             cfgProjectNo:'Numéro de projet', plannerViewsTitle:'Planification — plans d’étage (vue de dessus)', plannerViewsFoot:'Depuis l’éditeur de plan (zoom « tout afficher » actuel). Correspond à la planification du configurateur ; nord selon réglage.', plannerEg:'Rez-de-chaussée', plannerOg:'Premier étage', plannerRoof:'Plan de toiture', plannerUnavailable:'Pas d’image — éditeur non chargé ou échec de la capture.', plannerViewsWithLists:'Plans RDC, étage et toiture avec repères (W… = cloison, Ö… = ouverture). Tableaux de correspondance ci‑dessous.', planWallListTitle:'Cloisons', planOpeningListTitle:'Ouvertures (fenêtres, portes, lucarnes)', planColNo:'N°', planColType:'Type', planColDesc:'Désignation', planColLen:'Longueur (m)', planColFrom:'De (x,y) m', planColTo:'À (x,y) m', planColFace:'Mur / surface', planColSlot:'Case grille', planColMm:'Largeur (mm)', planWallShort:'Cloison', planOpWin:'Fenêtre', planOpDoor:'Porte', planOpSky:'Lucarne', planScheduleFoot:'Les numéros correspondent aux repères sur chaque plan (W = cloison, Ö = ouverture).', planFloorEg:'Rez-de-chaussée', planFloorOg:'Premier étage', planFloorRoof:'Toiture', planFaceTop:'Haut', planFaceBottom:'Bas', planFaceLeft:'Gauche', planFaceRight:'Droite', planFaceRoofF:'Toit avant', planFaceRoofB:'Toit arrière', planFaceRoofPl:'Surface de toit', jsonAppendixTitle:'Annexe : données projet (JSON)', jsonAppendixFoot:'Même contenu que les boutons de téléchargement (.snaphouse et JSON commande). Inclus à l’impression ou en PDF.', jsonAppendixErr:'(Impossible de générer l’annexe JSON.)', viewNames:{north:'Vue nord',south:'Vue sud',east:'Vue est',west:'Vue ouest',top:'Vue de dessus'}
        },
        es: {
            mailSubject:'Solicitud de pedido SnapHouse vinculante', mailGreeting:'Estimado equipo de HERRMANN SARL:', mailIntro:'les envío mi solicitud de pedido SnapHouse vinculante para revisión técnica y comercial. Entiendo que este correo constituye una solicitud de pedido seria y una oferta dirigida a HERRMANN SARL para su tramitación.', mailProject:'Proyecto', mailClient:'Cliente', mailProjectNo:'Número de proyecto', mailReply:'Responder a', mailTransport:'Nota: transporte, entrega, montaje, revisión estructural y otros servicios adicionales no están incluidos y se revisarán o presupuestarán por separado.', mailAttach:'Si su dispositivo permite compartir archivos (a menudo en móviles), puede adjuntar el JSON del pedido directamente al correo. Si no, el archivo se descarga y se abre el cliente de correo — adjunte el JSON manualmente. Un mailto simple no puede añadir adjuntos.', mailLegal:'Reconozco que un contrato solo se concluye mediante una confirmación de pedido escrita separada de HERRMANN SARL. Hasta entonces no existe derecho a entrega, montaje, precio vinculante ni ejecución.', mailClosing:'Atentamente', printBtn:'Imprimir pedido / guardar PDF', mailBtn:'Solicitud de pedido por correo', tagline:'Création de Qualité · Descripción de proyecto SnapHouse / WikiHouse', docLabel:'Descripción del proyecto / documento de revisión', created:'Creado el', notOffer:'Contrato solo tras confirmación escrita', projectNo:'N.º de proyecto', reference:'Referencia', clientBox:'Cliente / propietario', name:'Nombre', address:'Dirección', email:'Correo electrónico', phone:'Teléfono', important:'Nota importante', notice:'Este documento es un documento de pedido y revisión. Al enviar la solicitud de pedido, el cliente declara una intención de compra seria y vinculante o una oferta para revisión por HERRMANN SARL. Un contrato solo se concluye mediante una confirmación de pedido escrita separada de HERRMANN SARL. Transporte, entrega, montaje, revisión estructural y otros servicios adicionales no están incluidos y se revisarán o presupuestarán por separado.', totalFloor:'Superficie útil total', roofArea:'Superficie de cubierta', openings:'Aperturas', width:'Anchura exterior', depth:'Profundidad exterior', height:'Altura exterior', totalWeight:'Peso total', totalVolume:'Volumen total', projectConfig:'Datos del proyecto / configuración', notes:'Notas', viewsTitle:'Vistas con cotas', viewsFoot:'Las vistas son reproducibles desde ángulos de cámara fijos (norte/sur/este/oeste/superior). Las cotas están incluidas en las vistas.', bomTitle:'Lista de materiales', component:'Componente', type:'Tipo', qty:'Cant.', weightEach:'Peso / unidad', weightTotal:'Peso total', volume:'Volumen', bomSum:'Total lista de materiales', bomEmpty:'No hay lista de materiales disponible. Construya la casa.', calcTitle:'Cálculo', weight:'Peso', material:'Material', machine:'Máquina', energy:'Electricidad', assembly:'Montaje', net:'Neto', sums:'Totales', netTotal:'Total neto', vat:'IVA', grossTotal:'Total bruto', calcEmpty:'No hay datos de cálculo disponibles. Construya la casa o cargue el cálculo.', calcFoot:'El cálculo se basa en los ajustes actuales del configurador (material, tarifas, IVA).', legalTitle:'Descargo de responsabilidad y revisión', legalHead:'Sin permiso de construcción, sin cálculo estructural; contrato solo tras confirmación.', legalBody:'Esta salida de proyecto SnapHouse es una herramienta digital para visualización orientativa, captura de pedido y revisión del proyecto. No sustituye una planificación profesional de arquitectura, estructura, protección contra incendios, energía, permisos o ejecución. Las dimensiones, listas de materiales, pesos y estimaciones de costes deben ser revisados por el cliente y por HERRMANN SARL o especialistas adecuados. La solicitud de pedido debe entenderse como un pedido serio u oferta del cliente para revisión. Un contrato solo se crea mediante una confirmación de pedido escrita separada de HERRMANN SARL.', customerSign:'Lugar, fecha / firma del cliente<br>Confirmo que he leído el descargo de responsabilidad, que envío esta solicitud de pedido de forma seria y vinculante, y que un contrato solo se concluye mediante confirmación escrita de HERRMANN SARL.', herrmannSign:'Nota de revisión HERRMANN SARL / fecha', cfgProject:'Nombre del proyecto', cfgDate:'Fecha', cfgLang:'Idioma', cfgCurrency:'Moneda', cfgSystem:'Sistema', cfgSpan:'Luz', cfgLength:'Longitud', cfgFloors:'Plantas', cfgRoof:'Tipo de cubierta', cfgMaterial:'Material', cfgOpenings:'Aperturas', cfgWidth:'Anchura exterior', cfgDepth:'Profundidad exterior', cfgHeight:'Altura exterior', cfgWeight:'Peso total', cfgVolume:'Volumen total', cfgClient:'Cliente', cfgAddress:'Dirección',             cfgProjectNo:'Número de proyecto', plannerViewsTitle:'Planificación — plantas (vista superior)', plannerViewsFoot:'Desde el editor de planta: vista superior con cotas y cuadrícula, zoom «ver todo». Corresponde a la planificación del configurador; norte según ajuste.', plannerEg:'Planta baja', plannerOg:'Primera planta', plannerRoof:'Planta de cubierta', plannerUnavailable:'Sin imagen — editor no cargado o fallo de captura.', plannerViewsWithLists:'Plantas de baja, superior y cubierta con referencias (W… = tabique, Ö… = hueco). Tablas de correspondencia debajo.', planWallListTitle:'Tabiques', planOpeningListTitle:'Huecos (ventanas, puertas, lucernarios)', planColNo:'N.º', planColType:'Tipo', planColDesc:'Descripción', planColLen:'Longitud (m)', planColFrom:'Desde (x,y) m', planColTo:'Hasta (x,y) m', planColFace:'Muro / superficie', planColSlot:'Casilla', planColMm:'Anchura (mm)', planWallShort:'Tabique', planOpWin:'Ventana', planOpDoor:'Puerta', planOpSky:'Lucernario', planScheduleFoot:'Los números coinciden con las etiquetas en cada planta (W = tabique, Ö = hueco).', planFloorEg:'Planta baja', planFloorOg:'Primera planta', planFloorRoof:'Cubierta', planFaceTop:'Arriba', planFaceBottom:'Abajo', planFaceLeft:'Izquierda', planFaceRight:'Derecha', planFaceRoofF:'Frente cubierta', planFaceRoofB:'Parte trasera cubierta', planFaceRoofPl:'Superficie cubierta', viewNames:{north:'Vista norte',south:'Vista sur',east:'Vista este',west:'Vista oeste',top:'Vista superior'}
        }
    };
    var selected = packs[lang] || de;
    var out = {};
    Object.keys(de).forEach(function(k){
        if(k === 'viewNames') out[k] = selected[k] || de[k];
        else out[k] = (selected[k] !== undefined) ? selected[k] : de[k];
    });
    return out;
}

// Print NFO as full project dossier
window.SHO_printNFO = function(opts){
    opts = opts || {};
    var isHerrmannOrder = opts.priceMode === 'herrmann';
    if(isHerrmannOrder) SHO_applyHerrmannPricesForOrder();
    var core = SHO_getPrintProjectCore();
    var a = SHO_calcAreas(core.system,core.span,core.lengthModules,core.floors,core.roofType,core.material);
    var meta = (window.SHO&&SHO.projectMeta)||{};
    var smm = {XXXS:2400,XXS:3000,XS:3600,S:4200,M:4800,L:5400};
    var rtN = {'saddle':t('roof.saddle'),'flat1':t('roof.flat1'),'flat':t('roof.flat'),'flat10':t('roof.flat10')};
    var mN = {osb:'OSB',plywood:t('order.material_plywood'),pencil:t('order.material_pencil'),outline:t('order.material_outline')};
    var today = meta.date || new Date().toLocaleDateString('de-DE');
    var pName = meta.projectName || ('SnapHouse ' + new Date().toISOString().split('T')[0]);
    var lang = (window.SHO_LANG && window.SHO_LANG.code) || 'de';
    var L = SHO_printText(lang);
    var priceMeta = SHO_getHerrmannPriceMeta();
    var priceModeLabel = isHerrmannOrder
        ? t('order.mode_herrmann') + ' · ' + t('order.price_stand') + ' ' + (priceMeta.priceDate || '-') + ' · ' + t('order.editor_abbr') + ' ' + (priceMeta.editor || '-')
        : t('order.mode_custom') + ' · ' + t('order.mode_custom_hint');
    var currCode = (window.SHO_CURR && window.SHO_CURR.code) || 'EUR';
    var oc = SHO_getOpeningsCount();
    var qty = SHO_collectQtyMap();
    var bom = SHO_buildBOMRows(qty);
    var kalk = SHO_buildKalkRows(qty);
    var hLogoSrc = (function(){
        var el = document.getElementById('sho-h-logo');
        return (el && el.src) ? el.src : '';
    })();
    var company = SHO_getPrintCompany();
    var projectStateEncoded = '';
    try { projectStateEncoded = encodeURIComponent(JSON.stringify(SHO_getProjectState(), null, 2)); } catch(eState) {}
    var orderJsonEncoded = '';
    try { orderJsonEncoded = encodeURIComponent(JSON.stringify(SHO_getOrderState({ note:'Generated for email order enquiry', priceMode:'herrmann' }), null, 2)); } catch(eOrder) {}
    var mailSubject = L.mailSubject + ': ' + pName;
    var printFileName = SHO_printFileName(pName);
    var orderJsonFileName = printFileName + '-projektanfrage.json';
    var mailBody = [
        L.mailGreeting,
        '',
        L.mailIntro,
        '',
        L.mailProject + ': ' + pName,
        meta.clientName ? (L.mailClient + ': ' + meta.clientName) : '',
        meta.projectNumber ? (L.mailProjectNo + ': ' + meta.projectNumber) : '',
        meta.email ? (L.mailReply + ': ' + meta.email) : '',
        '',
        L.mailTransport,
        L.mailAttach,
        L.mailLegal || '',
        '',
        L.mailClosing
    ].filter(function(x){return x !== '';}).join('\n');
    var mailHref = 'mailto:mh.herrmann.sarl@gmail.com?subject=' + encodeURIComponent(mailSubject) + '&body=' + encodeURIComponent(mailBody);

    SHO_toast('📄 ' + t('order.toast_print'));
    SHO_capturePrintViews(function(cap){
        SHO_capturePlannerPrintViews(core, function(plans){
        var bounds = cap.bounds || SHO_getHouseBoundsFromEntities();
        var views = cap.views || [];
        var cfgRows = [
            [L.cfgProject, pName], [L.cfgDate, today], [L.cfgLang, lang], [L.cfgCurrency, currCode],
            [L.cfgSystem, 'Skylark '+core.system], [L.cfgSpan, core.span+' ('+(smm[core.span]||'?')+' mm)'],
            [L.cfgLength, core.lengthModules+' × 600 = '+(core.lengthModules*600)+' mm'],
            [L.cfgFloors, core.floors], [L.cfgRoof, rtN[core.roofType]||core.roofType], [L.cfgMaterial, mN[core.material]||core.material],
            [L.cfgOpenings, oc], [L.cfgWidth, bounds.widthMm+' mm'], [L.cfgDepth, bounds.depthMm+' mm'], [L.cfgHeight, bounds.heightMm+' mm'],
            [L.cfgWeight, SHO_printNum(kalk.sum.kg,0)+' kg']
        ];
        if (bom.hasVolume) cfgRows.push([L.cfgVolume, SHO_printNum(bom.totalVol,3)+' m³']);
        if(meta.clientName) cfgRows.push([L.cfgClient, meta.clientName]);
        if(meta.address) cfgRows.push([L.cfgAddress, meta.address]);
        if(meta.projectNumber) cfgRows.push([L.cfgProjectNo, meta.projectNumber]);

        var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+SHO_printEsc(pName)+'</title>'+
            '<style>'+
            'body{font-family:Arial,sans-serif;color:#111827;margin:0;background:#fff;}'+
            '.print-actions{position:fixed;top:12px;right:12px;z-index:9;display:flex;gap:8px;}'+
            '.no-print{background:#14532d;color:#fff;border:0;border-radius:8px;padding:10px 14px;font-weight:700;cursor:pointer;text-decoration:none;font-size:13px;}'+
            '.mail-btn{background:#1f2937;}'+
            '.brand{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin-bottom:16px;border-bottom:2px solid #2C5F2E;padding-bottom:12px;}'+
            '.brand .logo{height:42px;max-width:180px;object-fit:contain;}'+
            '.company{text-align:right;font-size:11px;line-height:1.45;color:#374151;}'+
            '.doc-title{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin:12px 0 16px;}'+
            '.doc-title h1{font-size:24px;margin:0;color:#1D1D1F;}'+
            '.doc-label{font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#2C5F2E;margin-bottom:4px;}'+
            '.client-box{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}'+
            '.notice{border-left:4px solid #2C5F2E;background:#f3f7f1;padding:10px 12px;border-radius:8px;font-size:12px;line-height:1.45;}'+
            '.price-mode{margin:10px 0 12px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;border:2px solid #2C5F2E;background:#eef8ef;color:#214c33;}'+
            '.price-mode.customer{border-color:#b45309;background:#fff7ed;color:#7c2d12;}'+
            '.legal-note{background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:12px;font-size:12px;line-height:1.5;color:#7c2d12;}'+
            '.sign-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:26px;}'+
            '.sign-line{height:64px;border-bottom:1px solid #111827;margin-bottom:6px;}'+
            '.sign-label{font-size:11px;color:#6b7280;}'+
            '.page{padding:18mm 14mm;page-break-after:always;} .page:last-child{page-break-after:auto;}'+
            'h1,h2,h3{margin:0 0 8px 0;} h1{font-size:24px;} h2{font-size:18px;margin-top:14px;} h3{font-size:14px;margin-top:10px;}'+
            '.meta{color:#374151;font-size:12px;margin-bottom:10px;}'+
            '.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}'+
            '.card{border:1px solid #d1d5db;border-radius:8px;padding:10px;background:#fff;}'+
            '.metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}'+
            '.metric{border:1px solid #e5e7eb;border-radius:8px;padding:8px;text-align:center;background:#f9fafb;}'+
            '.metric .v{font-size:18px;font-weight:700;} .metric .l{font-size:11px;color:#6b7280;}'+
            'table{width:100%;border-collapse:collapse;font-size:12px;} th,td{border-bottom:1px solid #e5e7eb;padding:6px;text-align:left;vertical-align:top;} th{background:#f3f4f6;font-size:11px;text-transform:uppercase;letter-spacing:.03em;}'+
            '.num{text-align:right;}'+
            '.view-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;} .view{border:1px solid #d1d5db;border-radius:8px;padding:8px;} .view img{width:100%;height:auto;border:1px solid #e5e7eb;border-radius:6px;}'+
            '.planner-print-stack .view{margin-bottom:14px;} .planner-floor-bundle{page-break-inside:avoid;margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid #e5e7eb;} .planner-floor-bundle.last{border-bottom:0;} .planner-floor-bundle.page-break-after{page-break-after:always;} .planner-schedule h3{font-size:13px;margin:14px 0 6px;color:#14532d;} .planner-schedule table{margin-bottom:10px;}'+
            '.single{grid-column:1 / span 2;} .foot{margin-top:10px;color:#6b7280;font-size:11px;}'+
            '@media print{@page{size:A4;margin:12mm;} .print-actions{display:none;} }'+
            '</style></head><body>'+
            '<div class="print-actions">'+
            '<button class="no-print" onclick="downloadProject();window.print()">'+SHO_printEsc(L.printBtn)+'</button>'+
            '<a class="no-print mail-btn" href="#" onclick="return sendOrderMail(event)">'+SHO_printEsc(L.mailBtn)+'</a>'+
            '</div>'+
            '<script>'+
            'var PROJECT_JSON_ENC='+JSON.stringify(projectStateEncoded)+';'+
            'var ORDER_JSON_ENC='+JSON.stringify(orderJsonEncoded)+';'+
            'var ORDER_FN='+JSON.stringify(orderJsonFileName)+';'+
            'var MAIL_HREF='+JSON.stringify(mailHref)+';'+
            'var PROJ_FN='+JSON.stringify(printFileName+'.snaphouse')+';'+
            'function dlJson(enc,name){try{var txt=decodeURIComponent(enc||"");if(!txt)return;var b=new Blob([txt],{type:"application/json"});var u=URL.createObjectURL(b);var a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1000);}catch(e){}}'+
            'function downloadProject(){dlJson(PROJECT_JSON_ENC,PROJ_FN);}'+
            'function downloadOrderJson(){dlJson(ORDER_JSON_ENC,ORDER_FN);}'+
            'function openMailto(){window.location.href=MAIL_HREF;}'+
            'function sendOrderMail(e){if(e)e.preventDefault();var txt="";try{txt=decodeURIComponent(ORDER_JSON_ENC||"");}catch(x){}if(!txt){openMailto();return false;}var blob=new Blob([txt],{type:"application/json"});var file=null;try{file=new File([blob],ORDER_FN,{type:"application/json"});}catch(fc){file=null;}'+
            'if(file&&navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){'+
            'navigator.share({files:[file]}).catch(function(){downloadOrderJson();setTimeout(openMailto,280);});'+
            '}else{downloadOrderJson();setTimeout(openMailto,280);}return false;}'+
            '</script>';

        html += '<section class="page"><div class="brand">'+
            '<div>'+(hLogoSrc?('<img class="logo" src="'+hLogoSrc+'" alt="HERRMANN">'):'<div style="font-weight:900;font-size:20px;letter-spacing:.06em;">HERRMANN</div>')+
            '<div style="font-size:11px;color:#6b7280;margin-top:4px;">'+SHO_printEsc(L.tagline)+'</div></div>'+
            '<div class="company"><strong>'+SHO_printEsc(company.name)+'</strong><br>'+SHO_printEsc(company.legal_form)+'<br>'+SHO_printEsc(company.address)+' · '+SHO_printEsc(company.zip_city)+'<br>SIREN '+SHO_printEsc(company.siren)+' · '+SHO_printEsc(company.country)+'<br>'+SHO_printEsc(company.website)+' · '+SHO_printEsc(company.email)+'</div>'+
            '</div>'+
            '<div class="doc-title"><div><div class="doc-label">'+SHO_printEsc(L.docLabel)+'</div><h1>'+SHO_printEsc(pName)+'</h1><div class="meta">'+SHO_printEsc(L.created)+' '+SHO_printEsc(today)+' · '+SHO_printEsc(L.notOffer)+'</div></div>'+
            '<div class="card" style="min-width:170px;"><strong>'+SHO_printEsc(L.projectNo)+'</strong><br>'+SHO_printEsc(meta.projectNumber||'—')+'<br><strong>'+SHO_printEsc(L.reference)+'</strong><br>'+SHO_printEsc(meta.reference||'—')+'</div></div>'+
            '<div class="price-mode '+(isHerrmannOrder?'':'customer')+'">'+SHO_printEsc(priceModeLabel)+'</div>'+
            '<div class="client-box">'+
            '<div class="card"><h3>'+SHO_printEsc(L.clientBox)+'</h3><table><tbody>'+
            '<tr><td>'+SHO_printEsc(L.name)+'</td><td>'+SHO_printEsc(meta.clientName||'—')+'</td></tr>'+
            '<tr><td>'+SHO_printEsc(L.address)+'</td><td>'+SHO_printEsc(meta.address||'—')+'</td></tr>'+
            '<tr><td>'+SHO_printEsc(L.email)+'</td><td>'+SHO_printEsc(meta.email||'—')+'</td></tr>'+
            '<tr><td>'+SHO_printEsc(L.phone)+'</td><td>'+SHO_printEsc(meta.phone||'—')+'</td></tr>'+
            '</tbody></table></div>'+
            '<div class="notice"><strong>'+SHO_printEsc(L.important)+'</strong><br>'+SHO_printEsc(L.notice)+'</div>'+
            '</div>'+
            '<div class="metrics">'+
            '<div class="metric"><div class="v">'+SHO_printNum(a.totalFloor,2)+' m²</div><div class="l">'+SHO_printEsc(L.totalFloor)+'</div></div>'+
            '<div class="metric"><div class="v">'+SHO_printNum(a.roofArea,2)+' m²</div><div class="l">'+SHO_printEsc(L.roofArea)+'</div></div>'+
            '<div class="metric"><div class="v">'+oc+'</div><div class="l">'+SHO_printEsc(L.openings)+'</div></div>'+
            '<div class="metric"><div class="v">'+bounds.widthMm+' mm</div><div class="l">'+SHO_printEsc(L.width)+'</div></div>'+
            '<div class="metric"><div class="v">'+bounds.depthMm+' mm</div><div class="l">'+SHO_printEsc(L.depth)+'</div></div>'+
            '<div class="metric"><div class="v">'+bounds.heightMm+' mm</div><div class="l">'+SHO_printEsc(L.height)+'</div></div>'+
            '<div class="metric"><div class="v">'+SHO_printNum(kalk.sum.kg,0)+' kg</div><div class="l">'+SHO_printEsc(L.totalWeight)+'</div></div>'+
            (bom.hasVolume?('<div class="metric"><div class="v">'+SHO_printNum(bom.totalVol,3)+' m³</div><div class="l">'+SHO_printEsc(L.totalVolume)+'</div></div>'):'')+
            '</div>'+
            '<h2>'+SHO_printEsc(L.projectConfig)+'</h2><div class="card"><table><tbody>';
        cfgRows.forEach(function(r){ html += '<tr><td style="width:38%">'+SHO_printEsc(r[0])+'</td><td>'+SHO_printEsc(r[1])+'</td></tr>'; });
        html += '</tbody></table></div>';
        if(meta.notes) html += '<h3>'+SHO_printEsc(L.notes)+'</h3><div class="card">'+SHO_printEsc(meta.notes).replace(/\n/g,'<br>')+'</div>';
        html += '</section>';

        html += '<section class="page"><h2>'+SHO_printEsc(L.viewsTitle)+'</h2><div class="view-grid">';
        views.forEach(function(v,idx){
            var cl = (idx===4 ? 'view single' : 'view');
            var vn = (L.viewNames && L.viewNames[v.id]) || v.name;
            html += '<div class="'+cl+'"><h3>'+SHO_printEsc(vn)+'</h3><img src="'+v.img+'" alt="'+SHO_printEsc(vn)+'"></div>';
        });
        html += '</div><div class="foot">'+SHO_printEsc(L.viewsFoot)+'</div></section>';

        var grPaySched = SHO_grundrissBuildLoadPayload(window.SHO && window.SHO._self);
        html += '<section class="page"><h2>'+SHO_printEsc(L.plannerViewsTitle)+'</h2>'+
            '<p class="meta">'+SHO_printEsc(L.plannerViewsWithLists)+'</p>'+
            '<div class="planner-print-stack">';
        (function(){
            var titles = { eg: L.plannerEg, og: L.plannerOg, roof: L.plannerRoof };
            var nP = plans.length;
            plans.forEach(function(p, pi){
                var title = titles[p.id] || p.floor || p.id;
                var bundleClass = 'planner-floor-bundle' + (pi < nP - 1 ? ' page-break-after' : ' last');
                html += '<div class="'+bundleClass+'">';
                html += '<div class="view single"><h3>'+SHO_printEsc(title)+'</h3>';
                if (p.img) html += '<img src="'+p.img+'" alt="'+SHO_printEsc(title)+'">';
                else html += '<p class="meta">'+SHO_printEsc(L.plannerUnavailable)+'</p>';
                html += '</div>';
                html += '<div class="card" style="margin-top:10px;">'+SHO_buildPlannerScheduleHtmlForFloor(L, grPaySched, p.id)+'</div>';
                html += '</div>';
            });
        })();
        html += '</div><p class="foot">'+SHO_printEsc(L.planScheduleFoot)+'</p>'+
            '<div class="foot">'+SHO_printEsc(L.plannerViewsFoot)+'</div></section>';

        html += '<section class="page"><h2>'+SHO_printEsc(L.bomTitle)+'</h2><div class="card"><table><thead><tr>'+
            '<th>'+SHO_printEsc(L.component)+'</th><th>'+SHO_printEsc(L.type)+'</th><th class="num">'+SHO_printEsc(L.qty)+'</th><th class="num">'+SHO_printEsc(L.weightEach)+'</th><th class="num">'+SHO_printEsc(L.weightTotal)+'</th>'+
            (bom.hasVolume?'<th class="num">'+SHO_printEsc(L.volume)+'</th>':'')+
            '</tr></thead><tbody>';
        if(bom.rows.length){
            bom.rows.forEach(function(r){
                var kgPer = (r.qty>0) ? (r.kg / r.qty) : 0;
                html += '<tr><td>'+SHO_printEsc(r.key)+'</td><td>'+SHO_printEsc(r.type)+'</td><td class="num">'+r.qty+'</td><td class="num">'+SHO_printNum(kgPer,1)+' kg</td><td class="num">'+SHO_printNum(r.kg,1)+' kg</td>'+
                    (bom.hasVolume?('<td class="num">'+SHO_printNum(r.vol,3)+' m³</td>'):'')+
                    '</tr>';
            });
            html += '<tr><td colspan="3"><strong>'+SHO_printEsc(L.bomSum)+'</strong></td>'+
                '<td></td>'+
                '<td class="num"><strong>'+SHO_printNum(bom.totalKg,1)+' kg</strong></td>'+
                (bom.hasVolume?('<td class="num"><strong>'+SHO_printNum(bom.totalVol,3)+' m³</strong></td>'):'')+
                '</tr>';
        }else{
            html += '<tr><td colspan="'+(bom.hasVolume?6:5)+'">'+SHO_printEsc(L.bomEmpty)+'</td></tr>';
        }
        html += '</tbody></table></div></section>';

        html += '<section class="page"><h2>'+SHO_printEsc(L.calcTitle)+'</h2><div class="card"><table><thead><tr>'+
            '<th>'+SHO_printEsc(L.component)+'</th><th class="num">'+SHO_printEsc(L.qty)+'</th><th class="num">'+SHO_printEsc(L.weight)+'</th><th class="num">'+SHO_printEsc(L.material)+'</th><th class="num">'+SHO_printEsc(L.machine)+'</th><th class="num">'+SHO_printEsc(L.energy)+'</th><th class="num">'+SHO_printEsc(L.assembly)+'</th><th class="num">'+SHO_printEsc(L.net)+'</th>'+
            '</tr></thead><tbody>';
        if(kalk.rows.length){
            kalk.rows.forEach(function(r){
                html += '<tr><td>'+SHO_printEsc(r.key)+'</td><td class="num">'+r.qty+'</td><td class="num">'+SHO_printNum(r.kg,1)+' kg</td><td class="num">'+SHO_printMoney(r.mat)+'</td><td class="num">'+SHO_printMoney(r.mach)+'</td><td class="num">'+SHO_printMoney(r.energy)+'</td><td class="num">'+SHO_printMoney(r.asm)+'</td><td class="num">'+SHO_printMoney(r.net)+'</td></tr>';
            });
            html += '<tr><td colspan="2"><strong>'+SHO_printEsc(L.sums)+'</strong></td><td class="num"><strong>'+SHO_printNum(kalk.sum.kg,1)+' kg</strong></td><td colspan="4"></td><td></td></tr>'+
                '<tr><td colspan="7"><strong>'+SHO_printEsc(L.netTotal)+'</strong></td><td class="num"><strong>'+SHO_printMoney(kalk.sum.net)+'</strong></td></tr>'+
                '<tr><td colspan="7">'+SHO_printEsc(L.vat)+' ('+SHO_printNum(kalk.vat,0)+'%)</td><td class="num">'+SHO_printMoney(kalk.sum.gross-kalk.sum.net)+'</td></tr>'+
                '<tr><td colspan="7"><strong>'+SHO_printEsc(L.grossTotal)+'</strong></td><td class="num"><strong>'+SHO_printMoney(kalk.sum.gross)+'</strong></td></tr>';
        }else{
            html += '<tr><td colspan="8">'+SHO_printEsc(L.calcEmpty)+'</td></tr>';
        }
        html += '</tbody></table></div>'+
            '<div class="foot">'+SHO_printEsc(L.calcFoot)+'</div>'+
            '<h2>'+SHO_printEsc(L.legalTitle)+'</h2>'+
            '<div class="legal-note"><strong>'+SHO_printEsc(L.legalHead)+'</strong><br>'+
            SHO_printEsc(L.legalBody)+'</div>'+
            '<div class="sign-grid">'+
            '<div><div class="sign-line"></div><div class="sign-label">'+L.customerSign+'</div></div>'+
            '<div><div class="sign-line"></div><div class="sign-label">'+SHO_printEsc(L.herrmannSign)+'</div></div>'+
            '</div></section>';

        html += '</body></html>';
        var win = window.open('','_blank','width=1200,height=900');
        if(!win){ SHO_toast('⚠ ' + t('order.toast_popup')); return; }
        win.document.write(html);
        win.document.close();
        });
    });
};

window.SHO_saveNFO = function(){
    // Redirect to full project save
    SHO_ensureProjectMetaBeforeSave(function(){SHO_saveProject();});
};

// ──────────────────────────────────────────────────────────────────────────────
// PART 3+4 — Project Meta Dialog, Save/Load, Dimension System
// ──────────────────────────────────────────────────────────────────────────────

// ── Helpers ──────────────────────────────────────────────────────────────────
function SHO_cloneJson(obj){
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return null; }
}
/** Formularfelder aus houseState füllen (nur wenn Elemente existieren), damit SHO_doBuild nicht alte UI-Werte zurückschreibt. */

/** Projektanfrage-PDF / Order-JSON: eingebetteter v3-Projektbaum */
function SHO_peelProjectPayload(data) {
    if (!data || typeof data !== 'object') return data;
    if (data.schema === 'snaphouse.order.v1' && data.rawProjectState && typeof data.rawProjectState === 'object') {
        var inner = SHO_cloneJson(data.rawProjectState);
        return inner || data.rawProjectState;
    }
    return data;
}
/** Wie SHO_getProjectState().config — aus v3, KALK v2 (sys / etagen / nFloor / gefalle), Mischformen */
function SHO_normalizeProjectConfigObject(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var o = {};
    if (raw.sys != null || raw.etagen != null || raw.nFloor != null) {
        o.system = raw.sys || raw.system || '250';
        o.span = raw.span || 'M';
        o.moduleLength = raw.nFloor != null ? raw.nFloor : (raw.moduleLength != null ? raw.moduleLength : 8);
        o.floors = raw.etagen != null ? raw.etagen : (raw.floors != null ? raw.floors : 1);
        o.roofType = raw.roofType || 'saddle';
        o.material = raw.material || 'osb';
        if (raw.wallHArr && raw.wallHArr.length) o.wallHeights = raw.wallHArr.slice();
        else if (raw.wallH) o.wallHeights = [raw.wallH, raw.wallH, raw.wallH];
        else o.wallHeights = ['XL', 'XL', 'XL'];
        o.slopeDirection = raw.gefalle || raw.slopeDirection || 'vorne';
        o.wallHPult = raw.wallHPult != null ? raw.wallHPult : 0;
        o.includeBaseFloor = raw.includeBaseFloor !== false && raw.withBaseFloor !== false;
        return o;
    }
    if (raw.system != null || raw.moduleLength != null || raw.floors != null || raw.roofType != null || raw.span != null) {
        o.system = raw.system || '250';
        o.span = raw.span || 'M';
        o.moduleLength = raw.moduleLength != null ? raw.moduleLength : 8;
        o.floors = raw.floors != null ? raw.floors : 1;
        o.roofType = raw.roofType || 'saddle';
        o.material = raw.material || 'osb';
        o.wallHeights = (raw.wallHeights && raw.wallHeights.length) ? raw.wallHeights.slice() : ['XL', 'XL', 'XL'];
        o.slopeDirection = raw.slopeDirection || raw.gefalle || 'vorne';
        o.wallHPult = raw.wallHPult != null ? raw.wallHPult : 0;
        o.includeBaseFloor = raw.includeBaseFloor !== false && raw.withBaseFloor !== false;
        return o;
    }
    return null;
}
function SHO_houseStateBlobHasCore(hs) {
    if (!hs || typeof hs !== 'object') return false;
    return hs.system != null || hs.span != null || hs.floors != null || hs.lengthModules != null || hs.roofType != null;
}
/** file config (normalisiert) + houseState → ein SH_setState-Patch */
function SHO_buildHouseStatePatchFromLoad(cNorm, hs, dataLang) {
    var patch = {};
    if (cNorm) {
        patch.system = cNorm.system;
        patch.span = cNorm.span;
        patch.lengthModules = cNorm.moduleLength;
        patch.floors = cNorm.floors;
        patch.roofType = cNorm.roofType;
        patch.slopeDirection = cNorm.slopeDirection;
        patch.wallHPult = cNorm.wallHPult;
        patch.includeBaseFloor = cNorm.includeBaseFloor !== false;
        patch.materialMode = cNorm.material || 'osb';
        patch.wallHeights = (cNorm.wallHeights && cNorm.wallHeights.length) ? cNorm.wallHeights.slice() : ['XL', 'XL', 'XL'];
        patch.language = (dataLang || 'de');
    } else if (SHO_houseStateBlobHasCore(hs)) {
        patch.system = hs.system || '250';
        patch.span = hs.span || 'M';
        patch.lengthModules = hs.lengthModules != null ? hs.lengthModules : 8;
        patch.floors = hs.floors != null ? hs.floors : 1;
        patch.roofType = hs.roofType || 'saddle';
        patch.slopeDirection = hs.slopeDirection || 'vorne';
        patch.wallHPult = hs.wallHPult != null ? hs.wallHPult : 0;
        patch.includeBaseFloor = hs.includeBaseFloor !== false;
        patch.materialMode = hs.materialMode || 'osb';
        patch.wallHeights = (hs.wallHeights && hs.wallHeights.length) ? hs.wallHeights.slice() : ['XL', 'XL', 'XL'];
        patch.language = hs.language || (dataLang || 'de');
    }
    if (hs && typeof hs === 'object') {
        if (hs.system != null) patch.system = hs.system;
        if (hs.span != null) patch.span = hs.span;
        if (hs.lengthModules != null) patch.lengthModules = hs.lengthModules;
        if (hs.floors != null) patch.floors = hs.floors;
        if (hs.roofType != null) patch.roofType = hs.roofType;
        if (hs.slopeDirection != null) patch.slopeDirection = hs.slopeDirection;
        if (hs.wallHPult != null) patch.wallHPult = hs.wallHPult;
        if (hs.includeBaseFloor !== undefined) patch.includeBaseFloor = hs.includeBaseFloor !== false;
        if (hs.materialMode != null) patch.materialMode = hs.materialMode;
        if (hs.wallHeights && hs.wallHeights.length) patch.wallHeights = hs.wallHeights.slice();
        if (hs.site) {
            var sg = SHO_cloneJson(hs.site);
            if (sg) patch.site = sg;
        }
        if (hs.language != null) patch.language = hs.language;
    }
    return patch;
}
function SHO_pushDomFromHouseState(){
    if (!window.SH_getState) return;
    var st = SH_getState();
    function setVal(id, val){
        var e = document.getElementById(id);
        if (e && val != null && val !== '') e.value = String(val);
    }
    setVal('sho-sys', st.system);
    setVal('sho-span', st.span);
    setVal('sho-etg', st.floors);
    setVal('sho-nfl', st.lengthModules);
    setVal('sho-rt', st.roofType);
    var eg = document.getElementById('sho-gefalle');
    if (eg && st.slopeDirection) eg.value = st.slopeDirection;
    var ep = document.getElementById('sho-wallhpult');
    if (ep && st.wallHPult != null) ep.value = String(st.wallHPult);
    var nf = document.getElementById('sho-no-floor');
    if (nf) nf.checked = !!st.includeBaseFloor;
    var wh = st.wallHeights || ['XL', 'XL', 'XL'];
    for (var i = 0; i < 3; i++) setVal('sho-wh-' + i, wh[i]);
}
function SHO_getProjectState(){
    var st = (window.SHO3&&SHO3.state&&SHO3.state.config)||{};
    var hs = null;
    try { if (window.SH_getState) hs = SH_getState(); } catch (eH) { hs = null; }
    var sys = hs ? (hs.system || '250') : ((window.SHO&&SHO.konf&&SHO.konf._sys)||st.system||'250');
    var span= hs ? (hs.span || 'M') : ((window.SHO&&SHO.konf&&SHO.konf._span)||st.span||'M');
    var nfl = hs ? (hs.lengthModules != null ? hs.lengthModules : 8) : ((window.SHO&&SHO.konf&&(SHO.konf._nFloor||SHO.konf._nfl))||st.moduleLength||8);
    var etg = hs ? (hs.floors != null ? hs.floors : 1) : ((window.SHO&&SHO.konf&&SHO.konf._etagen)||st.floors||1);
    var rt  = hs ? (hs.roofType || 'saddle') : ((window.SHO&&SHO.konf&&SHO.konf._roofType)||st.roofType||'saddle');
    var m   = hs ? (hs.materialMode || 'osb') : ((window.SHO&&SHO.konf&&SHO.konf._mat)||st.material||'osb');
    var wh  = (hs && hs.wallHeights && hs.wallHeights.length) ? hs.wallHeights.slice() : ((window.SHO3&&SHO3.state&&SHO3.state.config&&SHO3.state.config.wallHeights)||['XL','XL','XL']);
    var lang= (window.SHO_LANG&&window.SHO_LANG.code)||'de';
    var curr= (window.SHO_LANG&&window.SHO_LANG.curr)||'\u20ac';
    var rate= (window.SHO_LANG&&window.SHO_LANG.rate)||1;
    var dimMode = window._SHO_DIM_MODE||'off';
    var openings={};
    try{
        Object.keys(SHO.openMap||{}).forEach(function(k){
            var op=SHO.openMap[k];
            if(op){openings[k]={type:op.type||'',defKey:op.defKey||'',posKey:k};}
        });
    }catch(e){}
    var calcData=null;
    try{if(window._SHO_LAST_QTY){calcData={qty:window._SHO_LAST_QTY};}}catch(e){}
    var grundriss = null;
    try {
        if (window._SH_GRUNDRISS_LAST) grundriss = SHO_cloneJson(window._SH_GRUNDRISS_LAST);
    } catch (eG) { grundriss = null; }
    var openings3 = null;
    try {
        if (window.SHO3 && SHO3.state) {
            openings3 = {
                openings: SHO_cloneJson(SHO3.state.openings || []) || [],
                nextId: SHO3.state.nextId != null ? SHO3.state.nextId : 1,
                mode: SHO_cloneJson(SHO3.state.mode) || { expert: true },
                walls: SHO_cloneJson(SHO3.state.walls) || {}
            };
        }
    } catch (e3) { openings3 = null; }
    var houseStateFull = hs ? SHO_cloneJson(hs) : null;
    return {
        version:'3.0',
        savedAt:new Date().toISOString(),
        lang:lang,curr:curr,rate:rate,
        projectMeta:JSON.parse(JSON.stringify(window.SHO.projectMeta||{})),
        houseState:houseStateFull,
        config:{
            system:sys,span:span,moduleLength:nfl,floors:etg,roofType:rt,material:m,wallHeights:wh,
            slopeDirection: hs ? hs.slopeDirection : ((window.SHO&&SHO.konf&&SHO.konf._gefalle)||'vorne'),
            wallHPult: hs ? hs.wallHPult : ((window.SHO&&SHO.konf&&SHO.konf._wallHPult)||0),
            includeBaseFloor: hs ? (hs.includeBaseFloor !== false) : (window.SHO&&SHO.konf&&SHO.konf._withBaseFloor!==false)
        },
        grundriss:grundriss,
        openings3:openings3,
        openings:openings,
        dimensions:{mode:dimMode},
        calculation:calcData
    };
}

function SHO_getOrderState(extra){
    extra = extra || {};
    var state = {};
    try { state = SHO_getProjectState(); } catch(e) { state = {}; }
    var core = {};
    try { core = SHO_getPrintProjectCore(); } catch(e2) {}
    var meta = (window.SHO && SHO.projectMeta) || {};
    var qty = {};
    try { qty = SHO_collectQtyMap(); } catch(e3) {}
    var bom = {};
    try { bom = SHO_buildBOMRows(qty); } catch(e4) {}
    var kalk = {};
    try { kalk = SHO_buildKalkRows(qty); } catch(e5) {}
    var bounds = {};
    try { bounds = SHO_getHouseBoundsFromEntities(); } catch(e6) {}
    return {
        schema: 'snaphouse.order.v1',
        generatedAt: new Date().toISOString(),
        language: (window.SHO_LANG && window.SHO_LANG.code) || 'de',
        currency: (window.SHO_CURR && window.SHO_CURR.code) || 'EUR',
        project: {
            name: meta.projectName || '',
            number: meta.projectNumber || '',
            reference: meta.reference || '',
            date: meta.date || '',
            clientName: meta.clientName || '',
            email: meta.email || '',
            phone: meta.phone || '',
            address: meta.address || '',
            notes: meta.notes || ''
        },
        legal: {
            type: 'binding_order_enquiry',
            contractConclusion: 'contract_only_after_separate_written_order_confirmation_by_herrmann_sarl',
            transportDeliveryAssemblyStructuralReviewExcluded: true
        },
        pricing: {
            mode: extra.priceMode || 'customer',
            herrmannPriceDate: (SHO_getHerrmannPriceMeta().priceDate || ''),
            herrmannEditor: (SHO_getHerrmannPriceMeta().editor || ''),
            source: (SHO_getHerrmannPriceMeta().source || '')
        },
        configuration: core,
        dimensionsMm: {
            width: bounds.widthMm || null,
            depth: bounds.depthMm || null,
            height: bounds.heightMm || null
        },
        quantities: qty,
        bom: {
            rows: bom.rows || [],
            totalWeightKg: bom.totalKg || 0,
            totalVolumeM3: bom.totalVol || 0
        },
        calculation: {
            rows: kalk.rows || [],
            sum: kalk.sum || {},
            vat: kalk.vat || null
        },
        rawProjectState: state,
        note: extra.note || ''
    };
}

function SHO_downloadJsonFile(data, filename){
    try{
        var blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(function(){ try{document.body.removeChild(a);}catch(e){} URL.revokeObjectURL(url); }, 1200);
        return true;
    }catch(ex){
        console.warn('[SHO] JSON download failed:', ex);
        return false;
    }
}

function SHO_saveProject(){
    var data = SHO_getProjectState();
    var meta = data.projectMeta||{};
    var fname = (meta.projectName||'SnapHouse').replace(/[^a-zA-Z0-9_\-äöüÄÖÜß ]/g,'_')+'.snaphouse';
    var blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    var url  = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href=url; a.download=fname;
    document.body.appendChild(a); a.click();
    setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url);},1200);
    SHO_toast(t('proj.saved'));
}

function SHO_loadProject(){
    var inp = document.createElement('input');
    inp.type='file'; inp.accept='.snaphouse,application/json';
    inp.style.display='none';
    document.body.appendChild(inp);
    inp.addEventListener('change',function(){
        var file=inp.files&&inp.files[0];
        if(!file){document.body.removeChild(inp);return;}
        var reader=new FileReader();
        reader.onload=function(ev){
            try{
                var data=JSON.parse(ev.target.result);
                SHO_applyProjectState(data);
                SHO_toast(t('proj.loaded'));
            }catch(e){
                SHO_toast(t('proj.load_error'));
            }
            document.body.removeChild(inp);
        };
        reader.onerror=function(){SHO_toast(t('proj.load_error'));document.body.removeChild(inp);};
        reader.readAsText(file);
    });
    inp.click();
}

function SHO_projectNumberDateCompact(dateStr){
    var d = String(dateStr || '').trim();
    var m = d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if(m) return m[3] + ('0'+m[2]).slice(-2) + ('0'+m[1]).slice(-2);
    m = d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if(m) return m[1] + ('0'+m[2]).slice(-2) + ('0'+m[3]).slice(-2);
    var now = new Date();
    return String(now.getFullYear()) + ('0'+(now.getMonth()+1)).slice(-2) + ('0'+now.getDate()).slice(-2);
}

function SHO_projectNumberCountry(meta){
    var txt = String((meta && meta.address) || '').toUpperCase();
    if (/\b(DE|DEUTSCHLAND|GERMANY)\b/.test(txt)) return 'DE';
    if (/\b(FR|FRANCE|FRANKREICH)\b/.test(txt)) return 'FR';
    if (/\b(CH|SCHWEIZ|SUISSE|SWITZERLAND)\b/.test(txt)) return 'CH';
    if (/\b(AT|ÖSTERREICH|OESTERREICH|AUSTRIA)\b/.test(txt)) return 'AT';
    if (/\b(LU|LUXEMBOURG)\b/.test(txt)) return 'LU';
    if (/\b(BE|BELGIEN|BELGIQUE|BELGIUM)\b/.test(txt)) return 'BE';
    var c = window.SHO_CURR && SHO_CURR.country ? String(SHO_CURR.country).toUpperCase() : '';
    return /^[A-Z]{2}$/.test(c) ? c : 'INT';
}

function SHO_projectNumberSlug(s){
    var out = String(s || 'PROJEKT').toUpperCase();
    try { out = out.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch(e) {}
    out = out.replace(/Ä/g,'AE').replace(/Ö/g,'OE').replace(/Ü/g,'UE').replace(/ß/g,'SS');
    out = out.replace(/[^A-Z0-9]+/g,'').slice(0,8);
    return out || 'PROJEKT';
}

function SHO_projectNumberRandom(){
    return Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4) || '0000';
}

function SHO_generateProjectNumber(meta, keepCode){
    meta = meta || {};
    var date = SHO_projectNumberDateCompact(meta.date);
    var country = SHO_projectNumberCountry(meta);
    var slug = SHO_projectNumberSlug(meta.clientName || meta.projectName);
    var old = String((meta && meta.projectNumber) || '');
    var oldCode = old.match(/-([A-Z0-9]{4})$/);
    var code = keepCode || (oldCode && oldCode[1]) || SHO_projectNumberRandom();
    return 'SH-' + date + '-' + country + '-' + slug + '-' + code;
}

function SHO_applyProjectState(data){
    if (!data) return;
    data = SHO_peelProjectPayload(data);
    var cNorm = SHO_normalizeProjectConfigObject(data.config);
    var hs = data.houseState;
    if (!cNorm && !SHO_houseStateBlobHasCore(hs) && !data.openings3 && !data.grundriss) return;
    var c = data.config;
    if (!c && hs) {
        c = {
            system: hs.system, span: hs.span, moduleLength: hs.lengthModules,
            floors: hs.floors, roofType: hs.roofType, material: hs.materialMode || 'osb',
            wallHeights: hs.wallHeights || ['XL','XL','XL'],
            slopeDirection: hs.slopeDirection, wallHPult: hs.wallHPult, includeBaseFloor: hs.includeBaseFloor
        };
    }
    var cEff = cNorm || {};
    if (data.projectMeta) {
        window.SHO.projectMeta = data.projectMeta;
    }
    if (data.lang && window.SHO_LANG) {
        window.SHO_LANG.code = data.lang;
        if (data.curr) window.SHO_LANG.curr = data.curr;
        if (data.rate) window.SHO_LANG.rate = data.rate;
    }
    if (data.dimensions && data.dimensions.mode) {
        window._SHO_DIM_MODE = data.dimensions.mode;
        SHO_updateDimUI();
    }
    if (data.calculation && data.calculation.qty) {
        window._SHO_LAST_QTY = data.calculation.qty;
    }
    var loadPack = (data.openings3 && Array.isArray(data.openings3.openings)) ? SHO_cloneJson(data.openings3) : null;
    window._SH_PROJECT_LOAD_OPENINGS3 = loadPack;
    if (data.grundriss) {
        try { window._SH_GRUNDRISS_LAST = SHO_cloneJson(data.grundriss); } catch (eGr) {}
    }
    var skipGrundrissHousePatch = !!cNorm || !!(data.config && typeof data.config === 'object' && Object.keys(data.config).length > 0);
    try {
        if (window.SH_setState) {
            var patchLoad = SHO_buildHouseStatePatchFromLoad(cNorm, hs, data.lang);
            if (patchLoad && Object.keys(patchLoad).length) {
                SH_setState(patchLoad, { silent: true });
            }
            if (data.grundriss && data.grundriss.sh_setState && window.SH_setState && !skipGrundrissHousePatch) {
                try {
                    var gst = data.grundriss.sh_setState;
                    SH_setState({
                        system: gst.system || '250',
                        span: gst.span || 'M',
                        lengthModules: gst.lengthModules != null ? gst.lengthModules : 8,
                        floors: gst.floors != null ? gst.floors : 1,
                        roofType: gst.roofType || 'saddle',
                        slopeDirection: gst.slopeDirection || 'vorne',
                        wallHPult: gst.wallHPult != null ? gst.wallHPult : 0,
                        wallHeights: (gst.wallHeights && gst.wallHeights.length) ? gst.wallHeights.slice() : ['XL', 'XL', 'XL'],
                        includeBaseFloor: gst.includeBaseFloor !== false,
                        materialMode: gst.materialMode || 'osb'
                    }, { silent: true });
                } catch (eGs) { console.warn('[SHO_applyProjectState] grundriss sh_setState', eGs); }
            }
        }
    } catch (e) { console.warn('[SHO_applyProjectState] setState failed:', e); }
    if (!window.SH_setState && cEff && Object.keys(cEff).length && SHO.konf) {
        try {
            SHO.konf._sys = cEff.system || '250';
            SHO.konf._span = cEff.span || 'M';
            SHO.konf._nFloor = cEff.moduleLength != null ? cEff.moduleLength : 8;
            SHO.konf._etagen = cEff.floors != null ? cEff.floors : 1;
            SHO.konf._roofType = cEff.roofType || 'saddle';
            SHO.konf._gefalle = cEff.slopeDirection || 'vorne';
            SHO.konf._wallHPult = cEff.wallHPult != null ? cEff.wallHPult : 0;
            SHO.konf._withBaseFloor = cEff.includeBaseFloor !== false;
            SHO.konf._wallHArr = (cEff.wallHeights && cEff.wallHeights.length) ? cEff.wallHeights.slice() : ['XL', 'XL', 'XL'];
            SHO.konf._wallH = SHO.konf._wallHArr[0] || 'XL';
        } catch (eK0) { console.warn('[SHO_applyProjectState] konf fallback', eK0); }
    }
    try {
        if (window.SH_applyToKonf && window.SHK) SH_applyToKonf(window.SHK);
    } catch (eK) {}
    var matMode = (hs && hs.materialMode) || (cEff && cEff.material) || 'osb';
    try {
        if (window.SHO && SHO.konf) SHO.konf._mat = matMode;
        if (window.SHM_setMode) SHM_setMode(matMode === 'plywood' ? 'plywood' : 'osb');
    } catch (eM) {}
    SHO_pushDomFromHouseState();
    var self = window.SHO && SHO._self;
    try {
        if (self && window.SHO_buildHouse && SHO.konf) {
            if (SHO.konf._building) {
                var _tries = 0;
                var _iv = setInterval(function () {
                    _tries++;
                    if (!SHO.konf) { clearInterval(_iv); return; }
                    if (!SHO.konf._building) {
                        clearInterval(_iv);
                        try {
                            SHO_buildHouse(self, { skipOpeningConfirm: true, skipDomToState: true, projectLoadFollowup: true });
                        } catch (eW) { console.warn('[SHO_applyProjectState] rebuild queued', eW); }
                    } else if (_tries > 120) {
                        clearInterval(_iv);
                        console.warn('[SHO_applyProjectState] Timeout: Konfigurator baut noch — bitte Laden erneut versuchen.');
                    }
                }, 100);
            } else {
                SHO_buildHouse(self, { skipOpeningConfirm: true, skipDomToState: true, projectLoadFollowup: true });
            }
        }
    } catch (eB) { console.warn('[SHO_applyProjectState] rebuild:', eB); }
    try {
        if (self && SHO.panelOpen) {
            var body = document.getElementById('sho-pbody');
            if (body) {
                var st2 = (window.SHO3 && SHO3.state && SHO3.state.config) || {};
                var sys = (SHO.konf && SHO.konf._sys) || st2.system || cEff.system || '250';
                var span = (SHO.konf && SHO.konf._span) || st2.span || cEff.span || 'M';
                var nfl = (SHO.konf && (SHO.konf._nFloor || SHO.konf._nfl)) || st2.moduleLength || cEff.moduleLength || 8;
                var etg = (SHO.konf && SHO.konf._etagen) || st2.floors || cEff.floors || 1;
                var rt = (SHO.konf && SHO.konf._roofType) || st2.roofType || cEff.roofType || 'saddle';
                var mat = (SHO.konf && SHO.konf._mat) || st2.material || cEff.material || 'osb';
                body.innerHTML = SHO_panelHTML(SHO.panelOpen, sys, span, nfl, etg, rt, mat);
                SHO_bindPanel(self, SHO.panelOpen);
            }
        }
    } catch (e) {}
}

// ── PART 3: Project Meta Dialog ───────────────────────────────────────────────
window.SHO_openProjectMetaDialog = function(onConfirm, onCancel){
    var meta = window.SHO.projectMeta||{};
    // set default date if empty
    if(!meta.date){meta.date=new Date().toLocaleDateString('de-DE');}
    if(!meta.projectNumber){meta.projectNumber=SHO_generateProjectNumber(meta);}
    // Remove any existing dialog
    var old=document.getElementById('sho-meta-dlg');
    if(old)old.parentNode.removeChild(old);

    var overlay=document.createElement('div');
    overlay.id='sho-meta-dlg';
    overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:99999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px);';

    var card=document.createElement('div');
    card.style.cssText='background:#fff;border-radius:20px;padding:32px 28px 24px;width:min(520px,96vw);max-height:88vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,0.22);font-family:system-ui,sans-serif;';

    function fld(id,label,val,placeholder,required){
        return '<div style="margin-bottom:14px;">'+
            '<label style="display:block;font-size:0.72rem;font-weight:700;color:'+(required?'#2C5F2E':'#6E6E73')+';letter-spacing:0.06em;text-transform:uppercase;margin-bottom:5px;">'+
            label+(required?' <span style="color:#D32F2F">*</span>':'')+
            '</label>'+
            '<input id="'+id+'" type="text" value="'+(val||'')+'" placeholder="'+(placeholder||'')+'" style="width:100%;padding:10px 13px;border:1.5px solid '+(required?'#2C5F2E':'#E5E5EA')+';border-radius:10px;font-size:0.85rem;outline:none;transition:0.15s;background:#FAFAFA;"/>'+
            '</div>';
    }

    card.innerHTML=
        '<div style="display:flex;align-items:center;gap:14px;margin-bottom:22px;">'+
            '<div style="width:44px;height:44px;background:linear-gradient(135deg,#2C5F2E,#1A3A1C);border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">'+
                '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>'+
            '</div>'+
            '<div>'+
                '<div style="font-size:1.05rem;font-weight:700;color:#1D1D1F;">'+t('meta.title')+'</div>'+
                '<div style="font-size:0.75rem;color:#6E6E73;">'+t('meta.sub')+'</div>'+
            '</div>'+
        '</div>'+
        fld('sho-meta-name', t('meta.project_name'), meta.projectName, 'z.B. Einfamilienhaus Herrmann', true)+
        fld('sho-meta-client', t('meta.client'), meta.clientName, 'Name des Bauherrn')+
        fld('sho-meta-addr', t('meta.address'), meta.address, 'Straße, Ort')+
        fld('sho-meta-date', t('meta.date'), meta.date, 'TT.MM.JJJJ')+
        fld('sho-meta-projnum', t('meta.project_number'), meta.projectNumber, 'z.B. SH-20260425-DE-MEIER-7K3Q')+
        fld('sho-meta-email', t('meta.email'), meta.email, 'kontakt@beispiel.de')+
        fld('sho-meta-phone', t('meta.phone'), meta.phone, '+49 ...')+
        '<div style="margin-bottom:14px;">'+
            '<label style="display:block;font-size:0.72rem;font-weight:700;color:#6E6E73;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:5px;">'+t('meta.notes')+'</label>'+
            '<textarea id="sho-meta-notes" rows="3" style="width:100%;padding:10px 13px;border:1.5px solid #E5E5EA;border-radius:10px;font-size:0.85rem;outline:none;resize:vertical;background:#FAFAFA;">'+(meta.notes||'')+'</textarea>'+
        '</div>'+
        fld('sho-meta-ref', t('meta.reference'), meta.reference, 'Interne Referenz')+
        '<div style="display:flex;gap:10px;margin-top:8px;">'+
            '<button id="sho-meta-save" style="flex:1;padding:12px;background:linear-gradient(135deg,#2C5F2E,#1A3A1C);color:#fff;border:none;border-radius:11px;font-size:0.83rem;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(44,95,46,0.25);">'+t('meta.save_btn')+'</button>'+
            '<button id="sho-meta-skip" style="padding:12px 18px;background:#F5F5F7;color:#1D1D1F;border:1.5px solid #E5E5EA;border-radius:11px;font-size:0.83rem;font-weight:600;cursor:pointer;">'+t('meta.skip_btn')+'</button>'+
            '<button id="sho-meta-cancel" style="padding:12px 16px;background:#fff;color:#888;border:1.5px solid #E5E5EA;border-radius:11px;font-size:0.83rem;font-weight:500;cursor:pointer;">'+t('meta.cancel_btn')+'</button>'+
        '</div>';

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    var projNumInput = document.getElementById('sho-meta-projnum');
    var autoProjNum = !((window.SHO.projectMeta||{}).projectNumber);
    if (projNumInput) {
        projNumInput.dataset.auto = autoProjNum ? '1' : '0';
        projNumInput.addEventListener('input', function(){ this.dataset.auto = '0'; });
    }

    function syncAutoProjectNumber(){
        var pn = document.getElementById('sho-meta-projnum');
        if(!pn || pn.dataset.auto !== '1') return;
        var tmp = {
            projectName:(document.getElementById('sho-meta-name')||{value:''}).value.trim(),
            clientName:(document.getElementById('sho-meta-client')||{value:''}).value.trim(),
            address:(document.getElementById('sho-meta-addr')||{value:''}).value.trim(),
            date:(document.getElementById('sho-meta-date')||{value:''}).value.trim(),
            projectNumber:pn.value
        };
        pn.value = SHO_generateProjectNumber(tmp);
    }
    ['sho-meta-name','sho-meta-client','sho-meta-addr','sho-meta-date'].forEach(function(id){
        var el = document.getElementById(id);
        if(el) el.addEventListener('input', syncAutoProjectNumber);
    });
    syncAutoProjectNumber();

    function readFields(){
        return {
            projectName:(document.getElementById('sho-meta-name')||{value:''}).value.trim(),
            clientName:(document.getElementById('sho-meta-client')||{value:''}).value.trim(),
            address:(document.getElementById('sho-meta-addr')||{value:''}).value.trim(),
            date:(document.getElementById('sho-meta-date')||{value:''}).value.trim(),
            projectNumber:(document.getElementById('sho-meta-projnum')||{value:''}).value.trim(),
            email:(document.getElementById('sho-meta-email')||{value:''}).value.trim(),
            phone:(document.getElementById('sho-meta-phone')||{value:''}).value.trim(),
            notes:(document.getElementById('sho-meta-notes')||{value:''}).value.trim(),
            reference:(document.getElementById('sho-meta-ref')||{value:''}).value.trim()
        };
    }

    function close(){overlay.parentNode&&overlay.parentNode.removeChild(overlay);}

    document.getElementById('sho-meta-save').addEventListener('click',function(){
        var data=readFields();
        if(!data.projectName){
            var n=document.getElementById('sho-meta-name');
            if(n){n.style.borderColor='#D32F2F';n.focus();}
            return;
        }
        window.SHO.projectMeta=data;
        close();
        if(typeof onConfirm==='function')onConfirm(data);
    });
    document.getElementById('sho-meta-skip').addEventListener('click',function(){
        var data=readFields();
        window.SHO.projectMeta=data;
        close();
        if(typeof onConfirm==='function')onConfirm(data);
    });
    document.getElementById('sho-meta-cancel').addEventListener('click',function(){
        close();
        if(typeof onCancel==='function')onCancel();
    });
    overlay.addEventListener('click',function(e){if(e.target===overlay){close();if(typeof onCancel==='function')onCancel();}});
};

window.SHO_ensureProjectMetaBeforeSave = function(onReady){
    var meta=window.SHO.projectMeta||{};
    if(meta.projectName){if(typeof onReady==='function')onReady();return;}
    window.SHO_openProjectMetaDialog(onReady,null);
};

window.SHO_ensureProjectMetaBeforePrint = function(onReady){
    var meta=window.SHO.projectMeta||{};
    if(meta.projectName){if(typeof onReady==='function')onReady();return;}
    window.SHO_openProjectMetaDialog(onReady,null);
};

window.SHO_renderProjectMetaSummary = function(){
    var meta=window.SHO.projectMeta||{};
    if(!meta.projectName)return '<span style="color:#AAA;font-style:italic;">'+t('proj.no_meta')+'</span>';
    var s='<strong>'+meta.projectName+'</strong>';
    if(meta.clientName)s+=' · '+meta.clientName;
    if(meta.address)s+=' · '+meta.address;
    if(meta.date)s+=' · '+meta.date;
    return s;
};

// ── PART 1: Dimension Toggle System ──────────────────────────────────────────
window._SHO_DIM_MODE = 'off'; // 'off' | 'house' | 'opening'

var _SHO_DIM_RAF = null;
var _SHO_DIM_LABELS = [];
var _SHO_DIM_GEO_CACHE = { ts:0, count:0, bounds:null };

function SHO_updateDimUI(){
    var btn=document.getElementById('sho-dim-btn');
    if(!btn)return;
    var mode=window._SHO_DIM_MODE||'off';
    var labels={off:t('dim.off'),house:t('dim.house'),opening:t('dim.opening')};
    var icons={off:'☐',house:'↔',opening:'⊞'};
    btn.textContent=(icons[mode]||'☐')+' '+(labels[mode]||mode);
    btn.style.background=mode==='off'?'rgba(0,0,0,0.35)':(mode==='house'?'rgba(44,95,46,0.85)':'rgba(44,95,46,0.65)');
    // toggle overlay
    var overlay=document.getElementById('sho-dim-overlay');
    if(overlay)overlay.style.display=mode==='off'?'none':'block';
    if(mode!=='off'){
        SHO_scheduleDimUpdate();
    } else {
        if(_SHO_DIM_RAF){cancelAnimationFrame(_SHO_DIM_RAF);_SHO_DIM_RAF=null;}
        SHO_clearDimLabels();
    }
}

function SHO_clearDimLabels(){
    var ol=document.getElementById('sho-dim-overlay');
    if(ol)ol.innerHTML='';
    _SHO_DIM_LABELS=[];
}

function SHO_scheduleDimUpdate(){
    if(_SHO_DIM_RAF)cancelAnimationFrame(_SHO_DIM_RAF);
    _SHO_DIM_RAF=requestAnimationFrame(function(){
        _SHO_DIM_RAF=null;
        SHO_renderDimensions();
        // continue loop while active
        if(window._SHO_DIM_MODE!=='off'){
            _SHO_DIM_RAF=requestAnimationFrame(SHO_renderDimensions);
        }
    });
}

function SHO_renderDimensions(){
    var ol=document.getElementById('sho-dim-overlay');
    if(!ol)return;
    var mode=window._SHO_DIM_MODE||'off';
    if(mode==='off'){ol.innerHTML='';return;}

    try{
        var cam=window.SHO&&SHO.cam;
        if(!cam||!cam.camera)return;
        var k = window.SHK || (window.SHO && SHO.konf);
        function _computeHouseBounds(){
            var now = Date.now();
            var ents = (k && Array.isArray(k._entities)) ? k._entities : [];
            if(_SHO_DIM_GEO_CACHE.bounds && (now - _SHO_DIM_GEO_CACHE.ts) < 250 && _SHO_DIM_GEO_CACHE.count === ents.length){
                return _SHO_DIM_GEO_CACHE.bounds;
            }
            var b = {xMin:Infinity,xMax:-Infinity,yMin:Infinity,yMax:-Infinity,zMin:Infinity,zMax:-Infinity};
            var got = false;
            ents.forEach(function(ent){
                if(!ent || !ent.enabled) return;
                var renders = [];
                try{ renders = ent.findComponents ? ent.findComponents('render') : []; }catch(e0){}
                if(!renders || !renders.length) return;
                renders.forEach(function(rc){
                    if(!rc || !rc.meshInstances) return;
                    rc.meshInstances.forEach(function(mi){
                        if(!mi || !mi.aabb) return;
                        var mn = mi.aabb.getMin();
                        var mx = mi.aabb.getMax();
                        if(!mn || !mx) return;
                        b.xMin = Math.min(b.xMin, mn.x); b.xMax = Math.max(b.xMax, mx.x);
                        b.yMin = Math.min(b.yMin, mn.y); b.yMax = Math.max(b.yMax, mx.y);
                        b.zMin = Math.min(b.zMin, mn.z); b.zMax = Math.max(b.zMax, mx.z);
                        got = true;
                    });
                });
            });
            if(!got){
                var x0 = (k && typeof k._xOff_ref === 'number') ? k._xOff_ref : 0;
                var x1 = x0 + ((k && typeof k._totalW_ref === 'number') ? k._totalW_ref : 4.8);
                var z0 = (k && typeof k._zFront_ref === 'number') ? k._zFront_ref : 0;
                var z1 = (k && typeof k._zBack_ref === 'number') ? k._zBack_ref : 4.8;
                var y1 = (k && typeof k._wallTop_ref === 'number') ? k._wallTop_ref : 3;
                b = {xMin:Math.min(x0,x1),xMax:Math.max(x0,x1),yMin:0,yMax:Math.max(0,y1),zMin:Math.min(z0,z1),zMax:Math.max(z0,z1)};
            }
            _SHO_DIM_GEO_CACHE = { ts:now, count:ents.length, bounds:b };
            return b;
        }
        var hb = _computeHouseBounds();
        var spanM = Math.max(0, hb.xMax - hb.xMin);
        var lenM = Math.max(0, hb.zMax - hb.zMin);
        var totalH = Math.max(0, hb.yMax - hb.yMin);

        ol.innerHTML='';

        function world2screen(px,py,pz){
            try{
                var v=new pc.Vec3(px,py,pz);
                var s=cam.camera.worldToScreen(v,new pc.Vec2());
                return {x:Math.round(s.x),y:Math.round(s.y)};
            }catch(e){return null;}
        }

        function addLabel(p1,p2,label,color){
            var s1=world2screen(p1.x,p1.y,p1.z);
            var s2=world2screen(p2.x,p2.y,p2.z);
            if(!s1||!s2)return;
            // dim line
            var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
            svg.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:visible;';
            svg.setAttribute('width','100%');svg.setAttribute('height','100%');
            var mx=(s1.x+s2.x)/2, my=(s1.y+s2.y)/2;
            var dx=s2.x-s1.x, dy=s2.y-s1.y, len=Math.sqrt(dx*dx+dy*dy)||1;
            var nx=-dy/len*12, ny=dx/len*12;
            var line=document.createElementNS('http://www.w3.org/2000/svg','line');
            line.setAttribute('x1',s1.x+nx);line.setAttribute('y1',s1.y+ny);
            line.setAttribute('x2',s2.x+nx);line.setAttribute('y2',s2.y+ny);
            line.setAttribute('stroke',color||'#2C5F2E');line.setAttribute('stroke-width','1.5');
            line.setAttribute('marker-start','url(#sh-arr)');line.setAttribute('marker-end','url(#sh-arr)');
            var defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
            var marker=document.createElementNS('http://www.w3.org/2000/svg','marker');
            marker.setAttribute('id','sh-arr');marker.setAttribute('markerWidth','8');marker.setAttribute('markerHeight','8');
            marker.setAttribute('refX','4');marker.setAttribute('refY','4');marker.setAttribute('orient','auto');
            var path=document.createElementNS('http://www.w3.org/2000/svg','path');
            path.setAttribute('d','M0,0 L8,4 L0,8 Z');path.setAttribute('fill',color||'#2C5F2E');
            marker.appendChild(path);defs.appendChild(marker);svg.appendChild(defs);
            svg.appendChild(line);
            ol.appendChild(svg);
            // label chip
            var chip=document.createElement('div');
            chip.style.cssText='position:absolute;background:rgba(44,95,46,0.88);color:#fff;font-size:11px;font-weight:700;'+
                'padding:2px 7px;border-radius:5px;white-space:nowrap;pointer-events:none;transform:translate(-50%,-50%);'+
                'left:'+(mx+nx*2)+'px;top:'+(my+ny*2)+'px;';
            chip.textContent=label;
            ol.appendChild(chip);
        }

        if(mode==='house'){
            var yDim = hb.yMin + 0.12;
            // Breite (X-Ausdehnung)
            addLabel(
                {x:hb.xMin,y:yDim,z:hb.zMin},
                {x:hb.xMax,y:yDim,z:hb.zMin},
                (spanM*1000).toFixed(0)+' mm',
                '#2C5F2E'
            );
            // Länge (Z-Ausdehnung)
            addLabel(
                {x:hb.xMin,y:yDim,z:hb.zMin},
                {x:hb.xMin,y:yDim,z:hb.zMax},
                (lenM*1000).toFixed(0)+' mm',
                '#2C5F2E'
            );
            // Höhe (Y-Ausdehnung)
            addLabel(
                {x:hb.xMin-0.22,y:hb.yMin,z:hb.zMin},
                {x:hb.xMin-0.22,y:hb.yMax,z:hb.zMin},
                (totalH*1000).toFixed(0)+' mm',
                '#1565C0'
            );
        } else if(mode==='opening'){
            try{
                var openings = [];
                if(window.SHO3 && SHO3.state && Array.isArray(SHO3.state.openings)){
                    openings = SHO3.state.openings.slice();
                } else if(window.SHO && SHO.openMap){
                    Object.keys(SHO.openMap).forEach(function(k){ openings.push(SHO.openMap[k]); });
                }
                function _entitySize(ent){
                    if(!ent) return null;
                    var b = {xMin:Infinity,xMax:-Infinity,yMin:Infinity,yMax:-Infinity,zMin:Infinity,zMax:-Infinity};
                    var got = false;
                    try{
                        var rcs = ent.findComponents ? ent.findComponents('render') : [];
                        (rcs||[]).forEach(function(rc){
                            (rc.meshInstances||[]).forEach(function(mi){
                                if(!mi || !mi.aabb) return;
                                var mn = mi.aabb.getMin(), mx = mi.aabb.getMax();
                                if(!mn || !mx) return;
                                b.xMin=Math.min(b.xMin,mn.x); b.xMax=Math.max(b.xMax,mx.x);
                                b.yMin=Math.min(b.yMin,mn.y); b.yMax=Math.max(b.yMax,mx.y);
                                b.zMin=Math.min(b.zMin,mn.z); b.zMax=Math.max(b.zMax,mx.z);
                                got = true;
                            });
                        });
                    }catch(ex){}
                    if(!got) return null;
                    var dx=Math.max(0,b.xMax-b.xMin), dy=Math.max(0,b.yMax-b.yMin), dz=Math.max(0,b.zMax-b.zMin);
                    return {dx:dx,dy:dy,dz:dz};
                }
                openings.forEach(function(op, idx){
                    if(!op) return;
                    var ent = op._entity || op.entity || null;
                    var pos = null;
                    if(ent && ent.getPosition) pos = ent.getPosition();
                    else if(op.world && typeof op.world.px==='number'){
                        pos = {x:op.world.px,y:op.world.py,z:op.world.pz};
                    }
                    if(!pos) return;

                    var face = String(op.face||'');
                    var size = _entitySize(ent);
                    var w = 0.6, h = 1.2;
                    if(size){
                        if(face==='roof-front' || face==='roof-back' || face==='roof'){
                            var vals=[size.dx,size.dy,size.dz].sort(function(a,b){return b-a;});
                            w = vals[0] || w;
                            h = vals[1] || h;
                        } else {
                            w = Math.max(size.dx,size.dz) || w;
                            h = size.dy || h;
                        }
                    } else if(op.mm){
                        w = (parseFloat(op.mm)||600)/1000;
                    } else if(op.slots){
                        w = ((parseInt(op.slots,10)||1)*600)/1000;
                    }

                    var yBase = (typeof pos.y==='number') ? pos.y : 0;
                    var spread = (idx%3)*0.035; // reduziert Label-Überlagerung
                    var midY = yBase + (face.indexOf('roof')===0 ? 0.02 : h*0.5 + spread);
                    var color = (face.indexOf('roof')===0) ? '#8E44AD' : '#E65100';
                    var lbl = Math.round(w*1000)+' × '+Math.round(h*1000)+' mm';

                    if(face==='south' || face==='north'){
                        addLabel({x:pos.x-w*0.5,y:midY,z:pos.z},{x:pos.x+w*0.5,y:midY,z:pos.z},lbl,color);
                    } else if(face==='east' || face==='west'){
                        addLabel({x:pos.x,y:midY,z:pos.z-w*0.5},{x:pos.x,y:midY,z:pos.z+w*0.5},lbl,color);
                    } else {
                        // Dachflächen: entlang der dominanten Horizontalachse beschriften
                        if(size && size.dx >= size.dz){
                            addLabel({x:pos.x-w*0.5,y:midY,z:pos.z},{x:pos.x+w*0.5,y:midY,z:pos.z},lbl,color);
                        } else {
                            addLabel({x:pos.x,y:midY,z:pos.z-w*0.5},{x:pos.x,y:midY,z:pos.z+w*0.5},lbl,color);
                        }
                    }
                });
            }catch(e2){}
        }
    }catch(e){}
}

function SHO_initDimToggle(){
    // Create overlay canvas
    var canvas=document.getElementById('application-canvas')||document.querySelector('canvas');
    var parent=canvas?canvas.parentNode:document.body;
    var ol=document.createElement('div');
    ol.id='sho-dim-overlay';
    ol.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;z-index:999;overflow:hidden;';
    if(canvas&&canvas.parentNode){
        canvas.parentNode.style.position='relative';
        canvas.parentNode.insertBefore(ol,canvas.nextSibling);
    } else {
        document.body.appendChild(ol);
    }
    // Create toggle button in topbar
    var topbar=document.getElementById('sho-topbar');
    if(!topbar)return;
    var btn=document.createElement('button');
    btn.id='sho-dim-btn';
    btn.title=t('dim.toggle_tip');
    btn.style.cssText='background:rgba(0,0,0,0.35);color:#fff;border:none;padding:6px 11px;border-radius:8px;font-size:0.72rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:0.15s;';
    btn.textContent='\u2610 '+t('dim.off');
    btn.addEventListener('click',function(){
        var modes=['off','house','opening'];
        var cur=window._SHO_DIM_MODE||'off';
        var idx=modes.indexOf(cur);
        window._SHO_DIM_MODE=modes[(idx+1)%modes.length];
        SHO_updateDimUI();
    });
    // insert before last element in topbar
    var children=topbar.children;
    if(children.length>0){
        topbar.insertBefore(btn,children[children.length-1]);
    } else {
        topbar.appendChild(btn);
    }
}

// Init dim toggle after DOM ready
setTimeout(function(){SHO_initDimToggle();},2500);

// ── Globale Exports für Auto-Preis und Auto-Maß ─────────────────────────────
window.SHO_updateDimUI = SHO_updateDimUI;
window.SHO_buildStuecklisteHTML = SHO_buildStuecklisteHTML;

// ── Stückliste & Kostenberechnung ────────────────────────────────────────────
// CSV-Lookup: WikiHouse Blocks → Kosten (208 Blöcke, aus All_Blocks-All_blocks.csv)
var SHO_BLOCKS = {"SKYLARK250_WALL-S10-1":{"ty":"Wall","tc":94.0,"mc":32.53,"kg":21.0,"sh":0.9,"mft":0.5,"pc":18.0},"SKYLARK250_WALL-S10-2":{"ty":"Wall","tc":74.0,"mc":28.92,"kg":19.0,"sh":0.8,"mft":0.4,"pc":16.0},"SKYLARK250_WALL-S10+4":{"ty":"Wall","tc":79.0,"mc":32.53,"kg":21.0,"sh":0.9,"mft":0.5,"pc":18.0},"SKYLARK250_WALL-S10+3":{"ty":"Wall","tc":74.0,"mc":28.92,"kg":19.0,"sh":0.8,"mft":0.4,"pc":16.0},"SKYLARK250_WALL-S10+5":{"ty":"Wall","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK250_WALL-S10-6":{"ty":"Wall","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK250_WALL-S10-8":{"ty":"Wall","tc":99.0,"mc":43.38,"kg":28.0,"sh":1.2,"mft":0.6,"pc":24.0},"SKYLARK250_WALL-S10+7":{"ty":"Wall","tc":93.0,"mc":39.77,"kg":26.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK250_WALL-S10-5R":{"ty":"Wall","tc":109.0,"mc":39.77,"kg":26.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK250_WALL-S10+6R":{"ty":"Wall","tc":115.0,"mc":43.38,"kg":28.0,"sh":1.2,"mft":0.6,"pc":24.0},"SKYLARK250_WALL-S10+7R":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10-8R":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10-9R":{"ty":"Wall","tc":135.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-G42-1":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":31.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-G42-2":{"ty":"Wall","tc":133.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-G42-3":{"ty":"Wall","tc":152.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WALL-G42-3R":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-G42-3R2":{"ty":"Wall","tc":152.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WALL-G42-4R":{"ty":"Wall","tc":194.0,"mc":90.38,"kg":39.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-4R2":{"ty":"Wall","tc":195.0,"mc":90.38,"kg":39.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-4":{"ty":"Wall","tc":195.0,"mc":90.38,"kg":39.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-5R":{"ty":"Wall","tc":196.0,"mc":90.38,"kg":46.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-6":{"ty":"Wall","tc":195.0,"mc":90.38,"kg":39.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-6R2":{"ty":"Wall","tc":195.0,"mc":90.38,"kg":39.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WALL-G42-7":{"ty":"Wall","tc":164.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_WALL-G42-7R2":{"ty":"Wall","tc":164.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_WALL-G42-8":{"ty":"Wall","tc":133.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-G42-9":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":31.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10+1":{"ty":"Wall","tc":94.0,"mc":32.53,"kg":21.0,"sh":0.9,"mft":0.5,"pc":18.0},"SKYLARK250_WALL-S10+2":{"ty":"Wall","tc":74.0,"mc":28.92,"kg":19.0,"sh":0.8,"mft":0.4,"pc":16.0},"SKYLARK250_WALL-S10-3":{"ty":"Wall","tc":74.0,"mc":28.92,"kg":19.0,"sh":0.8,"mft":0.4,"pc":16.0},"SKYLARK250_WALL-S10-7":{"ty":"Wall","tc":93.0,"mc":39.77,"kg":26.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK250_WALL-S10+6":{"ty":"Wall","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK250_WALL-S10-4":{"ty":"Wall","tc":79.0,"mc":32.53,"kg":21.0,"sh":0.9,"mft":0.5,"pc":18.0},"SKYLARK250_WALL-S10+8":{"ty":"Wall","tc":99.0,"mc":43.38,"kg":28.0,"sh":1.2,"mft":0.6,"pc":24.0},"SKYLARK250_WALL-S10+5R":{"ty":"Wall","tc":109.0,"mc":39.77,"kg":26.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK250_WALL-S10+8R":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10+9R":{"ty":"Wall","tc":135.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10-6R":{"ty":"Wall","tc":115.0,"mc":43.38,"kg":28.0,"sh":1.2,"mft":0.6,"pc":24.0},"SKYLARK250_WALL-S10-7R":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_WALL-S10-5":{"ty":"Wall","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK250_WALL-S":{"ty":"Wall","tc":134.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK250_CORNER-S":{"ty":"Wall","tc":101.0,"mc":45.19,"kg":26.0,"sh":1.3,"mft":0.6,"pc":25.0},"SKYLARK250_WALL-M":{"ty":"Wall","tc":164.0,"mc":72.3,"kg":36.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_CORNER-M":{"ty":"Wall","tc":102.0,"mc":45.19,"kg":29.0,"sh":1.3,"mft":0.6,"pc":25.0},"SKYLARK250_CORNER-XL":{"ty":"Wall","tc":150.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WALL-XL":{"ty":"Wall","tc":218.0,"mc":90.38,"kg":52.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WINDOW-S1":{"ty":"Windows and doorways","tc":131.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_DOOR-S1":{"ty":"Windows and doorways","tc":136.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_WINDOW-S2":{"ty":"Windows and doorways","tc":190.0,"mc":101.22,"kg":66.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_WINDOW-S3":{"ty":"Windows and doorways","tc":131.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WINDOW-S4":{"ty":"Windows and doorways","tc":149.0,"mc":75.92,"kg":44.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK250_DOOR-S2":{"ty":"Windows and doorways","tc":185.0,"mc":101.22,"kg":51.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_WINDOW-M1":{"ty":"Windows and doorways","tc":143.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_DOOR-M1":{"ty":"Windows and doorways","tc":136.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_WINDOW-M2":{"ty":"Windows and doorways","tc":190.0,"mc":101.22,"kg":66.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_WINDOW-M3":{"ty":"Windows and doorways","tc":131.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WINDOW-M4":{"ty":"Windows and doorways","tc":149.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK250_DOOR-M2":{"ty":"Windows and doorways","tc":255.0,"mc":144.6,"kg":73.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_WINDOW-L3":{"ty":"Windows and doorways","tc":143.0,"mc":72.3,"kg":36.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_WINDOW-L4":{"ty":"Windows and doorways","tc":173.0,"mc":90.38,"kg":46.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_DOOR-XL1":{"ty":"Windows and doorways","tc":165.0,"mc":90.38,"kg":59.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WINDOW-XL1":{"ty":"Windows and doorways","tc":175.0,"mc":83.15,"kg":54.0,"sh":2.3,"mft":1.2,"pc":46.0},"SKYLARK250_WINDOW-XL2":{"ty":"Windows and doorways","tc":217.0,"mc":108.45,"kg":70.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_WINDOW-XL3":{"ty":"Windows and doorways","tc":187.0,"mc":90.38,"kg":59.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_WINDOW-XL4":{"ty":"Windows and doorways","tc":205.0,"mc":101.22,"kg":66.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_DOOR-XL2":{"ty":"Windows and doorways","tc":185.0,"mc":101.22,"kg":44.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_FLOOR-XXS-0":{"ty":"Floor","tc":233.0,"mc":126.53,"kg":73.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK250_END-XXS-0":{"ty":"Floor","tc":148.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_FLOOR-XXS-1":{"ty":"Floor","tc":204.0,"mc":108.45,"kg":70.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_END-XXS-1":{"ty":"Floor","tc":148.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_XFLOOR-XXS-0":{"ty":"Floor","tc":262.0,"mc":144.6,"kg":73.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_FLOOR-XS-0":{"ty":"Floor","tc":260.0,"mc":137.37,"kg":69.0,"sh":3.8,"mft":1.9,"pc":76.0},"SKYLARK250_END-XS-0":{"ty":"Floor","tc":166.0,"mc":83.15,"kg":48.0,"sh":2.3,"mft":1.2,"pc":46.0},"SKYLARK250_FLOOR-XS-1":{"ty":"Floor","tc":243.0,"mc":126.53,"kg":64.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK250_END-XS-1":{"ty":"Floor","tc":166.0,"mc":83.15,"kg":48.0,"sh":2.3,"mft":1.2,"pc":46.0},"SKYLARK250_XFLOOR-XS-0":{"ty":"Floor","tc":330.0,"mc":180.75,"kg":104.0,"sh":5.0,"mft":2.5,"pc":100.0},"SKYLARK250_FLOOR-S-0":{"ty":"Floor","tc":289.0,"mc":144.6,"kg":83.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_END-S-0":{"ty":"Floor","tc":200.0,"mc":93.99,"kg":54.0,"sh":2.6,"mft":1.3,"pc":52.0},"SKYLARK250_FLOOR-S-1":{"ty":"Floor","tc":289.0,"mc":144.6,"kg":94.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_END-S-1":{"ty":"Floor","tc":200.0,"mc":93.99,"kg":54.0,"sh":2.6,"mft":1.3,"pc":52.0},"SKYLARK250_XFLOOR-S-0":{"ty":"Floor","tc":377.0,"mc":198.83,"kg":100.0,"sh":5.5,"mft":2.8,"pc":110.0},"SKYLARK250_FLOOR-M-0":{"ty":"Floor","tc":331.0,"mc":155.45,"kg":101.0,"sh":4.3,"mft":2.2,"pc":86.0},"SKYLARK250_END-M-0":{"ty":"Floor","tc":224.0,"mc":108.45,"kg":62.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_FLOOR-M-1":{"ty":"Floor","tc":331.0,"mc":155.45,"kg":101.0,"sh":4.3,"mft":2.2,"pc":86.0},"SKYLARK250_END-M-1":{"ty":"Floor","tc":224.0,"mc":108.45,"kg":62.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_XFLOOR-M-0":{"ty":"Floor","tc":430.0,"mc":216.9,"kg":109.0,"sh":6.0,"mft":3.0,"pc":120.0},"SKYLARK250_XFLOOR-L-0":{"ty":"Floor","tc":459.0,"mc":224.13,"kg":113.0,"sh":6.2,"mft":3.1,"pc":124.0},"SKYLARK250_ROOF-XXS10":{"ty":"Roof","tc":233.0,"mc":126.53,"kg":73.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK250_ROOF-XXS42":{"ty":"Roof","tc":145.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK250_SKYLIGHT-XXS":{"ty":"Roof","tc":257.0,"mc":133.76,"kg":87.0,"sh":3.7,"mft":1.9,"pc":74.0},"SKYLARK250_ROOF-XS10":{"ty":"Roof","tc":272.0,"mc":144.6,"kg":94.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_ROOF-XS42":{"ty":"Roof","tc":184.0,"mc":90.38,"kg":52.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK250_SKYLIGHT-XS":{"ty":"Roof","tc":286.0,"mc":144.6,"kg":94.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_ROOF-S10":{"ty":"Roof","tc":301.0,"mc":151.83,"kg":76.0,"sh":4.2,"mft":2.1,"pc":84.0},"SKYLARK250_ROOF-S42":{"ty":"Roof","tc":219.0,"mc":101.22,"kg":51.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK250_SKYLIGHT-S":{"ty":"Roof","tc":352.0,"mc":173.52,"kg":100.0,"sh":4.8,"mft":2.4,"pc":96.0},"SKYLARK250_ROOF-M10":{"ty":"Roof","tc":360.0,"mc":173.52,"kg":100.0,"sh":4.8,"mft":2.4,"pc":96.0},"SKYLARK250_ROOF-M42":{"ty":"Roof","tc":261.0,"mc":112.07,"kg":73.0,"sh":3.1,"mft":1.6,"pc":62.0},"SKYLARK250_SKYLIGHT-M":{"ty":"Roof","tc":397.0,"mc":184.36,"kg":106.0,"sh":5.1,"mft":2.6,"pc":102.0},"SKYLARK250_ROOF-L10":{"ty":"Roof","tc":389.0,"mc":180.75,"kg":117.0,"sh":5.0,"mft":2.5,"pc":100.0},"SKYLARK250_ROOF-L42":{"ty":"Roof","tc":302.0,"mc":126.53,"kg":73.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK250_SKYLIGHT-L":{"ty":"Roof","tc":468.0,"mc":216.9,"kg":140.0,"sh":6.0,"mft":3.0,"pc":120.0},"SKYLARK250_STAIR-S1":{"ty":"Stair","tc":214.0,"mc":108.45,"kg":55.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_STAIR-M1":{"ty":"Stair","tc":214.0,"mc":108.45,"kg":62.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_STAIR-L1":{"ty":"Stair","tc":243.0,"mc":126.53,"kg":73.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK250_STAIR-XL1":{"ty":"Stair","tc":272.0,"mc":144.6,"kg":83.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK250_TIES":{"ty":"Other","tc":1.0,"mc":0.24,"kg":0.0,"sh":0.0,"mft":0.0,"pc":0.13},"SKYLARK250_WALL-L":{"ty":"Wall","tc":179.0,"mc":81.34,"kg":53.0,"sh":2.3,"mft":1.1,"pc":45.0},"SKYLARK250_CORNER-L":{"ty":"Wall","tc":134.0,"mc":65.07,"kg":37.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK250_WINDOW-L1":{"ty":"Windows and doorways","tc":148.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK250_WINDOW-L2":{"ty":"Windows and doorways","tc":202.0,"mc":108.45,"kg":70.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK250_DOOR-L1":{"ty":"Windows and doorways","tc":142.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK250_DOOR-L2":{"ty":"Windows and doorways","tc":208.0,"mc":115.68,"kg":50.0,"sh":3.2,"mft":1.6,"pc":64.0},"SKYLARK250_FLOOR-L-0":{"ty":"Floor","tc":377.0,"mc":173.52,"kg":112.0,"sh":4.8,"mft":2.4,"pc":96.0},"SKYLARK250_END-L-0":{"ty":"Floor","tc":243.0,"mc":119.29,"kg":69.0,"sh":3.3,"mft":1.7,"pc":66.0},"SKYLARK250_FLOOR-L-1":{"ty":"Floor","tc":377.0,"mc":173.52,"kg":112.0,"sh":4.8,"mft":2.4,"pc":96.0},"SKYLARK250_END-L-1":{"ty":"Floor","tc":243.0,"mc":119.29,"kg":69.0,"sh":3.3,"mft":1.7,"pc":66.0},"SKYLARK200_WALL-G42-1":{"ty":"Wall","tc":87.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_WALL-G42-2":{"ty":"Wall","tc":93.0,"mc":39.77,"kg":23.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK200_WALL-G42-2R":{"ty":"Wall","tc":93.0,"mc":39.77,"kg":23.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK200_WALL-G42-3":{"ty":"Wall","tc":123.0,"mc":57.84,"kg":29.0,"sh":1.6,"mft":0.8,"pc":32.0},"SKYLARK200_WALL-G42-3R2":{"ty":"Wall","tc":135.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WALL-G42-4R":{"ty":"Wall","tc":148.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_WALL-G42-5":{"ty":"Wall","tc":135.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WALL-G42-5R2":{"ty":"Wall","tc":135.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WALL-G42-6":{"ty":"Wall","tc":87.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_WALL-G42-6R":{"ty":"Wall","tc":93.0,"mc":39.77,"kg":23.0,"sh":1.1,"mft":0.6,"pc":22.0},"SKYLARK200_WALL-G42-7":{"ty":"Wall","tc":87.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_WALL-S":{"ty":"Wall","tc":118.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_CORNER-S":{"ty":"Wall","tc":100.0,"mc":36.15,"kg":21.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_CORNER-M":{"ty":"Wall","tc":85.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_WALL-M":{"ty":"Wall","tc":133.0,"mc":63.26,"kg":41.0,"sh":1.8,"mft":0.9,"pc":35.0},"SKYLARK200_WALL-L":{"ty":"Wall","tc":149.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_CORNER-L":{"ty":"Wall","tc":104.0,"mc":47.0,"kg":27.0,"sh":1.3,"mft":0.7,"pc":26.0},"SKYLARK200_CORNER-XL":{"ty":"Wall","tc":130.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_WALL-XL":{"ty":"Wall","tc":177.0,"mc":79.53,"kg":46.0,"sh":2.2,"mft":1.1,"pc":44.0},"SKYLARK200_WINDOW-S1":{"ty":"Windows and doorways","tc":127.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_DOOR-S1":{"ty":"Windows and doorways","tc":128.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_WINDOW-S2":{"ty":"Windows and doorways","tc":163.0,"mc":75.92,"kg":38.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_WINDOW-S3":{"ty":"Windows and doorways","tc":116.0,"mc":47.0,"kg":27.0,"sh":1.3,"mft":0.7,"pc":26.0},"SKYLARK200_WINDOW-S4":{"ty":"Windows and doorways","tc":152.0,"mc":68.68,"kg":44.0,"sh":1.9,"mft":1.0,"pc":38.0},"SKYLARK200_DOOR-S2":{"ty":"Windows and doorways","tc":127.0,"mc":75.92,"kg":44.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_WINDOW-M1":{"ty":"Windows and doorways","tc":139.0,"mc":61.46,"kg":35.0,"sh":1.7,"mft":0.9,"pc":34.0},"SKYLARK200_DOOR-M1":{"ty":"Windows and doorways","tc":140.0,"mc":61.46,"kg":40.0,"sh":1.7,"mft":0.9,"pc":34.0},"SKYLARK200_WINDOW-M2":{"ty":"Windows and doorways","tc":193.0,"mc":93.99,"kg":54.0,"sh":2.6,"mft":1.3,"pc":52.0},"SKYLARK200_WINDOW-M3":{"ty":"Windows and doorways","tc":122.0,"mc":50.61,"kg":33.0,"sh":1.4,"mft":0.7,"pc":28.0},"SKYLARK200_WINDOW-M4":{"ty":"Windows and doorways","tc":158.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_DOOR-M2":{"ty":"Windows and doorways","tc":127.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_DOOR-L1":{"ty":"Windows and doorways","tc":146.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WINDOW-L1":{"ty":"Windows and doorways","tc":145.0,"mc":65.07,"kg":33.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WINDOW-L2":{"ty":"Windows and doorways","tc":204.0,"mc":101.22,"kg":51.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK200_WINDOW-L3":{"ty":"Windows and doorways","tc":127.0,"mc":54.22,"kg":31.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_WINDOW-L4":{"ty":"Windows and doorways","tc":163.0,"mc":75.92,"kg":44.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_DOOR-L2":{"ty":"Windows and doorways","tc":168.0,"mc":101.22,"kg":58.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK200_WINDOW-XL2":{"ty":"Windows and doorways","tc":204.0,"mc":101.22,"kg":66.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK200_WINDOW-XL1":{"ty":"Windows and doorways","tc":151.0,"mc":68.68,"kg":44.0,"sh":1.9,"mft":1.0,"pc":38.0},"SKYLARK200_DOOR-XL1":{"ty":"Windows and doorways","tc":180.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_WINDOW-XL3":{"ty":"Windows and doorways","tc":145.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_WINDOW-XL4":{"ty":"Windows and doorways","tc":163.0,"mc":75.92,"kg":44.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_DOOR-XL2":{"ty":"Windows and doorways","tc":168.0,"mc":101.22,"kg":58.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK200_END-XXXS-0":{"ty":"Floor","tc":119.0,"mc":47.0,"kg":27.0,"sh":1.3,"mft":0.7,"pc":26.0},"SKYLARK200_FLOOR-XXXS-0":{"ty":"Floor","tc":166.0,"mc":83.15,"kg":48.0,"sh":2.3,"mft":1.2,"pc":46.0},"SKYLARK200_FLOOR-XXXS-1":{"ty":"Floor","tc":163.0,"mc":81.34,"kg":47.0,"sh":2.3,"mft":1.1,"pc":45.0},"SKYLARK200_END-XXXS-1":{"ty":"Floor","tc":119.0,"mc":47.0,"kg":27.0,"sh":1.3,"mft":0.7,"pc":26.0},"SKYLARK200_XFLOOR-XXXS-0":{"ty":"Floor","tc":305.0,"mc":173.52,"kg":87.0,"sh":4.8,"mft":2.4,"pc":96.0},"SKYLARK150_END-XXXS-0":{"ty":"Floor","tc":86.0,"mc":36.15,"kg":21.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK150_FLOOR-XXXS-0":{"ty":"Floor","tc":145.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_END-XXS-0":{"ty":"Floor","tc":116.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_FLOOR-XXS-0":{"ty":"Floor","tc":186.0,"mc":93.99,"kg":54.0,"sh":2.6,"mft":1.3,"pc":52.0},"SKYLARK200_FLOOR-XXS-1":{"ty":"Floor","tc":198.0,"mc":101.22,"kg":58.0,"sh":2.8,"mft":1.4,"pc":56.0},"SKYLARK200_END-XXS-1":{"ty":"Floor","tc":116.0,"mc":54.22,"kg":31.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_XFLOOR-XXS-0":{"ty":"Floor","tc":256.0,"mc":137.37,"kg":69.0,"sh":3.8,"mft":1.9,"pc":76.0},"SKYLARK200_FLOOR-XS-0":{"ty":"Floor","tc":211.0,"mc":108.45,"kg":70.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK200_END-XS-0":{"ty":"Floor","tc":134.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_FLOOR-XS-1":{"ty":"Floor","tc":226.0,"mc":117.49,"kg":68.0,"sh":3.3,"mft":1.6,"pc":65.0},"SKYLARK200_END-XS-1":{"ty":"Floor","tc":146.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_XFLOOR-XS-0":{"ty":"Floor","tc":231.0,"mc":115.68,"kg":58.0,"sh":3.2,"mft":1.6,"pc":64.0},"SKYLARK200_FLOOR-S-0":{"ty":"Floor","tc":257.0,"mc":126.53,"kg":82.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK200_END-S-0":{"ty":"Floor","tc":168.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_FLOOR-S-1":{"ty":"Floor","tc":274.0,"mc":137.37,"kg":79.0,"sh":3.8,"mft":1.9,"pc":76.0},"SKYLARK200_END-S-1":{"ty":"Floor","tc":168.0,"mc":75.92,"kg":49.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_XFLOOR-S-0":{"ty":"Floor","tc":210.0,"mc":97.61,"kg":49.0,"sh":2.7,"mft":1.4,"pc":54.0},"SKYLARK200_ROOF-XXXS":{"ty":"Roof","tc":149.0,"mc":72.3,"kg":47.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_VERGE-XXXS":{"ty":"Roof","tc":115.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_ROOF-42-XXXS":{"ty":"Roof","tc":120.0,"mc":54.22,"kg":35.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_SKYLIGHT-XXXS":{"ty":"Roof","tc":260.0,"mc":126.53,"kg":64.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK150_SKYLIGHT-XXXS":{"ty":"Roof","tc":127.0,"mc":61.46,"kg":31.0,"sh":1.7,"mft":0.9,"pc":34.0},"SKYLARK150_ROOF-XXXS":{"ty":"Roof","tc":145.0,"mc":72.3,"kg":42.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK150_VERGE-XXXS":{"ty":"Roof","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK150_VERGE+XXXS":{"ty":"Roof","tc":86.0,"mc":36.15,"kg":23.0,"sh":1.0,"mft":0.5,"pc":20.0},"SKYLARK200_VERGE+XXXS":{"ty":"Roof","tc":115.0,"mc":54.22,"kg":27.0,"sh":1.5,"mft":0.8,"pc":30.0},"SKYLARK200_VERGE-XXS":{"ty":"Roof","tc":122.0,"mc":57.84,"kg":29.0,"sh":1.6,"mft":0.8,"pc":32.0},"SKYLARK200_ROOF-XXS":{"ty":"Roof","tc":180.0,"mc":90.38,"kg":52.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK200_ROOF-42-XXS":{"ty":"Roof","tc":139.0,"mc":65.07,"kg":37.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_SKYLIGHT-XXS":{"ty":"Roof","tc":242.0,"mc":108.45,"kg":70.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK200_VERGE+XXS":{"ty":"Roof","tc":122.0,"mc":57.84,"kg":29.0,"sh":1.6,"mft":0.8,"pc":32.0},"SKYLARK200_VERGE-XS":{"ty":"Roof","tc":134.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_ROOF-XS":{"ty":"Roof","tc":211.0,"mc":108.45,"kg":62.0,"sh":3.0,"mft":1.5,"pc":60.0},"SKYLARK200_ROOF-42-XS":{"ty":"Roof","tc":153.0,"mc":72.3,"kg":36.0,"sh":2.0,"mft":1.0,"pc":40.0},"SKYLARK200_SKYLIGHT-XS":{"ty":"Roof","tc":311.0,"mc":144.6,"kg":83.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK200_VERGE+XS":{"ty":"Roof","tc":134.0,"mc":65.07,"kg":42.0,"sh":1.8,"mft":0.9,"pc":36.0},"SKYLARK200_VERGE-S":{"ty":"Roof","tc":168.0,"mc":75.92,"kg":38.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_ROOF-S":{"ty":"Roof","tc":257.0,"mc":126.53,"kg":73.0,"sh":3.5,"mft":1.8,"pc":70.0},"SKYLARK200_ROOF-42-S":{"ty":"Roof","tc":198.0,"mc":90.38,"kg":46.0,"sh":2.5,"mft":1.3,"pc":50.0},"SKYLARK200_SKYLIGHT-S":{"ty":"Roof","tc":322.0,"mc":144.6,"kg":94.0,"sh":4.0,"mft":2.0,"pc":80.0},"SKYLARK200_VERGE+S":{"ty":"Roof","tc":168.0,"mc":75.92,"kg":38.0,"sh":2.1,"mft":1.1,"pc":42.0},"SKYLARK200_TIES":{"ty":"Other","tc":1.0,"mc":0.24,"kg":0.0,"sh":0.0,"mft":0.0,"pc":0.13}}
;

// GLB-Dateiname → CSV-Schlüssel
// Regel: SKYLARK250_WALL_G42_1.glb → SKYLARK250_WALL-G42-1
//        SKYLARK250_WALL_S10_1-.glb → SKYLARK250_WALL-S10-1  (trailing - entfernt)
function SHO_glbToKey(name){
    var n=(name||'').replace(/\.glb$/i,'').replace(/-$/,'').trim();
    var idx=n.indexOf('_');
    if(idx<0)return n;
    return n.substring(0,idx)+'_'+n.substring(idx+1).replace(/_/g,'-');
}

// Entity-Name / _shkName → Block-Schlüssel
// Strategie: Vollname ZUERST testen (G42_1, FLOOR_XXS_0 etc. sind echte Suffix),
// dann PlayCanvas-Duplikat-Suffix entfernen (" 1", "_1" am Ende)
function SHO_entToKey(entName){
    var n=(entName||'').replace(/\.glb$/i,'');
    // PlayCanvas fügt #1, #2 etc. an doppelte Entity-Namen — immer zuerst entfernen
    n = n.replace(/#\d+/g,'');
    // Versuch 1: vollständiger Name (z.B. SKYLARK250_FLOOR_XXS_0 → FLOOR-XXS-0)
    var k0=SHO_glbToKey(n);
    if(SHO_BLOCKS[k0])return k0;
    // Versuch 2: PlayCanvas Leerzeichen-Suffix entfernen ("WALL_XL 1" → "WALL_XL")
    var n2=n.replace(/ \d+$/,'');
    if(n2!==n){var k2=SHO_glbToKey(n2);if(SHO_BLOCKS[k2])return k2;}
    // Versuch 3: letzten Unterstrich+Ziffer entfernen (für Entity-Namen ohne _shkName)
    var n3=n.replace(/_\d+$/,'');
    if(n3!==n){var k3=SHO_glbToKey(n3);if(SHO_BLOCKS[k3])return k3;}
    // Versuch 4: nochmal stripping (für tief verschachtelte Namen)
    var n4=n3.replace(/_\d+$/,'');
    if(n4!==n3){var k4=SHO_glbToKey(n4);if(SHO_BLOCKS[k4])return k4;}
    return k0;
}

// Liest Kostenwert aus Block — unterstützt altes Format (tc/mc/ty/pc/mft) UND neues (tot/cn/t/pl/min)
function SHO_bval(b,oldKey,newKey,fallback){
    if(!b)return fallback||0;
    var v=b[oldKey];
    if(v==null)v=b[newKey];
    return (v==null)?(fallback||0):v;
}

function SHO_buildStuecklisteHTML(){
    var k=SHO.konf;
    var entities=k&&k._entities?k._entities:[];

    // ── Alle relevanten Entities sammeln (inkl. Kinder von RoofGroup) ──────────
    // Dachziegeln (eL/eR) sind Kinder von RoofGroupL/R — nicht direkt in _entities!
    var SKIP_PREFIX=['Outline','RoofGroup','SHO3_','SHP_','Camera','Light','Sun','pc.Entity'];
    var allCandidates=[];
    function _addEntity(e){
        if(!e)return;
        // _shkName zuerst (zuverlässig), dann e.name aus PlayCanvas-Root
        var rawName=e._shkName||e.name||'';
        allCandidates.push({rawName:rawName,e:e});
        // Kinder durchsuchen (für RoofGroup-Kinder)
        if(e.children&&e.children.length){
            for(var ci=0;ci<e.children.length;ci++){
                var child=e.children[ci];
                if(child){
                    var cn=child._shkName||child.name||'';
                    allCandidates.push({rawName:cn,e:child});
                }
            }
        }
    }
    entities.forEach(function(e){ _addEntity(e); });

    console.log('[SHO Stückliste] _entities='+entities.length+' | Kandidaten='+allCandidates.length);

    // Bauelemente zählen — nur echte SKYLARK-Blöcke
    var counts={};
    var skipped=0;
    allCandidates.forEach(function(cand){
        var rawName=cand.rawName;
        if(!rawName)return;
        // Bekannte Nicht-Block Präfixe überspringen
        for(var si=0;si<SKIP_PREFIX.length;si++){
            if(rawName.indexOf(SKIP_PREFIX[si])===0){skipped++;return;}
        }
        if(rawName.indexOf('SKYLARK')!==0){skipped++;return;}
        var key=SHO_entToKey(rawName);
        if(!key||key.indexOf('SKYLARK')!==0)return;
        counts[key]=(counts[key]||0)+1;
    });

    // ── Öffnungen (Fenster/Türen/Dachfenster) aus SHO3 hinzufügen ────────────
    // und die ersetzten Wand-Blocks abziehen (1 Öffnungs-Slot = 1 Wandblock weniger)
    var openings = (window.SHO3 && SHO3.state && SHO3.state.openings) ? SHO3.state.openings : [];
    openings.forEach(function(op) {
        if (!op || !op.glbName) return;
        // GLB-Name → Block-Schlüssel (z.B. SKYLARK250_WINDOW_M1.glb → SKYLARK250_WINDOW-M1)
        var opKey = SHO_glbToKey(op.glbName);
        if (!opKey || opKey.indexOf('SKYLARK') !== 0) return;
        counts[opKey] = (counts[opKey] || 0) + 1;
        // Ersetzte Wandblöcke abziehen (slots × 1 Wand-Block pro Slot)
        var sys = (window.SHK && window.SHK._sys) ? String(window.SHK._sys) : '250';
        var wallH = (window.SHO3 && SHO3.core && SHO3.core.getWallHeightKey)
            ? SHO3.core.getWallHeightKey(op.floor || 0, op.face || 'south')
            : (window.SHK ? (window.SHK._wallH || 'XL') : 'XL');
        var wallKey = 'SKYLARK' + sys + '_WALL-' + wallH;
        var slotsToRemove = op.slots || 1;
        if (counts[wallKey]) {
            counts[wallKey] = Math.max(0, counts[wallKey] - slotsToRemove);
            if (counts[wallKey] === 0) delete counts[wallKey];
        }
    });
    console.log('[SHO Stückliste] '+Object.keys(counts).length+' Typen, '+openings.length+' Öffnungen, '+skipped+' übersprungen');

    // Kostensummen — unterstützt altes Format (tc/mc/ty/pc/mft) UND neues (tot/cn/t/pl/min)
    var totalCost=0,totalMachining=0,totalPlywood=0,totalMass=0,totalSheets=0,totalMfgTime=0;
    var rows=[];
    var notFound=[];

    Object.keys(counts).sort().forEach(function(key){
        var qty=counts[key];
        var b=SHO_BLOCKS[key];
        if(!b){notFound.push(key+'×'+qty);return;}
        var tc=(b.tc!=null?b.tc:b.tot||0)*qty;
        var mc=(b.mc!=null?b.mc:b.cn||0)*qty;
        var pc=(b.pc!=null?b.pc:b.pl||0)*qty;
        var kg=(b.kg||0)*qty;
        var sh=(b.sh||0)*qty;
        var hrs=(b.mft!=null?b.mft*qty:(b.min!=null?b.min/60*qty:0));
        var ty=b.ty||b.t||'Other';
        totalCost+=tc; totalMachining+=mc; totalPlywood+=pc;
        totalMass+=kg; totalSheets+=sh; totalMfgTime+=hrs;
        rows.push({key:key,qty:qty,type:ty,tc:tc,mc:mc,kg:kg,sh:sh});
    });
    console.log('[SHO Stückliste] '+rows.length+' Typen erkannt, '+notFound.length+' unbekannt');
    if(notFound.length>0) console.log('[SHO] Unbekannt:', notFound.slice(0,10).join(' | '));

    // ── Preis-Cache setzen + Topbar-Chip sofort aktualisieren ────────────────
    // totalCost ist in GBP (WikiHouse-DB). SHO_updatePriceChip() liest diesen Cache.
    window._SHO_CACHED_TOTAL_GBP = totalCost;
    var _pReset=document.getElementById('sho-price');
    if(_pReset) _pReset.dataset.last='';  // Cache-Key invalidieren → Chip wird neu gerendert
    SHO_updatePriceChip();

    // Nach Typ gruppieren
    var typeOrder=['Wall','Roof','Floor','Windows and doorways','Stair','Other'];
    var grouped={};
    rows.forEach(function(r){
        var t=r.type||'Other';
        if(!grouped[t])grouped[t]=[];
        grouped[t].push(r);
    });

    // Währungsumrechnung: Alle DB-Preise sind in £ (GBP) → in Landeswährung umrechnen
    // Rate: 1 £ ≈ 1.16 € (ungefähr) — grobe Näherung für Richtpreise
    var _c = window.SHO_CURR || { sym:'€', rate:1.0 };
    var _gbpToLocal = _c.rate / 0.86; // GBP→EUR≈1/0.86, dann EUR→Local
    function fmt(n,sym){
        if(!n)return '—';
        var localSym = sym || _c.sym;
        var localVal = Math.round(n * _gbpToLocal);
        return localSym + localVal.toLocaleString('de-DE');
    }
    function fmtN(n,dec){
        if(!n)return '0';
        return n.toFixed(dec||1).replace('.',',');
    }

    var typeLabel={'Wall':t('bom.wall'),'Roof':t('bom.roof'),'Floor':t('bom.floor'),
        'Windows and doorways':t('bom.windows'),'Stair':t('bom.stair'),'Other':t('bom.other')};

    // Mengen global merken für den Kalkulations-Button
    var currentQtyMap = {};
    rows.forEach(function(r){ if(r.qty>0) currentQtyMap[r.key]=r.qty; });
    window._SHO_LAST_QTY = currentQtyMap;

    var html='<div class="sho-pt">'+t('panel.bom')+'</div>'+
        '<div class="sho-ps">'+t('panel.bom_sub')+'</div>'+
        '<div style="margin:0 0 12px;padding:0 0 10px;border-bottom:1px solid #E5E5EA;">'+
            '<button id="sho-kalk-open-btn" style="width:100%;padding:10px 14px;'+
            'background:linear-gradient(135deg,#2C5F2E,#1D3B1E);color:#fff;border:none;'+
            'border-radius:10px;font-size:0.78rem;font-weight:700;cursor:pointer;'+
            'display:flex;align-items:center;justify-content:center;gap:7px;'+
            'box-shadow:0 3px 12px rgba(44,95,46,0.28);transition:0.15s;">'+
            t('bom.open_calc')+'</button>'+
            '<div style="font-size:0.62rem;color:#8E8E93;text-align:center;margin-top:5px;">'+
            t('bom.open_calc_sub')+'</div>'+
        '</div>';

    // Kostenübersicht
    html+='<div class="sho-grp">'+
        '<div class="sho-gtit">'+t('bom.cost_summary')+'</div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">'+
        '<div style="background:#F5F5F7;border-radius:9px;padding:10px;text-align:center;">'+
            '<div style="font-size:0.62rem;color:#6E6E73;margin-bottom:3px;">'+t('bom.mat_wood')+'</div>'+
            '<div style="font-size:1.1rem;font-weight:700;color:#1D1D1F;">'+fmt(totalPlywood)+'</div></div>'+
        '<div style="background:#F5F5F7;border-radius:9px;padding:10px;text-align:center;">'+
            '<div style="font-size:0.62rem;color:#6E6E73;margin-bottom:3px;">'+t('bom.cnc')+'</div>'+
            '<div style="font-size:1.1rem;font-weight:700;color:#1D1D1F;">'+fmt(totalMachining,'€')+'</div></div>'+
        '<div style="background:#2C5F2E;border-radius:9px;padding:10px;text-align:center;grid-column:span 2;">'+
            '<div style="font-size:0.62rem;color:rgba(255,255,255,0.75);margin-bottom:3px;">'+t('bom.total')+'</div>'+
            '<div style="font-size:1.3rem;font-weight:700;color:#fff;">'+fmt(totalCost)+'</div></div>'+
        '</div>'+
        '<div style="display:flex;gap:8px;margin-top:8px;font-size:0.66rem;color:#6E6E73;">'+
            '<span>📦 '+t('bom.blocks')+': <strong style="color:#1D1D1F;">'+(rows.length)+'</strong></span>'+
            '<span>⚖️ '+fmtN(totalMass,0)+' kg</span>'+
            '<span>🪵 '+fmtN(totalSheets,1)+' Platten</span>'+
            '<span>⏱ '+fmtN(totalMfgTime,1)+' Std</span>'+
        '</div>'+
    '</div>';

    // Tabelle nach Typ
    typeOrder.forEach(function(type){
        var grp=grouped[type];
        if(!grp||!grp.length)return;
        html+='<div class="sho-grp">'+
            '<div class="sho-gtit">'+(typeLabel[type]||type)+' <span style="font-size:0.65rem;font-weight:400;color:#6E6E73;">'+grp.length+' '+t('bom.types')+'</span></div>'+
            '<table style="width:100%;border-collapse:collapse;font-size:0.66rem;margin-top:6px;">'+
            '<thead><tr style="color:#6E6E73;border-bottom:1px solid rgba(0,0,0,0.08);">'+
            '<th style="text-align:left;padding:3px 0;font-weight:600;">'+t('bom.col_block')+'</th>'+
            '<th style="text-align:right;padding:3px 4px;font-weight:600;">'+t('bom.col_qty')+'</th>'+
            '<th style="text-align:right;padding:3px 0;font-weight:600;">Gewicht</th>'+
            '</tr></thead><tbody>';
        grp.forEach(function(r){
            var shortKey=r.key.replace(/^SKYLARK\d+_/,'');
            html+='<tr style="border-bottom:1px solid rgba(0,0,0,0.04);">'+
                '<td style="padding:3px 0;color:#1D1D1F;">'+shortKey+'</td>'+
                '<td style="text-align:right;padding:3px 4px;color:#6E6E73;">'+r.qty+'×</td>'+
                '<td style="text-align:right;padding:3px 0;font-weight:600;">'+fmtN(r.kg,1)+' kg</td>'+
                '</tr>';
        });
        html+='</tbody></table></div>';
    });

    // Nicht gefundene Blöcke
    if(notFound.length){
        html+='<div class="sho-grp" style="border:1px solid rgba(200,57,43,0.2);border-radius:9px;padding:8px;">'+
            '<div style="font-size:0.66rem;color:#C0392B;font-weight:600;margin-bottom:4px;">'+t('bom.unknown_db')+' ('+notFound.length+')</div>'+
            '<div style="font-size:0.62rem;color:#6E6E73;">'+notFound.slice(0,8).join(', ')+(notFound.length>8?' …':'')+
            '</div></div>';
    }

    if(!rows.length){
        html+='<div style="text-align:center;padding:24px;color:#6E6E73;font-size:0.75rem;">'+
            t('bom.no_house')+'</div>';
    }

    html+='<div style="font-size:0.6rem;color:#A0A0A5;text-align:center;padding:8px 0;">'+
        t('bom.disclaimer')+'</div>';

    return html;
}
// ── Scene Root Hierarchy ──────────────────────────────────────────────────────
function SHO_ensureSceneRoots(app) {
    if (!app) return;
    var r = SHO.roots;
    // scene: top-level container (stays = app.root for compat)
    if (!r.scene) r.scene = app.root;
    // meadow: all ground/flower entities
    if (!r.meadow || !r.meadow.getParent()) {
        var mR = new pc.Entity('sho-root-meadow');
        app.root.addChild(mR);
        r.meadow = mR;
    }
    // satellite: satellite image overlay
    if (!r.satellite || !r.satellite.getParent()) {
        var sR = new pc.Entity('sho-root-satellite');
        app.root.addChild(sR);
        r.satellite = sR;
    }
    // uiHelpers: 2D/3D UI helpers
    if (!r.uiHelpers || !r.uiHelpers.getParent()) {
        var uR = new pc.Entity('sho-root-uiHelpers');
        app.root.addChild(uR);
        r.uiHelpers = uR;
    }
}
window.SHO_ensureSceneRoots = SHO_ensureSceneRoots;

function SHO_createHouseRoots(app) {
    if (!app) return;
    // destroy old house root if present
    var r = SHO.roots;
    if (r.house) { try { r.house.destroy(); } catch(e) {} }
    r.house = null; r.structure = null; r.openings = null;
    r.preview = null; r.helpers = null;
    // create fresh hierarchy
    var hR = new pc.Entity('sho-root-house');
    app.root.addChild(hR);
    r.house = hR;
    var stR = new pc.Entity('sho-root-structure');
    hR.addChild(stR); r.structure = stR;
    var opR = new pc.Entity('sho-root-openings');
    hR.addChild(opR); r.openings = opR;
    var pvR = new pc.Entity('sho-root-preview');
    hR.addChild(pvR); r.preview = pvR;
    var hlR = new pc.Entity('sho-root-helpers');
    hR.addChild(hlR); r.helpers = hlR;
}
window.SHO_createHouseRoots = SHO_createHouseRoots;

function SHO_clearHouse() {
    var r = SHO.roots;
    // destroy house sub-roots
    if (r.house) { try { r.house.destroy(); } catch(e) {} }
    r.house = null; r.structure = null; r.openings = null;
    r.preview = null; r.helpers = null;
    // clear registries
    SHO.wallReg = [];
    SHO.openMap = {};
    if (SHO.hovered) { try { SHO_restoreMat(SHO.hovered); } catch(e) {} SHO.hovered = null; }
    if (SHO.selected) { try { SHO_restoreMat(SHO.selected); } catch(e) {} SHO.selected = null; }
    // clear openings module state
    if (window.SHO3) {
        if (SHO3.state && SHO3.state.openings) SHO3.state.openings = [];
        try { if (SHO3.core && SHO3.core.clearAll) SHO3.core.clearAll(); } catch(e) {}
        try { if (SHO3.apply && SHO3.apply.restoreAll) SHO3.apply.restoreAll(); } catch(e) {}
    }
}
window.SHO_clearHouse = SHO_clearHouse;

// ── Reset + Start-Hint ────────────────────────────────────────────────────────
function SHO_resetToStartState(self) {
    // 1. Panel schließen
    SHO_closePanel();

    // 2. Öffnungen löschen
    if (window.SHO3 && SHO3.apply && SHO3.core) {
        try { SHO3.apply.restoreAll(); } catch(e) {}
        try { SHO3.core.clearAll(); } catch(e) {}
    }
    try { SHO_clearAll(self || SHO._self); } catch(e) {}

    // 3. Haus-Entities deaktivieren (SKYLARK* + konf._entities)
    try {
        var _app = self ? self.app : (SHO._self ? SHO._self.app : null);
        if (_app) {
            var _ents = _app.root.find(function(n){
                return !!(n.name && n.name.indexOf('SKYLARK')===0);
            });
            var _arr = Array.isArray(_ents)?_ents:(_ents?[_ents]:[]);
            _arr.forEach(function(e){if(e)e.enabled=false;});
        }
        if (SHO.konf && SHO.konf._entities) {
            SHO.konf._entities.forEach(function(e){if(e)e.enabled=false;});
        }
    } catch(e) {}

    // 4. Preis-Cache zurücksetzen
    window._SHO_CACHED_TOTAL_GBP = 0;
    var _pEl = document.getElementById('sho-price');
    if (_pEl) {
        _pEl.dataset.last = '';
        _pEl.innerHTML = '— <span style="font-size:0.7em;opacity:0.6;">'+t('price.label')+'</span>';
    }

    // 5. UI-State zurücksetzen
    if (window.SHO3 && SHO3.uiState) {
        SHO3.uiState.stampCat = null;
        SHO3.uiState.lastFace = null;
    }
    if (window.SHO3 && SHO3.ui && SHO3.ui.setStamp) {
        try { SHO3.ui.setStamp(null); } catch(e) {}
    }

    // 6. Start-Hinweis anzeigen
    SHO_showStartHint();
}
window.SHO_resetToStartState = SHO_resetToStartState;

function SHO_showStartHint() {
    // Start-/Welcome-Overlay wurde entfernt (nicht mehr benötigt).
    // Kompatibilitäts-Stub: eventuell vorhandene Alt-Instanz nur noch entfernen.
    var _old = document.getElementById('sho-start-hint');
    if (_old && _old.parentNode) _old.parentNode.removeChild(_old);
    return;
}
window.SHO_showStartHint = SHO_showStartHint;

// In-place Sprachaktualisierung der Welcome-Übersicht (kein Rebuild nötig)
function SHO_refreshStartHint() {
    var ov = document.getElementById('sho-start-hint');
    if (!ov) return;
    ov.querySelectorAll('[data-i18n]').forEach(function(el) {
        var v = t(el.getAttribute('data-i18n'));
        if (v) el.textContent = v;
    });
}
window.SHO_refreshStartHint = SHO_refreshStartHint;

function SHO_hideStartHint() {
    var h = document.getElementById('sho-start-hint');
    if (!h) return;
    h.style.transition = 'opacity 0.2s,transform 0.2s';
    h.style.opacity = '0';
    h.style.transform = 'translateY(-8px) scale(0.95)';
    setTimeout(function(){if(h.parentNode)h.parentNode.removeChild(h);}, 230);
}
window.SHO_hideStartHint = SHO_hideStartHint;

// ── V0-Module gezielt nachladen (Guide/Assistent + Windrose) ─────────────────
var _shoExternalScriptCache = {};
var _shoExternalScriptWaiters = {};
function SHO_loadScriptOnce(src, onDone) {
    if (!src) { if (onDone) onDone(false); return; }
    if (_shoExternalScriptCache[src] === 'loaded') { if (onDone) onDone(true); return; }
    if (_shoExternalScriptCache[src] === 'loading') {
        if (onDone) {
            _shoExternalScriptWaiters[src] = _shoExternalScriptWaiters[src] || [];
            _shoExternalScriptWaiters[src].push(onDone);
        }
        return;
    }
    _shoExternalScriptCache[src] = 'loading';
    _shoExternalScriptWaiters[src] = _shoExternalScriptWaiters[src] || [];
    if (onDone) _shoExternalScriptWaiters[src].push(onDone);
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = function() {
        _shoExternalScriptCache[src] = 'loaded';
        var q = _shoExternalScriptWaiters[src] || [];
        _shoExternalScriptWaiters[src] = [];
        q.forEach(function(cb){ try{ cb(true); }catch(e){} });
    };
    s.onerror = function() {
        _shoExternalScriptCache[src] = 'error';
        console.warn('[SHO] Externes Script nicht ladbar:', src);
        var q = _shoExternalScriptWaiters[src] || [];
        _shoExternalScriptWaiters[src] = [];
        q.forEach(function(cb){ try{ cb(false); }catch(e){} });
    };
    document.head.appendChild(s);
}
function SHO_loadCssOnce(href) {
    if (!href || document.querySelector('link[href="'+href+'"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
}
function SHO_cleanupLegacyUi() {
    ['shg-compass','shg-compass-tip'].forEach(function(id){
        var el = document.getElementById(id);
        if (el && el.parentNode) el.parentNode.removeChild(el);
    });
}
function SHO_spawnRuntimeScript(scriptName, markerName) {
    if (!scriptName) return false;
    var app = null;
    try {
        app = (window.pc && pc.Application && pc.Application.getApplication) ? pc.Application.getApplication() : null;
    } catch(e) {}
    if (!app || !app.root) return false;
    markerName = markerName || ('SH_runtime_' + scriptName);
    if (app.root.findByName(markerName)) return true;
    try {
        var ent = new pc.Entity(markerName);
        ent.addComponent('script');
        app.root.addChild(ent);
        ent.script.create(scriptName);
        return true;
    } catch(ex) {
        console.warn('[SHO] Runtime-Script konnte nicht gestartet werden:', scriptName, ex);
        return false;
    }
}
function SHO_ensureV0AssistantModules(onDone) {
    // Nicht mehr verwendet — SH_showAide() aus snaphouse_lehrfilm.js direkt nutzen
    console.log('[SHO] SHO_ensureV0AssistantModules: deprecated, nutze SH_showAide()');
    if (typeof onDone === 'function') onDone(false);
}
function SHO_ensureV0ViewControl() {
    window.SH_DISABLE_OPENINGS_COMPASS = true;
    SHO_cleanupLegacyUi();
    if (document.getElementById('shvc') || SHO_spawnRuntimeScript('snaphouse_viewcontrol', 'SH_runtime_viewcontrol')) return;
    // Primär: lokale integrierte Datei, fallback: V0-Datei.
    SHO_loadScriptOnce('./snaphouse_viewcontrol.js', function(ok){
        if (ok) {
            SHO_spawnRuntimeScript('snaphouse_viewcontrol', 'SH_runtime_viewcontrol');
            return;
        }
        SHO_loadScriptOnce('../alt V0/snaphouse_viewcontrol.js', function(ok2){
            if (ok2) SHO_spawnRuntimeScript('snaphouse_viewcontrol', 'SH_runtime_viewcontrol');
        });
    });
}
window.SHO_ensureV0AssistantModules = SHO_ensureV0AssistantModules;

// ── Initialize ────────────────────────────────────────────────────────────────
SHOpenings.prototype.initialize=function(){
    console.log('[SHO v3.0] init');var self=this;SHO._self=self;
    SHO_bootSet(2, 'UI wird initialisiert...');
    document.addEventListener('sho-lang-changed',function(){
        if(SHO._self)SHO_refreshUI(SHO._self);
        try{ SHO_syncHelpGuideLang(); }catch(eLG){}
        try{ SHO_postGrundrissPlannerLang(); }catch(eGr){}
    });
    try{SHO_CSS();}catch(e){console.error('[SHO] CSS Fehler:',e);}
    try{SHO_UI(self);}catch(e){console.error('[SHO] UI Fehler:',e);}
    // Prüfen ob Topbar wirklich da ist
    setTimeout(function(){
        if(!document.getElementById('sho-topbar')){
            console.error('[SHO] Topbar fehlt! Versuche nochmal...');
            try{SHO_UI(SHO._self);}catch(e2){console.error('[SHO] UI retry:',e2);}
        }
    },500);
    var att=0;
    function trySetup(){att++;
        if(att>60){
            SHO_bootSet(95, 'Start dauert laenger...');
            return;
        }
        SHO_bootSet(Math.min(85, 6 + Math.round((att / 60) * 79)), 'Module werden vorbereitet...');
        if(!SHO.cam){try{var tg=self.app.root.findByTag('camera');if(tg&&tg.length)SHO.cam=tg[0];}catch(e){}
            if(!SHO.cam){try{var f=self.app.root.find(function(n){return!!n.camera;});if(f)SHO.cam=Array.isArray(f)?f[0]:f;}catch(e){}}}
        if(!SHO.konf){
            if(window.SHK){SHO.konf=window.SHK;if(window.SHM)window.SHM.konf=SHO.konf;}
            else try{self.app.root.find(function(n){var sc=n.script;if(sc&&!SHO.konf){var k=sc.snapHouseKonfigurator||sc.followCamera;if(k){SHO.konf=k;if(window.SHM)window.SHM.konf=k;}}return false;});}catch(e){}
        }
        if(SHO.cam&&SHO.konf){
            console.log('[SHO] Bereit');
            SHO_bootDone();
            // ── HIMMEL: gewünschte Cubemap aktivieren (Retry bis Asset da ist, kein früher Lock) ─
            try { SHO_applyPreferredSkybox(self.app); } catch(e) {}
            try {
                if (!self.app.__shSkyboxRetryHooked) {
                    self.app.__shSkyboxRetryHooked = true;
                    self.app.on('update', function _shSkyRetry() {
                        if (self.app.__shSkyboxActive) {
                            self.app.off('update', _shSkyRetry);
                            return;
                        }
                        if (self.app.__shSkyboxApplyDone && !self.app.__shSkyboxActive) {
                            self.app.off('update', _shSkyRetry);
                            return;
                        }
                        try { SHO_applyPreferredSkybox(self.app); } catch (e) {}
                    });
                }
            } catch (eSkyHook) {}
            try{SHO_initInter(self);}catch(e){}
            try{SHO_ensureV0AssistantModules();}catch(e){}
            try{SHO_ensureV0ViewControl();}catch(e){}
            setTimeout(function(){makeDraggable(document.getElementById('sho-ctx'));},800);
            // SHO_buildHouse global registrieren (für welcome.js / Preset-Auswahl)
            window.SHO_buildHouse = SHO_buildHouse;
            // Kein automatischer Hausbau, wenn welcome.js aktiv ist.
            // Wir warten bis welcome.js definitiv NICHT läuft (Flag bleibt nach
            // 200ms ungesetzt → welcome.js wurde nicht geladen → Fallback bauen).
            // Wenn welcome.js geladen ist, setzt es die Flag sofort beim Parsen
            // (Top-Level-Code), also bevor irgendetwas hier läuft.
            // Szene-Wurzeln + Wiese; dann entweder Welcome (leer) oder Auto-Build wie repariertes alt V0
            setTimeout(function(){
                try { SHO_ensureSceneRoots(self.app); } catch(e) {}
                try { SHO_buildMeadow(self.app); } catch(e) {}
                // Startverhalten: immer leer starten, kein automatischer Hausbau.
                // Haus entsteht erst durch bewusstes "Haus bauen" des Nutzers.
                try { SHO_resetToStartState(self); } catch(e) {}
                if (window._SH_WELCOME_LOADED) {
                    console.log('[SHO] Welcome aktiv — Start-Hinweis / leere Szene');
                    setTimeout(function () {
                        try {
                            if (SHO.konf && typeof SHO.konf._startShowcaseCamera === 'function') {
                                SHO.konf._startShowcaseCamera();
                            }
                        } catch (eCam) {}
                        try {
                            if (typeof window.SH_syncWelcomeCardLayout === 'function') {
                                window.SH_syncWelcomeCardLayout();
                            }
                        } catch (eLay) {}
                    }, 120);
                } else {
                    console.log('[SHO] Leerstart aktiv — kein Auto-Build');
                }
                setTimeout(function(){
                    try {
                        if(window.HerLegal && typeof HerLegal.init === 'function') {
                            HerLegal.init();
                            console.log('[SHO] HerLegal gestartet ✓');
                        }
                    } catch(e) { console.warn('[SHO] HerLegal Fehler:', e); }
                    try {
                        if(window.SH_ASSISTANT && typeof SH_ASSISTANT.init === 'function') {
                            SH_ASSISTANT.init();
                            console.log('[SHO] Guide-Assistent gestartet ✓');
                        }
                    } catch(e) { console.warn('[SHO] Guide-Assistent Fehler:', e); }
                }, 800);
            }, 400);
            SHO_updateInf();
        }else setTimeout(trySetup,250);
    }
    setTimeout(trySetup,250);
};

SHOpenings.prototype.update=function(){
    try{
        if(SHO.konf&&!SHO.konf._building){
            var k=SHO.konf,smm={XXXS:2400,XXS:3000,XS:3600,S:4200,M:4800,L:5400};
            // Preis-Chip: immer über zentrale Funktion (Single Source of Truth)
            SHO_updatePriceChip();
        }
        if(!SHO.konf){if(window.SHK){SHO.konf=window.SHK;if(window.SHM)window.SHM.konf=SHO.konf;}}

        // Satelliten-Terrain Lerp (sanftes Verschieben)
        var sat=window.SHO3&&SHO3._sat;
        if(sat&&sat._satEntity){
            var LT=0.12;
            var dxS=sat.terrainOffX-sat._terrLerpX, dzS=sat.terrainOffZ-sat._terrLerpZ;
            if(Math.abs(dxS)<0.0005)sat._terrLerpX=sat.terrainOffX; else sat._terrLerpX+=dxS*LT;
            if(Math.abs(dzS)<0.0005)sat._terrLerpZ=sat.terrainOffZ; else sat._terrLerpZ+=dzS*LT;
            sat._satEntity.setLocalPosition(sat._terrLerpX,0,sat._terrLerpZ);
        }
    }catch(e){}
};
// ── SHO3 Slot-Build aus echtem Modulhaus (robuste Profi-Version) ────────────
window.SHO3_buildModuleSlots = function(){
    try{
        if(!window.SHP) window.SHP = {};
        if(!window.SHO) return;
        if(!window.SHK) return;

        var k = window.SHK;
        var reg = Array.isArray(SHO.wallReg) ? SHO.wallReg.slice() : [];
        window.SHP._wallSlots = {};

        // Primärquelle: SHG.cells (kommt direkt aus dem Build/Grid-System und ist
        // nach Resize zuverlässiger als Face-Rekonstruktion aus wallReg).
        // Das behebt abgeschnittene Nord-Slots beim ersten Rebuild nach Erweiterung.
        if(window.SHG && SHG.cells){
            var cellKeys = Object.keys(SHG.cells);
            var used = 0;
            cellKeys.forEach(function(key){
                var c = SHG.cells[key];
                if(!c) return;
                if(c.face !== 'south' && c.face !== 'north' && c.face !== 'east' && c.face !== 'west') return;
                if(!c.entity) return;
                window.SHP._wallSlots[key] = {
                    wall: c.face,
                    etage: parseInt(c.floor, 10) || 0,
                    slot: parseInt(c.slot, 10) || 0,
                    px: c.px,
                    py: c.py,
                    pz: c.pz,
                    entity: c.entity,
                    occupied: false,
                    posKey: c.posKey
                };
                used++;
            });
            if(used > 0){
                var keysFromShg = Object.keys(window.SHP._wallSlots);
                var southCountShg = keysFromShg.filter(function(x){ return x.indexOf('south_') === 0; }).length;
                var northCountShg = keysFromShg.filter(function(x){ return x.indexOf('north_') === 0; }).length;
                var eastCountShg  = keysFromShg.filter(function(x){ return x.indexOf('east_')  === 0; }).length;
                var westCountShg  = keysFromShg.filter(function(x){ return x.indexOf('west_')  === 0; }).length;
                var etNow = Math.max(1, parseInt(k._etagen, 10) || 1);
                var spanSlotsNow = { XXXS:4, XXS:5, XS:6, S:7, M:8, L:9, XL:10 };
                var sideNow = spanSlotsNow[k._span] || 8;
                var lenNow = parseInt(k._nFloor, 10) || parseInt(k._nWallsX_ref, 10) || 8;
                var expectedNow = etNow * (2 * lenNow + 2 * sideNow);
                if (keysFromShg.length < expectedNow * 0.92) {
                    window.SHP._wallSlots = {};
                    console.warn('[SHO3_buildModuleSlots] SHG.cells unvollständig – Fallback auf wallReg', {
                        actual: keysFromShg.length,
                        expected: expectedNow,
                        lengthModules: lenNow,
                        span: k._span
                    });
                } else {
                console.log('[SHO3_buildModuleSlots] done (via SHG.cells)', {
                    south: southCountShg,
                    north: northCountShg,
                    east: eastCountShg,
                    west: westCountShg,
                    total: keysFromShg.length
                });
                return;
                }
            }
        }

        var wHA = {S:2.1,M:2.4,L:2.7,XL:3.0};
        var etagen = Math.max(1, parseInt(k._etagen) || 1);

        // Etagen-Bereiche bestimmen
        var floorY = (k._sys === '200') ? 0.282 : 0.380;
        var floors = [];
        var yBase = floorY;
        for(var fi=0; fi<etagen; fi++){
            var hk = (k._wallHArr && k._wallHArr[fi]) ? k._wallHArr[fi] : 'XL';
            var h  = wHA[hk] || 3.0;
            floors.push({
                etage: fi,
                y0: yBase,
                y1: yBase + h,
                h: h
            });
            yBase += h + floorY;
        }

        var xOff   = k._xOff_ref || 0;
        var totalW = k._totalW_ref || 0;
        var zFront = (typeof k._zFront_ref === 'number') ? k._zFront_ref : 0;
        var zBack  = (typeof k._zBack_ref  === 'number') ? k._zBack_ref  : 0;

        function _faceFromRy(ry){
            var r = ((parseFloat(ry) || 0) % 360 + 360) % 360;
            if (Math.abs(r - 0) < 0.1) return 'south';
            if (Math.abs(r - 180) < 0.1) return 'north';
            if (Math.abs(r - 90) < 0.1) return 'west';
            if (Math.abs(r - 270) < 0.1) return 'east';
            return null;
        }

        function detectFace(w){
            // Primär: bereits vorhandene Grid-Adresse (wenn vorhanden immer bevorzugen)
            var sg = w && w.entity && w.entity._shg;
            if (sg && (sg.face === 'south' || sg.face === 'north' || sg.face === 'east' || sg.face === 'west')) {
                return sg.face;
            }
            // Sekundär: Rotation der Wand (robust auch bei großen Häusern)
            var byRy = _faceFromRy(w && w.ry);
            if (byRy) return byRy;
            // Fallback: geometrische Nähe
            var px = (typeof w.px === 'number') ? w.px : 0;
            var pz = (typeof w.pz === 'number') ? w.pz : 0;

            var dxMin = Math.abs(px - xOff);
            var dxMax = Math.abs(px - (xOff + totalW));
            var dzMin = Math.abs(pz - zFront);
            var dzMax = Math.abs(pz - zBack);

            var min = Math.min(dxMin, dxMax, dzMin, dzMax);

            if(min === dzMin) return 'south';
            if(min === dzMax) return 'north';
            if(min === dxMin) return 'west';
            if(min === dxMax) return 'east';

            return null;
        }

        function detectEtage(w){
            var py = (typeof w.py === 'number') ? w.py : 0;
            for(var i=0;i<floors.length;i++){
                if(py >= floors[i].y0 - 0.08 && py <= floors[i].y1 + 0.08){
                    return floors[i].etage;
                }
            }
            return 0;
        }

        var groups = {
            south:{},
            north:{},
            east:{},
            west:{}
        };

        // 1) Echte Wände gruppieren (Corner auslassen)
        reg.forEach(function(w){
            if(!w || !w.entity || w.isCorner) return;

            var face = detectFace(w);
            if(!face) return;

            var et = detectEtage(w);
            if(!groups[face][et]) groups[face][et] = [];
            groups[face][et].push(w);
        });

        // 2) Pro Face/Etage sortieren und Slots aufbauen
        ['south','north','east','west'].forEach(function(face){
            Object.keys(groups[face]).forEach(function(etKey){
                var et = parseInt(etKey, 10) || 0;
                var arr = groups[face][et] || [];

                arr.sort(function(a,b){
                    if(face === 'south'){
                        return (a.px||0) - (b.px||0);
                    } else if(face === 'north'){
                        // Nord läuft gegensinnig zu Süd (siehe SHG Slot-Formel)
                        return (b.px||0) - (a.px||0);
                    } else {
                        return (a.pz||0) - (b.pz||0);
                    }
                });

                for(var i=0;i<arr.length;i++){
                    var w = arr[i];
                    var key = face + '_' + et + '_' + i;

                    window.SHP._wallSlots[key] = {
                        wall: face,
                        etage: et,
                        slot: i,
                        px: w.px,
                        py: w.py,
                        pz: w.pz,
                        entity: w.entity,
                        occupied: false,
                        posKey: w.posKey
                    };
                }
            });
        });

        // Debug-Ausgabe
        var keys = Object.keys(window.SHP._wallSlots);
        var southCount = keys.filter(function(k){ return k.indexOf('south_') === 0; }).length;
        var northCount = keys.filter(function(k){ return k.indexOf('north_') === 0; }).length;
        var eastCount  = keys.filter(function(k){ return k.indexOf('east_')  === 0; }).length;
        var westCount  = keys.filter(function(k){ return k.indexOf('west_')  === 0; }).length;

        console.log('[SHO3_buildModuleSlots] done', {
            south: southCount,
            north: northCount,
            east: eastCount,
            west: westCount,
            total: keys.length
        });

        // Overlay-/Logical-Wall-Sync wird zentral in snaphouse_grid.js gesteuert.
        // Hier nur Slot-Daten aufbauen, um Doppel-Sync und Race-Conditions zu vermeiden.

    }catch(err){
        console.warn('[SHO3_buildModuleSlots] Fehler:', err);
    }
};