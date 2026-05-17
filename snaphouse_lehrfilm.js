// SnapHouse Lehrfilm + AIDE v3 (from snaphouse_lehrfilm_v2_preview.html — do not edit by hand; re-extract if HTML changes)
// Initializes window._aideSearch, SH_showModeSelector, SH_showLehrfilm, SH_showAide, SH_initAide

(function () {
    try {
        var ok = { de: 1, en: 1, fr: 1, es: 1 };
        var st = (typeof localStorage !== 'undefined' && localStorage.getItem('sh_lang')) || '';
        if (!window.SHO_LANG) {
            window.SHO_LANG = { code: (st && ok[st] ? st : 'de') };
        } else if (st && ok[st]) {
            window.SHO_LANG.code = st;
        }
    } catch (e) {
        if (!window.SHO_LANG) window.SHO_LANG = { code: 'de' };
    }
})();

// ============================================================================
// SnapHouse — LEHRFILM + MODUSWAHL + AIDE v3
// Globale Overlay-Funktionen (kein PlayCanvas-Script)
// 4 Sprachen: de / en / fr / es  |  Navigation: Zurück · Schließen · Neustart · Keyboard
// ============================================================================

var _AIDE_KB = [
  {
    id: 'wikihouse',
    tags: ['wikihouse','was ist','erkläre','erklär','grundlage','system','open source','bauen','wie funktioniert'],
    q: 'Was ist WikiHouse?',
    a: '<strong>WikiHouse</strong> ist ein quelloffenes (Open-Source) Bausystem aus CNC-gefrästen Holzkassetten.<br><br>Die Bauteile werden wie Puzzleteile zusammengesteckt – ohne Kran, ohne Schweißen, ohne Fachbetriebe. Das <em>Skylark-System</em> ist die aktuelle Generation und für Wohn- und Gewerbebau bis 2 Etagen optimiert.<br><br>WikiHouse wird von einer globalen Community aus Architekten und Ingenieuren weiterentwickelt und ist unter Creative Commons lizenziert.'
  },
  {
    id: 'skylark',
    tags: ['skylark','200','250','unterschied','vergleich','welches system','serie','version'],
    q: 'Skylark 200 vs. 250 – was ist der Unterschied?',
    a: '<strong>Skylark 200</strong><br>• 200 mm Wandstärke<br>• Spannweiten S/M (4,2–4,8 m)<br>• Kompaktere, kleinere Gebäude<br><br><strong>Skylark 250 (Standard bei SnapHouse)</strong><br>• 250 mm Wandstärke<br>• Spannweiten bis XL (7,5 m)<br>• Bessere Dämmwerte<br>• Empfohlen für Wohnhäuser<br><br>Die Systemwahl beeinflusst Kosten, Spannweite und Energieeffizienz.'
  },
  {
    id: 'raster',
    tags: ['600','raster','grid','modul','maß','abstand','schritt','länge','breite','größe'],
    q: 'Wie funktioniert das 600-mm-Raster?',
    a: 'Alles im WikiHouse-System basiert auf einem <strong>600-mm-Grundmodul</strong>:<br><br>• <strong>Länge</strong>: wächst in 600-mm-Schritten (~0,6 m pro Modul)<br>• <strong>Höhe</strong>: in 300-mm-Schritten<br>• <strong>Spannweiten</strong>:<br>&nbsp;&nbsp;S = 4,2 m · M = 4,8 m · L = 6,0 m · XL = 7,5 m<br><br>Das Raster minimiert Materialverschnitt und macht jede Öffnung, jede Wand und jede Verbindung planbar.'
  },
  {
    id: 'statik',
    tags: ['statik','tragwerk','tragen','lasten','aussteifung','stabilität','ingenieur','strukturingenieur','wand'],
    q: 'Wie funktioniert die Statik?',
    a: '<strong>WikiHouse Grundregeln:</strong><br><br>1. <strong>Längswände tragen</strong> – die Wände parallel zur Dachfirst tragen die Lasten ab.<br>2. <strong>Aussteifung</strong> – mindestens 1,8 m geschlossene Wand pro 6 m Länge für Querstabilität (Einstöckig).<br>3. <strong>Bei 2 Etagen</strong> gelten strengere Regeln; Tragwerksplaner ist Pflicht.<br><br>⚠️ Für alle Gebäude mit Aufenthaltsräumen <strong>muss ein zugelassener Tragwerksplaner</strong> die Statik prüfen und zeichnen.'
  },
  {
    id: 'bloecke',
    tags: ['block','blocktyp','kassette','typ','wandblock','bodenblock','dachblock','bowtie','verbinder','teil'],
    q: 'Welche Blocktypen gibt es?',
    a: '<strong>WikiHouse Block-Bibliothek:</strong><br><br>• <strong>Wandblöcke</strong> – tragend und nicht-tragend<br>• <strong>Bodenblöcke</strong> – für Geschossdecken<br>• <strong>Dachblöcke</strong> – 0°, 10°, 42° (Satteldach)<br>• <strong>Öffnungsblöcke</strong> – rahmen Fenster und Türen ein<br>• <strong>Bowtie-Verbinder</strong> – stecken Kassetten zusammen, keine Schrauben nötig<br>• <strong>Treppenblöcke</strong> – für den Übergang zwischen Etagen<br><br>Alle Blöcke kommen aus dem Skylark Design Kit und werden lokal CNC-gefräst.'
  },
  {
    id: 'daemmung',
    tags: ['dämmung','dämmwert','u-wert','isolierung','wärme','kalt','warm','passivhaus','mineralwolle','insulation'],
    q: 'Wie ist die Dämmung aufgebaut?',
    a: '<strong>WikiHouse Dämmkonzept:</strong><br><br>• Dämmung ist <strong>werkseitig integriert</strong> – keine separate Montage nötig.<br>• <strong>Skylark 200</strong>: 200 mm Mineralwolle oder gleichwertig<br>• <strong>Skylark 250</strong>: 250 mm – nahe Passivhausstandard<br>• Dämmung ist <strong>nicht brennbar</strong> und feuchtigkeitsresistent<br>• Sie ist von der Tragstruktur getrennt → kein Wärmebrücken-Problem<br><br>Mit zusätzlicher Außendämmung lassen sich Passivhauswerte erreichen.'
  },
  {
    id: 'fundament',
    tags: ['fundament','schraubfundament','erdschraube','beton','boden','untergrund','gründung','bodenplatte','fundamente'],
    q: 'Welche Fundamentarten gibt es?',
    a: '<strong>Empfohlen: Schraubfundamente</strong><br>• 81 % weniger CO₂ als Beton<br>• Keine Aushebung nötig<br>• In 1–2 Tagen eingebaut<br>• Reversibel – rückbaubar!<br>• Sofort belastbar<br><br><strong>Alternative: Betonstreifen- oder Plattenfundament</strong><br>• Für schwierige Böden oder Hanglage<br>• Klassisch, gut dokumentiert<br><br>⚠️ Immer <strong>min. 150 mm Abstand</strong> zwischen Sohlschwelle und Erdreich (Feuchtigkeitsschutz).'
  },
  {
    id: 'luftdicht',
    tags: ['luftdicht','vcl','membran','airtight','luftdichtigkeit','ach','blower door','lüftung','mvhr','membrane'],
    q: 'Wie wird das Haus luftdicht gebaut?',
    a: '<strong>Luftdichtigkeit bei WikiHouse:</strong><br><br>• <strong>VCL-Membran</strong> (Vapour Control Layer) innen: das Herzstück der Abdichtung<br>• Ziel: <strong>≤ 1,5 ACH</strong> beim Blower-Door-Test<br>• Alle Übergänge werden sorgfältig verklebt und abgedichtet<br><br><strong>Lüftung:</strong> Bei diesem Dichtheitsniveau ist eine <strong>mechanische Lüftungsanlage (MVHR)</strong> empfohlen – sie spart gleichzeitig 70–90 % Lüftungswärmeverlust.'
  },
  {
    id: 'leitungen',
    tags: ['leitungen','services','wasser','strom','elektro','heizung','rohre','installation','technik','zone','32mm','70mm'],
    q: 'Wo verlaufen die Leitungen?',
    a: '<strong>Service-Zonen bei WikiHouse:</strong><br><br>• <strong>Wandzone</strong>: 32 mm freier Raum zwischen VCL-Membran und Innenverkleidung<br>• <strong>Dachzone</strong>: 70 mm für Leitungen und Installationen<br><br>Alle Leitungen (Strom, Wasser, Heizung) verlaufen in diesen Zonen – <strong>ohne die Luftdichtigkeitsebene zu durchdringen</strong>.<br><br>WikiHouse ist systemunabhängig: jede Heizungsart, jedes Lüftungssystem ist möglich.'
  },
  {
    id: 'fenster-tuer',
    tags: ['fenster','tür','türen','öffnung','window','door','xl1','xl2','xl3','xl4','t1200','t2400','df1200','dachfenster','ouvertures'],
    q: 'Welche Fenster und Türen gibt es?',
    a: '<strong>Öffnungstypen im Konfigurator:</strong><br><br><strong>Fenster (OUVERTURES):</strong><br>• WINDOW-XL1 bis XL4 – steigende Größen<br>• DF1200 – Dachfenster (nur bei geneigtem Dach)<br><br><strong>Türen:</strong><br>• T1200 – Standardtür (1,2 m breit)<br>• T2400 – Breite Glas-Schiebetür (2,4 m)<br><br>Alle Öffnungen müssen ins 600-mm-Raster passen. Aussteifungsregeln immer beachten!'
  },
  {
    id: 'kosten',
    tags: ['kosten','preis','was kostet','wie viel','euro','budget','kalkulation','günstig','teuer','preise'],
    q: 'Was kostet ein WikiHouse?',
    a: '<strong>Richtwerte Holzstruktur:</strong><br><br>• <strong>Material</strong>: ca. 5.000–15.000 €<br>• <strong>CNC-Fräsung</strong>: ca. 8.000–20.000 €<br>• <strong>Gesamtstruktur</strong>: ab ca. 20.000 €<br><br>Im <strong>APERÇU-Panel</strong> siehst du die exakte Kalkulation für deine Konfiguration – live aktualisiert.<br><br>⚠️ Nicht enthalten: Fundament, Haustechnik, Innenausbau, Fenster/Türen und Genehmigungskosten.'
  },
  {
    id: 'config',
    tags: ['config','konfiguration','portée','niveaux','longueur','länge','etagen','breite','span','système','système','panel config'],
    q: 'Wie funktioniert das CONFIG Panel?',
    a: '<strong>CONFIG – Grundkonfiguration:</strong><br><br>• <strong>Système</strong>: Skylark 200 oder Skylark 250 wählen<br>• <strong>Portée</strong> (Spannweite): S / M / L / XL<br>• <strong>Niveaux</strong> (Etagen): 1 oder 2 Stockwerke<br>• <strong>Longueur</strong> (Länge): Anzahl der 600-mm-Module<br>• <strong>Toiture</strong> (Dach): Flach / 10° / 42° Satteldach<br>• <strong>Matériau</strong>: OSB oder Sperrholz<br><br>Diese Einstellungen bilden die Basis – alle anderen Panels bauen darauf auf.'
  },
  {
    id: 'ouvertures',
    tags: ['ouvertures','öffnungen','fenster platzieren','tür platzieren','hinzufügen','platzieren','panel öffnungen'],
    q: 'Wie füge ich Öffnungen hinzu?',
    a: '<strong>OUVERTURES – Öffnungen platzieren:</strong><br><br>1. Panel öffnen → Öffnungstyp wählen<br>2. Im 3D-Modell auf die gewünschte Wandfläche klicken<br>3. Position entlang der Wand festlegen<br><br><strong>Wichtige Regeln:</strong><br>• Auf das 600-mm-Raster achten<br>• Dachfenster nur bei ≥ 10° Dachneigung<br>• Türen immer bodennah platzieren<br>• Mindestens 1,8 m geschlossene Wand pro 6 m beachten!'
  },
  {
    id: 'apercu',
    tags: ['aperçu','apercu','übersicht','kalkulation','bom','stückliste','summary','kosten','preis','fläche','zusammenfassung'],
    q: 'Was zeigt das APERÇU Panel?',
    a: '<strong>APERÇU – Projektzusammenfassung:</strong><br><br>• <strong>Flächen</strong>: Wohn- und Nutzfläche<br>• <strong>Materialliste</strong> (BOM): alle Kassetten und Verbinder<br>• <strong>Kosten</strong>: Material + CNC-Fräskosten<br>• <strong>Gesamtpreis</strong>: Richtwert für die Holzstruktur<br><br>Beispiel: Material 5.377 € + CNC 9.719 € = ~22.414 € Struktur<br><br>Die Werte aktualisieren sich <strong>live</strong> mit jeder Änderung.'
  },
  {
    id: 'modeles',
    tags: ['modèles','modeles','vorlagen','template','fertig','beispiel','tiny house','sauna','büro','workspace','garage','grange'],
    q: 'Was sind die MODÈLES Vorlagen?',
    a: '<strong>MODÈLES – Fertige Haustypen:</strong><br><br>• 🏠 Maison plain-pied ~29 k€ (Einstöckig)<br>• 🏡 Maison familiale R+1 ~50 k€ (2 Etagen)<br>• 🌿 Maison de jardin ~11 k€<br>• 🧖 Sauna ~7 k€<br>• 💼 Workspace ~22 k€<br>• 🏗️ Tiny house ~13 k€<br>• 🚗 Garage<br>• 🏚️ Grange ~35 k€<br><br>Ein Klick lädt die komplette Konfiguration – danach frei anpassbar!'
  },
  {
    id: 'dachform',
    tags: ['dach','flachdach','satteldach','10 grad','42 grad','dachform','toiture','welches dach','dachneigung'],
    q: 'Welche Dachform soll ich wählen?',
    a: '<strong>Dachformen im Vergleich:</strong><br><br>🔲 <strong>Flachdach (0°)</strong><br>• Modern, minimalistisch<br>• Dachbegrünung möglich<br>• Intensive Abdichtung erforderlich<br><br>📐 <strong>Leichtgeneigt (10°)</strong><br>• Guter Wasserablauf<br>• Dachfenster möglich<br>• Bester Kompromiss<br><br>🏠 <strong>Satteldach (42°)</strong><br>• Optimal für Schnee und starken Regen<br>• Dachraum nutzbar<br>• Dachfenster DF1200 möglich<br><br>Empfehlung Mitteleuropa: 10° oder 42°.'
  },
  {
    id: 'bauzeit',
    tags: ['bauzeit','wie lange','aufbau','montage','dauer','team','personen','aufstellen','wie schnell'],
    q: 'Wie lange dauert der Aufbau?',
    a: '<strong>Typischer Zeitplan:</strong><br><br>• <strong>Fundament</strong>: 1–2 Tage (Schraubfundamente)<br>• <strong>Struktur aufstellen</strong>: 3–5 Tage mit kleinem Team<br>• <strong>Wetterschutz</strong>: nach ~1 Woche komplett<br><br>Das Stecksystem ermöglicht Aufbau ohne schweres Gerät.<br>Ein Team von <strong>4–6 Personen</strong> ohne Vorkenntnisse ist ausreichend.<br><br>Für ein kleines Haus (S/M) steht die Holzstruktur in einer Woche.'
  },
  {
    id: 'genehmigung',
    tags: ['genehmigung','bauantrag','erlaubnis','behörde','legal','recht','planung','baugenehmigung','architect','architekt'],
    q: 'Brauche ich eine Baugenehmigung?',
    a: '<strong>Baugenehmigung:</strong><br><br>Ja – wie bei jedem Gebäude mit Aufenthaltsräumen ist in Deutschland eine <strong>Baugenehmigung erforderlich</strong>.<br><br>Du brauchst:<br>• Einen <strong>Entwurfsarchitekten</strong> (Bauvorlageberechtigung)<br>• Einen <strong>Tragwerksplaner</strong> für die Statik<br><br>WikiHouse ist ein genehmigungsfähiges Bausystem – Genehmigungen wurden in mehreren EU-Ländern erteilt. SnapHouse unterstützt bei der Vermittlung geeigneter Planer.'
  },
  {
    id: 'bestellen',
    tags: ['bestellen','bestellung','kaufen','anfrage','angebot','kontakt','wie bestelle','order','kaufen','liefern'],
    q: 'Wie kann ich bestellen?',
    a: '<strong>So bestellst du bei SnapHouse:</strong><br><br>1. <strong>Konfiguriere dein Haus</strong> im Konfigurator<br>2. Klicke auf <strong>"Anfrage senden"</strong> im APERÇU Panel<br>3. Unser Team meldet sich innerhalb von 48 h<br><br>Wir begleiten dich durch:<br>• Detailplanung mit Architekt<br>• Statik und Baugenehmigung<br>• CNC-Fertigung lokal bei dir<br>• Aufbauvorbereitung und Begleitung<br><br>📧 info@snaphouse.de'
  },
  {
    id: 'osb',
    tags: ['osb','sperrholz','material','holz','platte','werkstoff','cnc','fräsen','furniersperrholz'],
    q: 'OSB oder Sperrholz – was ist besser?',
    a: '<strong>Materialvergleich:</strong><br><br><strong>OSB (Oriented Strand Board)</strong><br>• Günstigster Preis<br>• Gute Festigkeit<br>• Sichtbar strukturierte Oberfläche<br>• Standard für viele SnapHouse Typen<br><br><strong>Sperrholz (Furniersperrholz)</strong><br>• Glattere Oberfläche<br>• Etwas teurer<br>• Besser geeignet wenn Holz sichtbar bleibt<br><br>Beide Materialien sind für das WikiHouse-System zertifiziert.'
  },
  {
    id: 'huelle',
    tags: ['außenwand','hülle','fassade','außen','cladding','verkleidung','wetterschutz','dachbahn','regenschutz'],
    q: 'Wie wird die Außenhülle aufgebaut?',
    a: '<strong>Außenhülle Schichten (von innen nach außen):</strong><br><br>1. Holzstruktur (WikiHouse Kassetten)<br>2. Winddichte Unterdeckbahn (Breather Membrane)<br>3. Hinterlüftungsebene<br>4. Fassadenverkleidung frei wählbar (Holz, Faserzement, Putz...)<br><br>Beim Dach:<br>• Wasserdichte Dachbahn<br>• Hinterlüftung<br>• Dacheindeckung nach Wahl<br><br>Die Außenhülle ist <strong>systemunabhängig</strong> – du wählst Optik und Material frei.'
  }
];

function _aideSearch(q) {
  var ql = q.toLowerCase();
  var best = null, bestScore = 0;
  for (var i = 0; i < _AIDE_KB.length; i++) {
    var kb = _AIDE_KB[i];
    var score = 0;
    for (var j = 0; j < kb.tags.length; j++) {
      if (ql.indexOf(kb.tags[j]) >= 0) score += (kb.tags[j].length > 4 ? 3 : 1);
    }
    if (score > bestScore) { bestScore = score; best = kb; }
  }
  return (bestScore > 0) ? best : null;
}
// Expose globally for use in configurator panels
window._aideSearch = _aideSearch;
try {
    if (!window.__shLehrfilmAideLogged) {
        window.__shLehrfilmAideLogged = true;
        console.log('[SH_LEHRFILM] _aideSearch available:', typeof window._aideSearch === 'function');
    }
} catch (e) {}

// ── SVG ILLUSTRATIONEN ─────────────────────────────────────────────────────
var _SVG_CASSETTE = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><g opacity=".18"><line x1="0" y1="0" x2="320" y2="0" stroke="#2D5016"/><line x1="0" y1="40" x2="320" y2="40" stroke="#2D5016"/><line x1="0" y1="80" x2="320" y2="80" stroke="#2D5016"/><line x1="0" y1="120" x2="320" y2="120" stroke="#2D5016"/><line x1="0" y1="160" x2="320" y2="160" stroke="#2D5016"/><line x1="0" y1="0" x2="0" y2="170" stroke="#2D5016"/><line x1="80" y1="0" x2="80" y2="170" stroke="#2D5016"/><line x1="160" y1="0" x2="160" y2="170" stroke="#2D5016"/><line x1="240" y1="0" x2="240" y2="170" stroke="#2D5016"/><line x1="320" y1="0" x2="320" y2="170" stroke="#2D5016"/></g><rect x="20" y="20" width="98" height="128" rx="3" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><rect x="34" y="34" width="70" height="100" rx="2" fill="#EDF2E8"/><circle cx="69" cy="60" r="5" fill="#2D5016" opacity=".5"/><circle cx="69" cy="84" r="5" fill="#2D5016" opacity=".5"/><circle cx="69" cy="108" r="5" fill="#2D5016" opacity=".5"/><rect x="202" y="20" width="98" height="128" rx="3" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><rect x="216" y="34" width="70" height="100" rx="2" fill="#EDF2E8"/><circle cx="251" cy="60" r="5" fill="#2D5016" opacity=".5"/><circle cx="251" cy="84" r="5" fill="#2D5016" opacity=".5"/><circle cx="251" cy="108" r="5" fill="#2D5016" opacity=".5"/><path d="M118,72 L160,64 L202,72 L160,80 Z" fill="#2D5016"/><text x="69" y="163" font-size="10" fill="#888" text-anchor="middle" font-family="system-ui">Kassette</text><text x="160" y="163" font-size="10" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="600">Bowtie</text><text x="251" y="163" font-size="10" fill="#888" text-anchor="middle" font-family="system-ui">Kassette</text></svg>';

var _SVG_RASTER = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><rect x="20" y="20" width="280" height="130" rx="2" fill="none" stroke="#E0E0DC" stroke-width="1"/><line x1="20" y1="20" x2="300" y2="20" stroke="#E0E0DC" stroke-width=".8"/><line x1="20" y1="53.3" x2="300" y2="53.3" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="20" y1="86.7" x2="300" y2="86.7" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="20" y1="120" x2="300" y2="120" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="20" y1="150" x2="300" y2="150" stroke="#E0E0DC" stroke-width=".8"/><line x1="20" y1="20" x2="20" y2="150" stroke="#E0E0DC" stroke-width=".8"/><line x1="72.5" y1="20" x2="72.5" y2="150" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="125" y1="20" x2="125" y2="150" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="177.5" y1="20" x2="177.5" y2="150" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="230" y1="20" x2="230" y2="150" stroke="#2D5016" stroke-width=".8" stroke-dasharray="4 3" opacity=".4"/><line x1="300" y1="20" x2="300" y2="150" stroke="#E0E0DC" stroke-width=".8"/><rect x="72.5" y="53.3" width="52.5" height="33.4" fill="#2D5016" opacity=".15" rx="1"/><rect x="72.5" y="53.3" width="52.5" height="33.4" fill="none" stroke="#2D5016" stroke-width="1.5" rx="1"/><text x="98.75" y="74" font-size="10" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="700">600mm</text><line x1="72.5" y1="155" x2="125" y2="155" stroke="#2D5016" stroke-width="1.5" marker-end="url(#arr)"/><text x="98.75" y="164" font-size="9" fill="#2D5016" text-anchor="middle" font-family="system-ui">1 Modul</text><line x1="20" y1="53.3" x2="20" y2="86.7" stroke="#2D5016" stroke-width="1.5"/><text x="12" y="72" font-size="8" fill="#2D5016" text-anchor="middle" font-family="system-ui" transform="rotate(-90 12 72)">300mm</text><text x="170" y="95" font-size="11" fill="#1a1a1a" text-anchor="middle" font-family="system-ui" font-weight="600">S=4,2m · M=4,8m</text><text x="170" y="112" font-size="11" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="600">L=6,0m · XL=7,5m</text></svg>';

var _SVG_STATIK = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><rect x="30" y="60" width="260" height="80" rx="2" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><rect x="30" y="60" width="46" height="80" fill="#2D5016" opacity=".2"/><line x1="30" y1="60" x2="30" y2="140" stroke="#2D5016" stroke-width="2"/><line x1="76" y1="60" x2="76" y2="140" stroke="#2D5016" stroke-width="1" stroke-dasharray="3 3" opacity=".5"/><rect x="120" y="80" width="36" height="60" rx="1" fill="#EDF2E8" stroke="#2D5016" stroke-width="1" opacity=".7"/><rect x="200" y="80" width="36" height="60" rx="1" fill="#EDF2E8" stroke="#2D5016" stroke-width="1" opacity=".7"/><line x1="55" y1="20" x2="55" y2="55" stroke="#2D5016" stroke-width="2" stroke-dasharray="4 3"/><polygon points="55,56 50,44 60,44" fill="#2D5016"/><line x1="100" y1="20" x2="100" y2="55" stroke="#666" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="200" y1="20" x2="200" y2="55" stroke="#666" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="80" y1="28" x2="220" y2="28" stroke="#888" stroke-width="1"/><text x="150" y="24" font-size="9" fill="#888" text-anchor="middle" font-family="system-ui">min. 6,0 m</text><rect x="30" y="18" width="46" height="14" rx="3" fill="#2D5016"/><text x="53" y="28" font-size="8" fill="#fff" text-anchor="middle" font-family="system-ui" font-weight="700">≥ 1,8m</text><text x="53" y="55" font-size="7.5" fill="#2D5016" text-anchor="middle" font-family="system-ui">Aussteifung</text></svg>';

var _SVG_DACH = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><rect x="20" y="120" width="80" height="36" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><rect x="22" y="116" width="76" height="6" rx="1" fill="#1a1a1a"/><text x="60" y="164" font-size="9" fill="#666" text-anchor="middle" font-family="system-ui">Flachdach 0°</text><rect x="120" y="100" width="80" height="56" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><line x1="120" y1="100" x2="160" y2="88" stroke="#1a1a1a" stroke-width="2.5"/><line x1="200" y1="100" x2="160" y2="88" stroke="#1a1a1a" stroke-width="2.5"/><text x="160" y="164" font-size="9" fill="#666" text-anchor="middle" font-family="system-ui">Leichtgeneigt 10°</text><rect x="220" y="100" width="80" height="56" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><polygon points="260,50 220,100 300,100" fill="#2D5016" opacity=".8"/><line x1="220" y1="100" x2="260" y2="50" stroke="#1a1a1a" stroke-width="2"/><line x1="300" y1="100" x2="260" y2="50" stroke="#1a1a1a" stroke-width="2"/><text x="260" y="164" font-size="9" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="600">Satteldach 42°</text><text x="260" y="40" font-size="8" fill="#2D5016" text-anchor="middle" font-family="system-ui">✦ Empfohlen</text></svg>';

var _SVG_FUNDAMENT = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><rect x="0" y="110" width="320" height="60" fill="#8B6914" opacity=".15"/><line x1="0" y1="110" x2="320" y2="110" stroke="#8B6914" stroke-width="1.5" stroke-dasharray="5 3" opacity=".5"/><line x1="80" y1="60" x2="80" y2="108" stroke="#2D5016" stroke-width="3"/><circle cx="80" cy="122" r="8" fill="#2D5016"/><line x1="74" y1="118" x2="86" y2="128" stroke="#1a1a1a" stroke-width="2"/><line x1="86" y1="118" x2="74" y2="128" stroke="#1a1a1a" stroke-width="2"/><line x1="80" y1="60" x2="80" y2="108" stroke="#2D5016" stroke-width="2.5"/><line x1="60" y1="40" x2="100" y2="40" stroke="#2D5016" stroke-width="2"/><rect x="60" y="30" width="40" height="12" rx="2" fill="#2D5016"/><text x="80" y="40" font-size="7.5" fill="#fff" text-anchor="middle" font-family="system-ui" font-weight="700">Sohlschwelle</text><text x="80" y="155" font-size="9" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="600">Schraubfundament</text><text x="80" y="166" font-size="8" fill="#666" text-anchor="middle" font-family="system-ui">−81% CO₂</text><line x1="200" y1="110" x2="260" y2="110" stroke="#8B6914" stroke-width="1"/><rect x="185" y="98" width="90" height="14" rx="1" fill="#C8A84B" opacity=".6" stroke="#8B6914" stroke-width="1"/><rect x="190" y="65" width="80" height="35" rx="1" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/><text x="230" y="155" font-size="9" fill="#666" text-anchor="middle" font-family="system-ui">Betonstreifen</text><line x1="80" y1="108" x2="80" y2="68" stroke="#E55" stroke-width="1" stroke-dasharray="2 2"/><text x="92" y="92" font-size="8" fill="#E55" font-family="system-ui">≥150mm</text></svg>';

var _SVG_KONFIGURATOR = '<svg viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="170" fill="#FAFAF8"/><g transform="translate(14,20)"><rect width="52" height="56" rx="6" fill="#EDF2E8" stroke="#2D5016" stroke-width="1.5"/><text x="26" y="22" font-size="18" text-anchor="middle">⚙️</text><text x="26" y="40" font-size="8" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="700">CONFIG</text><text x="26" y="52" font-size="7" fill="#666" text-anchor="middle" font-family="system-ui">Basis</text></g><g transform="translate(76,20)"><rect width="52" height="56" rx="6" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1.5"/><text x="26" y="22" font-size="18" text-anchor="middle">🪟</text><text x="26" y="40" font-size="7.5" fill="#444" text-anchor="middle" font-family="system-ui" font-weight="600">OUVERTURES</text><text x="26" y="52" font-size="7" fill="#666" text-anchor="middle" font-family="system-ui">Öffnungen</text></g><g transform="translate(138,20)"><rect width="52" height="56" rx="6" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1.5"/><text x="26" y="22" font-size="18" text-anchor="middle">📊</text><text x="26" y="40" font-size="8" fill="#444" text-anchor="middle" font-family="system-ui" font-weight="600">APERÇU</text><text x="26" y="52" font-size="7" fill="#666" text-anchor="middle" font-family="system-ui">Übersicht</text></g><g transform="translate(200,20)"><rect width="52" height="56" rx="6" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1.5"/><text x="26" y="22" font-size="18" text-anchor="middle">🏠</text><text x="26" y="40" font-size="8" fill="#444" text-anchor="middle" font-family="system-ui" font-weight="600">MODÈLES</text><text x="26" y="52" font-size="7" fill="#666" text-anchor="middle" font-family="system-ui">Vorlagen</text></g><g transform="translate(262,20)"><rect width="52" height="56" rx="6" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1.5"/><text x="26" y="22" font-size="18" text-anchor="middle">💬</text><text x="26" y="40" font-size="8" fill="#444" text-anchor="middle" font-family="system-ui" font-weight="600">Hilfe</text><text x="26" y="52" font-size="7" fill="#666" text-anchor="middle" font-family="system-ui">Hilfe KI</text></g><rect x="14" y="94" width="60" height="28" rx="4" fill="#EDF2E8" stroke="#2D5016" stroke-width="1"/><text x="44" y="110" font-size="8" fill="#2D5016" text-anchor="middle" font-family="system-ui">Skylark 250</text><rect x="84" y="94" width="60" height="28" rx="4" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1"/><text x="114" y="110" font-size="8" fill="#666" text-anchor="middle" font-family="system-ui">Portée: M</text><rect x="154" y="94" width="60" height="28" rx="4" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1"/><text x="184" y="110" font-size="8" fill="#666" text-anchor="middle" font-family="system-ui">Niveaux: 1</text><rect x="224" y="94" width="80" height="28" rx="4" fill="#F5F5F3" stroke="#E0E0DC" stroke-width="1"/><text x="264" y="110" font-size="8" fill="#666" text-anchor="middle" font-family="system-ui">Longueur: 8</text><text x="160" y="155" font-size="10" fill="#2D5016" text-anchor="middle" font-family="system-ui" font-weight="600">3D-Vorschau aktualisiert sich live</text></svg>';



// ── i18n (de / en / fr / es) ──────────────────────────────────────────────
var _SHL_STR = {
  de: {
    // Mode selector
    mode_q: 'Wie möchtest du starten?',
    mode_sub: 'Du kannst jederzeit zur Einführung zurückkehren.',
    mode_badge: 'Empfohlen',
    mode_intro_t: 'Einführung & Lehrfilm',
    mode_intro_s: 'WikiHouse-Grundlagen + geführtes Ausprobieren (ca. 3 Min.)',
    mode_direct_t: 'Direkt loslegen',
    mode_direct_s: 'Ich kenne das System – sofort zum Konfigurator',
    mode_aide_t: '💬 KI-Assistent öffnen',
    mode_aide_s: 'Fragen stellen zur WikiHouse-Technologie und zum Konfigurator',

    // Navigation
    close: '✕',
    close_title: 'Schließen',
    restart: '↺',
    restart_title: 'Neustart',
    skip: 'Abbrechen',
    back: '←',
    next_go: 'Los geht\'s →',
    next_last: 'Interaktiv testen →',
    next_mid: 'Weiter',
    step_of: 'von',

    // Slide 0
    s0_eye: 'OPEN SOURCE · CNC · NACHHALTIG',
    s0_h1: 'Bau dein Haus',
    s0_h1i: 'einfach selbst.',
    s0_body: 'SnapHouse nutzt das <strong>WikiHouse Skylark-System</strong> – CNC-gefräste Holzkassetten, die wie Puzzleteile zusammengesteckt werden. Kein Kran. Keine Fachbetriebe. Lokal produziert.',
    s0_t1: 'Klimaneutral', s0_t2: 'Open Source', s0_t3: 'Lokal gefertigt', s0_t4: 'Keine Schrauben',

    // Slide 1
    s1_lbl: 'DAS PRINZIP',
    s1_ttl: 'Stecken statt schrauben',
    s1_txt: 'Jede Wand, jeder Boden, jedes Dach besteht aus vorgefertigten Holzkassetten. Sie werden über <strong>Bowtie-Verbinder</strong> zusammengesteckt – keine Nägel, kein Leim, keine Fachkenntnisse nötig.',
    s1_dd: '▶ Mehr über Blocktypen',
    s1_ddb: '<strong>WikiHouse Block-Bibliothek:</strong><br>• <strong>Wandblöcke</strong> – tragend und nicht-tragend<br>• <strong>Bodenblöcke</strong> – für Geschossdecken<br>• <strong>Dachblöcke</strong> – 0°, 10°, 42° Satteldach<br>• <strong>Öffnungsblöcke</strong> – rahmen Fenster &amp; Türen ein<br>• <strong>Bowtie-Verbinder</strong> – keine Schrauben nötig<br><br>Alle Blöcke werden aus dem Skylark Design Kit lokal CNC-gefräst – aus OSB oder Sperrholz.',

    // Slide 2
    s2_lbl: 'DAS SYSTEM WÄHLEN',
    s2_ttl: 'Skylark 200 oder 250?',
    s2_c1n: '200mm', s2_c1l: 'Skylark 200 · S/M · 4,2–4,8 m · Kompakt',
    s2_c2n: '250mm', s2_c2l: 'Skylark 250 ✦ · S bis XL · bis 7,5 m · Standard',
    s2_c3n: 'Besser', s2_c3l: 'Skylark 250 für Wohnhäuser',
    s2_c4n: 'Preis', s2_c4l: 'Skylark 200 etwas günstiger',
    s2_dd: '▶ Dämmung & Energieeffizienz',
    s2_ddb: '<strong>Dämmkonzept WikiHouse:</strong><br>• Dämmung ist <strong>werkseitig integriert</strong> – keine Montage nötig<br>• Skylark 250 mit 250 mm Mineralwolle – nahe Passivhausstandard<br>• Dämmung ist <strong>nicht brennbar</strong> und von der Tragstruktur getrennt<br>• Keine Wärmebrücken durch die Kassettenkonstruktion<br><br>Mit zusätzlicher Außendämmung lassen sich EH40/55-Werte erreichen.',

    // Slide 3
    s3_lbl: 'MODULARES RASTER',
    s3_ttl: 'Alles im 600-mm-Takt',
    s3_txt: 'Länge, Breite und Höhe folgen dem <strong>600-mm-Grundmodul</strong>. Das minimiert Verschnitt und macht jede Öffnung, jede Wand und jede Verbindung präzise planbar.',
    s3_dd: '▶ Alle Spannweiten & Maße',
    s3_ddb: '<strong>Spannweiten:</strong><br>S = 4,2 m · M = 4,8 m · L = 6,0 m · XL = 7,5 m<br><br><strong>Höhe:</strong> in 300-mm-Schritten<br><strong>Länge:</strong> beliebig in 600-mm-Schritten<br><br><strong>Öffnungen:</strong> müssen ins Raster passen<br>• WINDOW-XL: 1,2 m oder 2,4 m breit<br>• Türen: T1200 (1,2 m) / T2400 (2,4 m)',

    // Slide 4
    s4_lbl: 'TRAGWERK & STATIK',
    s4_ttl: '3 Regeln für ein stabiles Haus',
    s4_r1h: 'Längswände tragen', s4_r1t: 'Die Wände parallel zur Dachfirst tragen das Gewicht ab.',
    s4_r2h: 'Min. 1,8 m Aussteifung pro 6 m', s4_r2t: 'Geschlossene Wand verhindert seitliches Kippen.',
    s4_r3h: 'Statiker einbinden', s4_r3t: 'Bei 2 Etagen und komplexen Formen ist ein Tragwerksplaner Pflicht.',
    s4_dd: '▶ Innenwände & komplexe Grundrisse',
    s4_ddb: 'Innenwände <strong>müssen nicht tragend</strong> sein – nur die Längswände tragen Lasten. Das gibt maximale Flexibilität im Grundriss.<br><br>Bei Gebäuden über 2 Etagen oder mit Ausbuchtungen gelten strengere Regeln. Für jedes Projekt mit Aufenthaltsräumen ist ein <strong>zugelassener Tragwerksplaner</strong> gesetzlich vorgeschrieben.',

    // Slide 5
    s5_lbl: 'DACH & ÖFFNUNGEN',
    s5_ttl: 'Dachform und Fenster wählen',
    s5_r1o: '🔲', s5_r1t: 'Flachdach (0°)', s5_r1s: 'Modern · Begrünung möglich · Aufwändige Abdichtung',
    s5_r2o: '📐', s5_r2t: 'Leichtgeneigt (10°)', s5_r2s: 'Guter Wasserablauf · Dachfenster DF1200 möglich',
    s5_r3o: '🏠', s5_r3t: 'Satteldach (42°) ✦', s5_r3s: 'Optimal für Schnee/Regen · Dachraum nutzbar',
    s5_dd: '▶ Alle Öffnungstypen',
    s5_ddb: '<strong>Fenster:</strong> XL1 · XL2 · XL3 · XL4 – steigende Größen<br><br><strong>Türen:</strong><br>T1200 – Standardtür 1,2 m breit<br>T2400 – Breite Glasschiebetür 2,4 m<br><br><strong>Dachfenster:</strong><br>DF1200 – nur bei ≥ 10° Dachneigung<br><br>⚠️ Öffnungen reduzieren Aussteifung – Mindestmaße beachten!',

    // Slide 6
    s6_lbl: 'FUNDAMENT',
    s6_ttl: 'Im Boden verankert',
    s6_r1o: '🔩', s6_r1t: 'Schraubfundament ✦', s6_r1s: '−81% CO₂ · 1–2 Tage · Reversibel',
    s6_r2o: '🏗️', s6_r2t: 'Betonstreifen', s6_r2s: 'Klassisch · Für schwierige Böden',
    s6_dd: '▶ Leitungen, Abdichtung & VCL',
    s6_ddb: '<strong>Wichtige Regeln:</strong><br>• <strong>Min. 150 mm</strong> Abstand Sohlschwelle → Erdreich<br>• Feuchtigkeitssperre zwischen Fundament und Holz<br><br><strong>Luftdichtigkeit:</strong><br>• VCL-Membran verhindert Feuchteeintritt<br>• Ziel ≤ 1,5 ACH beim Blower-Door-Test<br>• Leitungszone: 32 mm (Wand) / 70 mm (Dach)',

    // Slide 7
    s7_lbl: 'DER KONFIGURATOR',
    s7_ttl: '5 Panels. Dein Haus.',
    s7_p1n: 'CONFIG', s7_p1d: 'System, Spannweite, Etagen, Länge, Dach',
    s7_p2n: 'OUVERTURES', s7_p2d: 'Fenster, Türen und Dachfenster platzieren',
    s7_p3n: 'APERÇU', s7_p3d: 'Fläche, Stückliste und Kostenübersicht',
    s7_p4n: 'MODÈLES', s7_p4d: 'Fertige Hausvorlagen als Startpunkt',
    s7_p5n: 'Hilfe-Assistent', s7_p5d: 'Fragen zu WikiHouse und Konfigurator',

    // Slide 8
    s8_ttl: 'Du kennst die Grundlagen!',
    s8_sub: 'Jetzt kannst du dein Haus interaktiv zusammenstellen. Probiere es aus – der Hilfe-Assistent hilft dir bei allen Fragen.',

    // Guided try
    skip: 'Abbrechen', next: 'Weiter', next_try: 'Selbst probieren →',
    try_sub: 'Jetzt selbst probieren', try_done: 'Konfigurator öffnen →',
    try_bub0: "Los geht's! Wähle eine Breite.",
    trys1h: 'Schritt 1/4 · Breite', trys1m: 'Tippe auf eine Breite — schau, wie das Haus wächst!',
    trys1o1: 'Schmal · S', trys1o2: 'Mittel · M', trys1o3: 'Breit · L',
    trys2h: 'Schritt 2/4 · Etagen', trys2m: 'Wie viele Etagen soll dein Haus haben?',
    trys2o1: '1 Etage', trys2o2: '2 Etagen',
    trys3h: 'Schritt 3/4 · Dach', trys3m: 'Wähle dein Dach.',
    trys3o1: 'Satteldach', trys3o2: 'Flachdach',
    trys4h: 'Schritt 4/4 · Fenster', trys4m: 'Letzter Schritt — Fenster hinzufügen!',
    trys4o1: '+ Fenster',
    try_final: '🎉 Super! Dein Haus ist konfiguriert. Starte jetzt den echten Konfigurator!',

    // AIDE
    aide_hi: 'Hallo! 👋 Ich bin der <strong>SnapHouse Hilfe-Assistent</strong>. Ich beantworte alle Fragen zum WikiHouse-System und SnapHouse.<br><br>Was möchtest du wissen?',
    aide_ph: 'Frage zum WikiHouse-System …',
    aide_none: 'Hmm, dazu habe ich noch keine Antwort. Probiere: <em>Skylark 250</em>, <em>Kosten</em>, <em>Fundament</em> oder schreib uns: <strong>info@snaphouse.de</strong>',
    chip1: 'Was ist WikiHouse?', chip2: 'Skylark 200 vs 250',
    chip3: 'Wie funktioniert das Raster?', chip4: 'Was kostet es?',
    chip5: 'CONFIG Panel', chip6: 'Wie bestellen?'
  },

  en: {
    mode_q: 'How would you like to start?',
    mode_sub: 'You can return to the introduction at any time.',
    mode_badge: 'Recommended',
    mode_intro_t: 'Introduction & Tutorial',
    mode_intro_s: 'WikiHouse basics + guided hands-on try (approx. 3 min)',
    mode_direct_t: 'Start directly',
    mode_direct_s: 'I know the system — go straight to the configurator',
    mode_aide_t: '💬 Open Help assistant',
    mode_aide_s: 'Ask questions about WikiHouse technology and the configurator',

    close: '✕', close_title: 'Close',
    restart: '↺', restart_title: 'Restart',
    skip: 'Exit', back: '←',
    next_go: "Let's go →", next_last: 'Try it yourself →', next_mid: 'Next',
    step_of: 'of',

    s0_eye: 'OPEN SOURCE · CNC · SUSTAINABLE',
    s0_h1: 'Build your house', s0_h1i: 'yourself.',
    s0_body: 'SnapHouse uses the <strong>WikiHouse Skylark system</strong> – CNC-milled timber cassettes that click together like puzzle pieces. No crane. No contractors. Locally made.',
    s0_t1: 'Carbon neutral', s0_t2: 'Open Source', s0_t3: 'Locally made', s0_t4: 'No screws',

    s1_lbl: 'THE PRINCIPLE', s1_ttl: 'Click, don\'t screw',
    s1_txt: 'Every wall, floor and roof is made of prefabricated timber cassettes. They connect via <strong>bowtie connectors</strong> – no nails, no glue, no specialist skills required.',
    s1_dd: '▶ More about block types',
    s1_ddb: '<strong>WikiHouse block library:</strong><br>• <strong>Wall blocks</strong> – structural and non-structural<br>• <strong>Floor blocks</strong> – for intermediate floors<br>• <strong>Roof blocks</strong> – 0°, 10°, 42° pitched<br>• <strong>Opening blocks</strong> – frame windows &amp; doors<br>• <strong>Bowtie connectors</strong> – no screws needed<br><br>All blocks are locally CNC-milled from OSB or plywood using the Skylark Design Kit.',

    s2_lbl: 'CHOOSE YOUR SYSTEM', s2_ttl: 'Skylark 200 or 250?',
    s2_c1n: '200mm', s2_c1l: 'Skylark 200 · S/M · 4.2–4.8 m · Compact',
    s2_c2n: '250mm', s2_c2l: 'Skylark 250 ✦ · S to XL · up to 7.5 m · Standard',
    s2_c3n: 'Better', s2_c3l: 'Skylark 250 for residential',
    s2_c4n: 'Price', s2_c4l: 'Skylark 200 slightly cheaper',
    s2_dd: '▶ Insulation & energy efficiency',
    s2_ddb: '<strong>WikiHouse insulation concept:</strong><br>• Insulation is <strong>factory-integrated</strong> – no separate installation<br>• Skylark 250 with 250 mm mineral wool – near Passivhaus standard<br>• Insulation is <strong>non-combustible</strong> and separate from the structure<br>• No thermal bridges through the cassette construction<br><br>With additional external insulation, EnerPHit/Passivhaus values are achievable.',

    s3_lbl: 'MODULAR GRID', s3_ttl: 'Everything on a 600 mm module',
    s3_txt: 'Length, width and height all follow the <strong>600 mm base module</strong>. This minimises waste and makes every opening, wall and connection precisely plannable.',
    s3_dd: '▶ All spans & dimensions',
    s3_ddb: '<strong>Spans (width):</strong><br>S = 4.2 m · M = 4.8 m · L = 6.0 m · XL = 7.5 m<br><br><strong>Height:</strong> in 300 mm steps<br><strong>Length:</strong> any multiple of 600 mm<br><br><strong>Openings</strong> must fit the grid<br>• WINDOW-XL: 1.2 m or 2.4 m wide<br>• Doors: T1200 (1.2 m) / T2400 (2.4 m)',

    s4_lbl: 'STRUCTURE & STATICS', s4_ttl: '3 rules for a solid house',
    s4_r1h: 'Long walls carry loads', s4_r1t: 'The walls parallel to the ridge carry the structural weight.',
    s4_r2h: 'Min. 1.8 m bracing per 6 m', s4_r2t: 'Solid wall panels prevent lateral racking.',
    s4_r3h: 'Engage a structural engineer', s4_r3t: 'Mandatory for 2 storeys or complex forms.',
    s4_dd: '▶ Internal walls & complex plans',
    s4_ddb: 'Internal walls <strong>do not need to be structural</strong> – only the long walls carry loads. This gives maximum floor plan flexibility.<br><br>Buildings over 2 storeys or with projections require stricter rules. For any habitable building a <strong>licensed structural engineer</strong> must review and stamp the design.',

    s5_lbl: 'ROOF & OPENINGS', s5_ttl: 'Choose your roof and windows',
    s5_r1o: '🔲', s5_r1t: 'Flat roof (0°)', s5_r1s: 'Modern · Green roof possible · Complex waterproofing',
    s5_r2o: '📐', s5_r2t: 'Shallow pitch (10°)', s5_r2s: 'Good drainage · Rooflights DF1200 possible',
    s5_r3o: '🏠', s5_r3t: 'Pitched roof (42°) ✦', s5_r3s: 'Best for snow/rain · Usable roof space',
    s5_dd: '▶ All opening types',
    s5_ddb: '<strong>Windows:</strong> XL1 · XL2 · XL3 · XL4 – increasing sizes<br><br><strong>Doors:</strong><br>T1200 – standard door (1.2 m wide)<br>T2400 – wide sliding glass door (2.4 m)<br><br><strong>Rooflights:</strong><br>DF1200 – only for ≥ 10° roof pitch<br><br>⚠️ Openings reduce bracing – observe minimum solid wall rules!',

    s6_lbl: 'FOUNDATIONS', s6_ttl: 'Rooted in the ground',
    s6_r1o: '🔩', s6_r1t: 'Screw piles ✦', s6_r1s: '−81% CO₂ · 1–2 days · Reversible',
    s6_r2o: '🏗️', s6_r2t: 'Strip footing', s6_r2s: 'Classic · For difficult soils',
    s6_dd: '▶ Services, waterproofing & VCL',
    s6_ddb: '<strong>Key rules:</strong><br>• <strong>Min. 150 mm</strong> gap between sole plate and ground<br>• Damp-proof membrane between foundation and timber<br><br><strong>Airtightness:</strong><br>• VCL membrane prevents moisture ingress<br>• Target ≤ 1.5 ACH on blower-door test<br>• Service zones: 32 mm (wall) / 70 mm (roof)',

    s7_lbl: 'THE CONFIGURATOR', s7_ttl: '5 panels. Your house.',
    s7_p1n: 'CONFIG', s7_p1d: 'System, span, storeys, length, roof',
    s7_p2n: 'OUVERTURES', s7_p2d: 'Place windows, doors and rooflights',
    s7_p3n: 'APERÇU', s7_p3d: 'Area, bill of materials and cost overview',
    s7_p4n: 'MODÈLES', s7_p4d: 'Ready-made house templates as a starting point',
    s7_p5n: 'Help assistant', s7_p5d: 'Questions about WikiHouse and the configurator',

    s8_ttl: 'You know the basics!',
    s8_sub: 'Now you can put your house together interactively. Try it out – the Help assistant is there for any question.',

    skip: 'Exit', next: 'Next', next_try: 'Try it yourself →',
    try_sub: 'Try it now', try_done: 'Open configurator →',
    try_bub0: "Let's go! Pick a width.",
    trys1h: 'Step 1/4 · Width', trys1m: 'Tap a width and watch the house grow.',
    trys1o1: 'Narrow · S', trys1o2: 'Mid · M', trys1o3: 'Wide · L',
    trys2h: 'Step 2/4 · Storeys', trys2m: 'How many storeys?',
    trys2o1: '1 storey', trys2o2: '2 storeys',
    trys3h: 'Step 3/4 · Roof', trys3m: 'Choose your roof.',
    trys3o1: 'Pitched', trys3o2: 'Flat',
    trys4h: 'Step 4/4 · Windows', trys4m: 'Last step — add a window!',
    trys4o1: '+ Window',
    try_final: '🎉 Great! Your house is configured. Open the full configurator now!',

    aide_hi: 'Hello! 👋 I\'m the <strong>SnapHouse Help assistant</strong>. I answer all questions about the WikiHouse system and SnapHouse configurator.<br><br>What would you like to know?',
    aide_ph: 'Ask about the WikiHouse system …',
    aide_none: 'Hmm, I don\'t have a specific answer for that. Try: <em>Skylark 250</em>, <em>cost</em>, <em>foundations</em> or contact us: <strong>info@snaphouse.de</strong>',
    chip1: 'What is WikiHouse?', chip2: 'Skylark 200 vs 250',
    chip3: 'How does the grid work?', chip4: 'What does it cost?',
    chip5: 'CONFIG panel', chip6: 'How to order?'
  },

  fr: {
    mode_q: 'Comment souhaitez-vous commencer ?',
    mode_sub: 'Vous pouvez revenir à l\'introduction à tout moment.',
    mode_badge: 'Recommandé',
    mode_intro_t: 'Introduction & tutoriel',
    mode_intro_s: 'Bases WikiHouse + essai guidé interactif (env. 3 min)',
    mode_direct_t: 'Accès direct',
    mode_direct_s: 'Je connais déjà l\'outil — aller au configurateur',
    mode_aide_t: '💬 Ouvrir l\'assistant',
    mode_aide_s: 'Poser des questions sur la technologie WikiHouse et le configurateur',

    close: '✕', close_title: 'Fermer',
    restart: '↺', restart_title: 'Recommencer',
    skip: 'Quitter', back: '←',
    next_go: 'Commencer →', next_last: 'Essayer maintenant →', next_mid: 'Suivant',
    step_of: 'sur',

    s0_eye: 'OPEN SOURCE · CNC · DURABLE',
    s0_h1: 'Construisez votre maison', s0_h1i: 'vous-même.',
    s0_body: 'SnapHouse utilise le système <strong>WikiHouse Skylark</strong> – des cassettes bois fraisées CNC qui s\'assemblent comme des pièces de puzzle. Sans grue. Sans entreprises. Fabriqué localement.',
    s0_t1: 'Neutre en carbone', s0_t2: 'Open source', s0_t3: 'Fabrication locale', s0_t4: 'Sans vis',

    s1_lbl: 'LE PRINCIPE', s1_ttl: 'Clipper, pas visser',
    s1_txt: 'Chaque mur, plancher et toit est composé de cassettes bois préfabriquées. Elles s\'assemblent via des <strong>connecteurs bowtie</strong> – sans clous, sans colle, sans compétences spécialisées.',
    s1_dd: '▶ En savoir plus sur les blocs',
    s1_ddb: '<strong>Bibliothèque de blocs WikiHouse :</strong><br>• <strong>Blocs murs</strong> – porteurs et non porteurs<br>• <strong>Blocs planchers</strong> – pour les niveaux intermédiaires<br>• <strong>Blocs toiture</strong> – 0°, 10°, 42°<br>• <strong>Blocs d\'ouverture</strong> – cadrent fenêtres &amp; portes<br>• <strong>Connecteurs bowtie</strong> – sans vis<br><br>Tous les blocs sont fraisés localement à partir du Skylark Design Kit.',

    s2_lbl: 'CHOISIR LE SYSTÈME', s2_ttl: 'Skylark 200 ou 250 ?',
    s2_c1n: '200mm', s2_c1l: 'Skylark 200 · S/M · 4,2–4,8 m · Compact',
    s2_c2n: '250mm', s2_c2l: 'Skylark 250 ✦ · S à XL · jusqu\'à 7,5 m · Standard',
    s2_c3n: 'Mieux', s2_c3l: 'Skylark 250 pour habitation',
    s2_c4n: 'Prix', s2_c4l: 'Skylark 200 légèrement moins cher',
    s2_dd: '▶ Isolation & performance énergétique',
    s2_ddb: '<strong>Concept d\'isolation WikiHouse :</strong><br>• Isolation <strong>intégrée en usine</strong> – pas de pose séparée<br>• Skylark 250 avec 250 mm de laine minérale – proche du standard Passivhaus<br>• Isolation <strong>non combustible</strong> et séparée de la structure<br>• Aucun pont thermique grâce à la construction en cassettes',

    s3_lbl: 'GRILLE MODULAIRE', s3_ttl: 'Tout sur un module de 600 mm',
    s3_txt: 'La longueur, la largeur et la hauteur suivent toutes le <strong>module de base de 600 mm</strong>. Cela minimise les chutes et rend chaque ouverture, mur et connexion précisément planifiable.',
    s3_dd: '▶ Toutes les portées & dimensions',
    s3_ddb: '<strong>Portées (largeur) :</strong><br>S = 4,2 m · M = 4,8 m · L = 6,0 m · XL = 7,5 m<br><br><strong>Hauteur :</strong> par pas de 300 mm<br><strong>Longueur :</strong> multiple de 600 mm<br><br><strong>Ouvertures :</strong> doivent respecter la grille<br>• WINDOW-XL : 1,2 m ou 2,4 m de large',

    s4_lbl: 'STRUCTURE & STATIQUE', s4_ttl: '3 règles pour une maison solide',
    s4_r1h: 'Les murs longs portent les charges', s4_r1t: 'Les murs parallèles au faîtage reprennent le poids.',
    s4_r2h: 'Min. 1,8 m de contreventement par 6 m', s4_r2t: 'Les panneaux solides empêchent le basculement latéral.',
    s4_r3h: 'Faire appel à un ingénieur structure', s4_r3t: 'Obligatoire pour 2 niveaux ou formes complexes.',
    s4_dd: '▶ Murs intérieurs & plans complexes',
    s4_ddb: 'Les murs intérieurs <strong>n\'ont pas besoin d\'être porteurs</strong> – seuls les murs longs reprennent les charges. Cela offre une flexibilité maximale du plan.<br><br>Pour tout bâtiment habitable, un <strong>ingénieur structure agréé</strong> doit valider le projet.',

    s5_lbl: 'TOITURE & OUVERTURES', s5_ttl: 'Choisir la toiture et les fenêtres',
    s5_r1o: '🔲', s5_r1t: 'Toit plat (0°)', s5_r1s: 'Moderne · Toit végétalisé possible · Étanchéité complexe',
    s5_r2o: '📐', s5_r2t: 'Toiture légèrement inclinée (10°)', s5_r2s: 'Bonne évacuation · Lanterneaux DF1200 possibles',
    s5_r3o: '🏠', s5_r3t: 'Toit à deux pentes (42°) ✦', s5_r3s: 'Optimal neige/pluie · Combles utilisables',
    s5_dd: '▶ Tous les types d\'ouvertures',
    s5_ddb: '<strong>Fenêtres :</strong> XL1 · XL2 · XL3 · XL4<br><br><strong>Portes :</strong><br>T1200 – porte standard 1,2 m<br>T2400 – grande baie coulissante 2,4 m<br><br><strong>Lanterneaux :</strong><br>DF1200 – uniquement pour pente ≥ 10°<br><br>⚠️ Les ouvertures réduisent le contreventement !',

    s6_lbl: 'FONDATIONS', s6_ttl: 'Ancré dans le sol',
    s6_r1o: '🔩', s6_r1t: 'Micropieux vissés ✦', s6_r1s: '−81% CO₂ · 1–2 jours · Réversible',
    s6_r2o: '🏗️', s6_r2t: 'Longrines béton', s6_r2s: 'Classique · Pour sols difficiles',
    s6_dd: '▶ Réseaux, étanchéité & VCL',
    s6_ddb: '<strong>Règles essentielles :</strong><br>• <strong>Min. 150 mm</strong> entre la sablière basse et le sol<br>• Barrière d\'humidité entre fondation et bois<br><br><strong>Étanchéité à l\'air :</strong><br>• Membrane VCL côté intérieur<br>• Cible ≤ 1,5 ACH test porte soufflante<br>• Zone de réseaux : 32 mm (mur) / 70 mm (toit)',

    s7_lbl: 'LE CONFIGURATEUR', s7_ttl: '5 panneaux. Votre maison.',
    s7_p1n: 'CONFIG', s7_p1d: 'Système, portée, niveaux, longueur, toit',
    s7_p2n: 'OUVERTURES', s7_p2d: 'Placer fenêtres, portes et lanterneaux',
    s7_p3n: 'APERÇU', s7_p3d: 'Surface, nomenclature et aperçu des coûts',
    s7_p4n: 'MODÈLES', s7_p4d: 'Modèles prêts à l\'emploi comme point de départ',
    s7_p5n: 'Assistant aide', s7_p5d: 'Questions sur WikiHouse et le configurateur',

    s8_ttl: 'Vous connaissez les bases !',
    s8_sub: 'Vous pouvez maintenant assembler votre maison interactivement. Essayez – l\'assistant est là pour toutes vos questions.',

    skip: 'Quitter', next: 'Suivant', next_try: 'Essayer maintenant →',
    try_sub: 'Essai guidé', try_done: 'Ouvrir le configurateur →',
    try_bub0: 'C\'est parti ! Choisissez une largeur.',
    trys1h: 'Étape 1/4 · Largeur', trys1m: 'Touchez une largeur et voyez la maison évoluer.',
    trys1o1: 'Étroit · S', trys1o2: 'Moyen · M', trys1o3: 'Large · L',
    trys2h: 'Étape 2/4 · Niveaux', trys2m: 'Combien de niveaux ?',
    trys2o1: '1 niveau', trys2o2: '2 niveaux',
    trys3h: 'Étape 3/4 · Toit', trys3m: 'Choisissez le toit.',
    trys3o1: 'Deux pentes', trys3o2: 'Plat',
    trys4h: 'Étape 4/4 · Fenêtre', trys4m: 'Dernière étape — ajoutez une fenêtre.',
    trys4o1: '+ Fenêtre',
    try_final: '🎉 Parfait ! Votre maison est configurée. Ouvrez maintenant le configurateur complet !',

    aide_hi: 'Bonjour ! 👋 Je suis l\'<strong>assistant SnapHouse</strong>. Je réponds à toutes les questions sur le système WikiHouse et le configurateur SnapHouse.<br><br>Que souhaitez-vous savoir ?',
    aide_ph: 'Posez une question sur WikiHouse …',
    aide_none: 'Hmm, je n\'ai pas encore de réponse précise. Essayez : <em>Skylark 250</em>, <em>coûts</em>, <em>fondations</em> ou écrivez-nous : <strong>info@snaphouse.de</strong>',
    chip1: 'Qu\'est-ce que WikiHouse ?', chip2: 'Skylark 200 vs 250',
    chip3: 'Comment fonctionne la grille ?', chip4: 'Quel est le coût ?',
    chip5: 'Panneau CONFIG', chip6: 'Comment commander ?'
  },

  es: {
    mode_q: '¿Cómo quieres empezar?',
    mode_sub: 'Puedes volver a la introducción en cualquier momento.',
    mode_badge: 'Recomendado',
    mode_intro_t: 'Introducción y tutorial',
    mode_intro_s: 'Fundamentos WikiHouse + prueba guiada interactiva (aprox. 3 min)',
    mode_direct_t: 'Empezar directamente',
    mode_direct_s: 'Ya conozco el sistema — ir al configurador',
    mode_aide_t: '💬 Abrir asistente',
    mode_aide_s: 'Hacer preguntas sobre la tecnología WikiHouse y el configurador',

    close: '✕', close_title: 'Cerrar',
    restart: '↺', restart_title: 'Reiniciar',
    skip: 'Salir', back: '←',
    next_go: '¡Empezar →', next_last: 'Probar ahora →', next_mid: 'Siguiente',
    step_of: 'de',

    s0_eye: 'CÓDIGO ABIERTO · CNC · SOSTENIBLE',
    s0_h1: 'Construye tu casa', s0_h1i: 'tú mismo.',
    s0_body: 'SnapHouse usa el sistema <strong>WikiHouse Skylark</strong> – cassettes de madera fresadas CNC que encajan como piezas de puzle. Sin grúa. Sin contratistas. Fabricación local.',
    s0_t1: 'Neutro en CO₂', s0_t2: 'Código abierto', s0_t3: 'Fabricación local', s0_t4: 'Sin tornillos',

    s1_lbl: 'EL PRINCIPIO', s1_ttl: 'Encajar, no atornillar',
    s1_txt: 'Cada muro, suelo y tejado está hecho de cassettes de madera prefabricadas. Se unen con <strong>conectores bowtie</strong> – sin clavos, sin pegamento, sin conocimientos especializados.',
    s1_dd: '▶ Más sobre tipos de bloques',
    s1_ddb: '<strong>Biblioteca de bloques WikiHouse:</strong><br>• <strong>Bloques muro</strong> – estructurales y no estructurales<br>• <strong>Bloques suelo</strong> – para forjados intermedios<br>• <strong>Bloques techo</strong> – 0°, 10°, 42°<br>• <strong>Bloques de apertura</strong> – para ventanas y puertas<br>• <strong>Conectores bowtie</strong> – sin tornillos<br><br>Todos se fresan localmente con el Skylark Design Kit.',

    s2_lbl: 'ELEGIR EL SISTEMA', s2_ttl: '¿Skylark 200 o 250?',
    s2_c1n: '200mm', s2_c1l: 'Skylark 200 · S/M · 4,2–4,8 m · Compacto',
    s2_c2n: '250mm', s2_c2l: 'Skylark 250 ✦ · S a XL · hasta 7,5 m · Estándar',
    s2_c3n: 'Mejor', s2_c3l: 'Skylark 250 para vivienda',
    s2_c4n: 'Precio', s2_c4l: 'Skylark 200 algo más barato',
    s2_dd: '▶ Aislamiento y eficiencia energética',
    s2_ddb: '<strong>Concepto de aislamiento WikiHouse:</strong><br>• Aislamiento <strong>integrado en fábrica</strong> – sin instalación separada<br>• Skylark 250 con 250 mm de lana mineral – cerca del estándar Passivhaus<br>• Aislamiento <strong>no combustible</strong> y separado de la estructura<br>• Sin puentes térmicos gracias a la construcción en cassettes',

    s3_lbl: 'CUADRÍCULA MODULAR', s3_ttl: 'Todo en módulos de 600 mm',
    s3_txt: 'La longitud, anchura y altura siguen el <strong>módulo base de 600 mm</strong>. Esto minimiza el desperdicio y hace que cada apertura, muro y conexión sea precisamente planificable.',
    s3_dd: '▶ Todas las luces y medidas',
    s3_ddb: '<strong>Luces (anchura):</strong><br>S = 4,2 m · M = 4,8 m · L = 6,0 m · XL = 7,5 m<br><br><strong>Altura:</strong> en pasos de 300 mm<br><strong>Longitud:</strong> múltiplo de 600 mm<br><br><strong>Aperturas:</strong> deben encajar en la cuadrícula',

    s4_lbl: 'ESTRUCTURA & ESTÁTICA', s4_ttl: '3 reglas para una casa sólida',
    s4_r1h: 'Los muros largos soportan cargas', s4_r1t: 'Los muros paralelos a la cumbrera soportan el peso.',
    s4_r2h: 'Mín. 1,8 m de arriostramiento por 6 m', s4_r2t: 'Los paneles sólidos evitan el vuelco lateral.',
    s4_r3h: 'Contratar un ingeniero estructural', s4_r3t: 'Obligatorio para 2 plantas o formas complejas.',
    s4_dd: '▶ Muros interiores y plantas complejas',
    s4_ddb: 'Los muros interiores <strong>no necesitan ser estructurales</strong> – solo los muros largos soportan cargas. Esto da máxima flexibilidad en la planta.<br><br>Para cualquier edificio habitable, un <strong>ingeniero estructural autorizado</strong> debe revisar y sellar el proyecto.',

    s5_lbl: 'CUBIERTA Y APERTURAS', s5_ttl: 'Elige cubierta y ventanas',
    s5_r1o: '🔲', s5_r1t: 'Cubierta plana (0°)', s5_r1s: 'Moderno · Cubierta verde posible · Impermeabilización compleja',
    s5_r2o: '📐', s5_r2t: 'Ligera pendiente (10°)', s5_r2s: 'Buen drenaje · Claraboyas DF1200 posibles',
    s5_r3o: '🏠', s5_r3t: 'Cubierta a dos aguas (42°) ✦', s5_r3s: 'Óptimo para nieve/lluvia · Espacio bajo cubierta',
    s5_dd: '▶ Todos los tipos de apertura',
    s5_ddb: '<strong>Ventanas:</strong> XL1 · XL2 · XL3 · XL4<br><br><strong>Puertas:</strong><br>T1200 – puerta estándar 1,2 m<br>T2400 – puerta corredera de cristal 2,4 m<br><br><strong>Claraboyas:</strong><br>DF1200 – solo para pendiente ≥ 10°<br><br>⚠️ Las aperturas reducen el arriostramiento.',

    s6_lbl: 'CIMIENTOS', s6_ttl: 'Anclado al suelo',
    s6_r1o: '🔩', s6_r1t: 'Pilotes atornillados ✦', s6_r1s: '−81% CO₂ · 1–2 días · Reversible',
    s6_r2o: '🏗️', s6_r2t: 'Zapata de hormigón', s6_r2s: 'Clásico · Para suelos difíciles',
    s6_dd: '▶ Instalaciones, impermeabilización y VCL',
    s6_ddb: '<strong>Reglas clave:</strong><br>• <strong>Mín. 150 mm</strong> entre la viga solera y el suelo<br>• Barrera de humedad entre cimientos y madera<br><br><strong>Hermeticidad:</strong><br>• Membrana VCL en el interior<br>• Objetivo ≤ 1,5 ACH en prueba de presurización<br>• Zona de instalaciones: 32 mm (muro) / 70 mm (techo)',

    s7_lbl: 'EL CONFIGURADOR', s7_ttl: '5 paneles. Tu casa.',
    s7_p1n: 'CONFIG', s7_p1d: 'Sistema, luz, plantas, longitud, cubierta',
    s7_p2n: 'APERTURAS', s7_p2d: 'Colocar ventanas, puertas y claraboyas',
    s7_p3n: 'RESUMEN', s7_p3d: 'Superficie, lista de materiales y costes',
    s7_p4n: 'MODELOS', s7_p4d: 'Plantillas de casas listas como punto de partida',
    s7_p5n: 'Asistente de ayuda', s7_p5d: 'Preguntas sobre WikiHouse y el configurador',

    s8_ttl: '¡Ya conoces los fundamentos!',
    s8_sub: 'Ahora puedes ensamblar tu casa interactivamente. Pruébalo – el asistente está aquí para cualquier pregunta.',

    skip: 'Salir', next: 'Siguiente', next_try: 'Probar ahora →',
    try_sub: 'Pruébalo tú', try_done: 'Abrir configurador →',
    try_bub0: '¡Vamos! Elige un ancho.',
    trys1h: 'Paso 1/4 · Ancho', trys1m: 'Toca un ancho y mira crecer la casa.',
    trys1o1: 'Estrecho · S', trys1o2: 'Medio · M', trys1o3: 'Ancho · L',
    trys2h: 'Paso 2/4 · Plantas', trys2m: '¿Cuántas plantas?',
    trys2o1: '1 planta', trys2o2: '2 plantas',
    trys3h: 'Paso 3/4 · Cubierta', trys3m: 'Elige la cubierta.',
    trys3o1: 'Dos aguas', trys3o2: 'Plana',
    trys4h: 'Paso 4/4 · Ventana', trys4m: 'Último paso — añade una ventana.',
    trys4o1: '+ Ventana',
    try_final: '🎉 ¡Perfecto! Tu casa está configurada. ¡Abre ahora el configurador completo!',

    aide_hi: '¡Hola! 👋 Soy el <strong>asistente SnapHouse</strong>. Respondo todas las preguntas sobre el sistema WikiHouse y el configurador SnapHouse.<br><br>¿Qué quieres saber?',
    aide_ph: 'Pregunta sobre WikiHouse …',
    aide_none: 'Hmm, no tengo una respuesta específica para eso. Prueba: <em>Skylark 250</em>, <em>coste</em>, <em>cimientos</em> o escríbenos: <strong>info@snaphouse.de</strong>',
    chip1: '¿Qué es WikiHouse?', chip2: 'Skylark 200 vs 250',
    chip3: '¿Cómo funciona la cuadrícula?', chip4: '¿Cuánto cuesta?',
    chip5: 'Panel CONFIG', chip6: '¿Cómo pedir?'
  }
};

function _SHL_T(k) {
  var c = (window.SHO_LANG && window.SHO_LANG.code) || 'de';
  var p = _SHL_STR[c] || _SHL_STR.en;
  return (p && p[k] !== undefined ? p[k] : (_SHL_STR.en && _SHL_STR.en[k] !== undefined ? _SHL_STR.en[k] : k));
}

// ── CSS einmalig injizieren ─────────────────────────────────────────────────
function _SHL_injectCSS() {
  if (document.getElementById('sh-lehrfilm-css')) return;
  var s = document.createElement('style');
  s.id = 'sh-lehrfilm-css';
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Inter:wght@400;500;600&display=swap');

#sh-mode-overlay, #sh-lehrfilm-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  z-index: 99999; background: #fff;
  display: flex; flex-direction: column;
  font-family: 'Inter', system-ui, sans-serif;
  color: #1a1a1a; overflow: hidden;
  -webkit-font-smoothing: antialiased;
}
#sh-mode-overlay { align-items: center; justify-content: center; padding: 32px 28px; }
.shl-mlogo { font-size:16px; letter-spacing:-0.3px; margin-bottom:36px; text-align:center; }
.shl-mlogo .snap { font-weight:500; color:#1a1a1a; }
.shl-mlogo .house { font-weight:700; color:#2D5016; font-family:'Playfair Display',serif; }
.shl-mq { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; line-height:1.25; color:#1a1a1a; text-align:center; margin-bottom:8px; }
.shl-msub { font-size:13px; color:#666; text-align:center; line-height:1.5; margin-bottom:32px; max-width:280px; }
.shl-mcards { display:flex; flex-direction:column; gap:12px; width:100%; max-width:340px; }
.shl-mcard { border:1.5px solid #E0E0DC; border-radius:8px; padding:18px 20px; cursor:pointer; transition:all 0.15s; text-align:left; background:#fff; }
.shl-mcard:hover { border-color:#2D5016; }
.shl-mcard.ft { border-color:#2D5016; background:#EDF2E8; }
.shl-mcard-t { font-size:16px; font-weight:600; color:#1a1a1a; margin-bottom:4px; }
.shl-mcard.ft .shl-mcard-t { color:#2D5016; }
.shl-mcard-s { font-size:13px; color:#666; line-height:1.4; }
.shl-badge { display:inline-block; font-size:10px; font-weight:600; letter-spacing:1.5px; text-transform:uppercase; background:#2D5016; color:#fff; padding:3px 8px; border-radius:20px; margin-bottom:8px; }

/* ── LEHRFILM ── */
#sh-lehrfilm-overlay { max-width:480px; margin:0 auto; }
.shl-pbar { height:2px; background:#F0F0EE; flex-shrink:0; }
.shl-pfill { height:100%; background:#2D5016; transition:width 0.4s ease; width:0%; }
.shl-top { display:flex; align-items:center; padding:11px 16px 9px; border-bottom:1px solid #E0E0DC; flex-shrink:0; gap:8px; }
.shl-logo { font-size:14px; letter-spacing:-0.3px; flex:1; }
.shl-logo .snap { font-weight:500; }
.shl-logo .house { font-weight:700; color:#2D5016; font-family:'Playfair Display',serif; }
.shl-step-badge { font-size:11px; color:#888; white-space:nowrap; }
.shl-navbtn { background:none; border:1px solid #E0E0DC; border-radius:6px; padding:4px 9px; font-size:13px; cursor:pointer; color:#888; transition:all 0.15s; font-family:'Inter',sans-serif; line-height:1.4; flex-shrink:0; }
.shl-navbtn:hover { border-color:#2D5016; color:#2D5016; }
.shl-navbtn.restart { font-size:14px; }
.shl-skip { font-size:11px; color:#888; padding:4px 9px; border:1px solid #E0E0DC; border-radius:6px; background:none; cursor:pointer; transition:all 0.15s; font-family:'Inter',sans-serif; flex-shrink:0; }
.shl-skip:hover { border-color:#C0392B; color:#C0392B; }
.shl-closebtn { background:none; border:1px solid #E0E0DC; border-radius:6px; padding:4px 9px; font-size:15px; cursor:pointer; color:#AAA; transition:all 0.15s; line-height:1.4; flex-shrink:0; }
.shl-closebtn:hover { border-color:#C0392B; color:#C0392B; background:#FFF5F5; }

.shl-slides { flex:1; position:relative; overflow:hidden; }
.shl-slide { position:absolute; top:0; left:0; right:0; bottom:0; display:flex; flex-direction:column; opacity:0; transform:translateX(28px); transition:opacity .35s cubic-bezier(.4,0,.2,1),transform .35s cubic-bezier(.4,0,.2,1); pointer-events:none; overflow:hidden; }
.shl-slide.active { opacity:1; transform:translateX(0); pointer-events:all; }
.shl-slide.exit   { opacity:0; transform:translateX(-28px); }

.shl-hero { justify-content:center; padding:30px 28px; }
.shl-eyebrow { font-size:10px; font-weight:600; letter-spacing:2px; text-transform:uppercase; color:#2D5016; margin-bottom:18px; }
.shl-h1 { font-family:'Playfair Display',serif; font-size:36px; font-weight:700; line-height:1.1; margin-bottom:4px; color:#1a1a1a; }
.shl-h1i { font-family:'Playfair Display',serif; font-size:36px; font-weight:700; font-style:italic; line-height:1.1; color:#2D5016; margin-bottom:20px; }
.shl-body { font-size:14px; line-height:1.7; color:#444; margin-bottom:24px; }
.shl-tags { display:flex; gap:8px; flex-wrap:wrap; }
.shl-tag { font-size:11px; font-weight:500; background:#EDF2E8; color:#2D5016; padding:5px 12px; border-radius:20px; }

.shl-imgslide .shl-imgarea { flex-shrink:0; height:46%; background:#FAFAF8; display:flex; align-items:center; justify-content:center; overflow:hidden; border-bottom:1px solid #E0E0DC; }
.shl-imgslide .shl-imgarea svg { width:100%; height:100%; object-fit:contain; }
.shl-imgslide .shl-textarea { padding:16px 22px; flex:1; overflow:auto; }
.shl-label { font-size:10px; font-weight:600; letter-spacing:1.8px; text-transform:uppercase; color:#2D5016; margin-bottom:7px; }
.shl-title { font-family:'Playfair Display',serif; font-size:20px; font-weight:700; line-height:1.25; color:#1a1a1a; margin-bottom:9px; }
.shl-text  { font-size:13px; line-height:1.65; color:#444; }

.shl-gslide { padding:22px 22px 0; justify-content:flex-start; overflow:auto; }
.shl-gslide .shl-title { margin-bottom:14px; }
.shl-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px; }
.shl-card { background:#EDF2E8; border-radius:8px; padding:14px; }
.shl-card.d { background:#2D5016; }
.shl-card.g { background:#F5F5F3; border:1px solid #E0E0DC; }
.shl-cn { font-size:20px; font-weight:700; color:#2D5016; margin-bottom:4px; }
.shl-card.d .shl-cn { color:#fff; }
.shl-card.g .shl-cn { color:#1a1a1a; }
.shl-cl { font-size:11px; color:#555; line-height:1.5; }
.shl-card.d .shl-cl { color:#B8D9A0; }

.shl-steps { display:flex; flex-direction:column; gap:10px; }
.shl-step  { display:flex; gap:10px; align-items:flex-start; }
.shl-snum  { width:22px; height:22px; border-radius:50%; background:#2D5016; color:#fff; font-size:11px; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:1px; }
.shl-stext { font-size:13px; line-height:1.5; color:#333; }
.shl-stext strong { display:block; font-size:13px; color:#1a1a1a; margin-bottom:2px; }

.shl-rcards { display:flex; flex-direction:column; gap:8px; margin-bottom:10px; }
.shl-rcard  { display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:8px; background:#F5F5F3; border:1px solid #E0E0DC; }
.shl-rcard.hl { background:#EDF2E8; border-color:#2D5016; }
.shl-rico   { width:30px; height:30px; border-radius:6px; background:#2D5016; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0; color:#fff; }
.shl-rt     { font-size:13px; font-weight:600; color:#1a1a1a; }
.shl-rs     { font-size:11.5px; color:#666; margin-top:1px; }

.shl-panels { display:flex; flex-direction:column; gap:6px; }
.shl-prow   { display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:7px; border:1px solid #E0E0DC; cursor:default; }
.shl-pico   { width:28px; height:28px; border-radius:6px; background:#F5F5F3; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0; }
.shl-pname  { font-size:12px; font-weight:700; color:#1a1a1a; }
.shl-pdesc  { font-size:11px; color:#666; }

.shl-ctaslide { align-items:center; justify-content:center; padding:40px 28px; text-align:center; }
.shl-check  { width:58px; height:58px; border-radius:50%; background:#2D5016; display:flex; align-items:center; justify-content:center; margin:0 auto 20px; }
.shl-ctah   { font-family:'Playfair Display',Georgia,serif; font-size:26px; font-weight:700; line-height:1.2; margin-bottom:12px; }
.shl-ctab   { font-size:14px; line-height:1.7; color:#444; max-width:280px; margin:0 auto 20px; }

/* Dropdown */
.shl-dd { padding:8px 22px; flex-shrink:0; border-top:1px solid #F0F0EE; }
.shl-ddt { background:none; border:none; font-size:12px; color:#2D5016; cursor:pointer; padding:6px 0; font-family:'Inter',sans-serif; font-weight:500; display:flex; align-items:center; gap:5px; }
.shl-dda { transition:transform .2s; display:inline-block; font-size:10px; }
.shl-ddt.open .shl-dda { transform:rotate(90deg); }
.shl-ddb { font-size:11.5px; line-height:1.65; color:#444; max-height:0; overflow:hidden; transition:max-height .3s ease; }
.shl-ddb.open { max-height:300px; }

/* BOTTOM NAV */
.shl-bottom { padding:10px 20px 14px; flex-shrink:0; border-top:1px solid #E0E0DC; background:#fff; }
.shl-dots   { display:flex; justify-content:center; gap:5px; margin-bottom:10px; }
.shl-dot    { width:6px; height:6px; border-radius:50%; background:#DDD; cursor:pointer; transition:all .3s; }
.shl-dot.active { background:#2D5016; transform:scale(1.5); }
.shl-dot.done   { background:#2D5016; opacity:0.4; }
.shl-btnrow { display:flex; gap:8px; }
.shl-back  { background:none; border:1px solid #E0E0DC; border-radius:6px; padding:12px 15px; font-size:16px; cursor:pointer; color:#888; transition:all .15s; flex-shrink:0; }
.shl-back:hover { border-color:#999; color:#1a1a1a; }
.shl-next  { flex:1; background:#2D5016; color:#fff; border:none; border-radius:6px; padding:13px; font-size:14px; font-weight:600; cursor:pointer; font-family:'Inter',sans-serif; transition:background .15s; }
.shl-next:hover { background:#3D6B1E; }

/* GUIDED TRY */
.shl-try    { display:none; flex-direction:column; height:100%; }
.shl-try.on { display:flex; }
.shl-trtop  { padding:12px 20px 9px; border-bottom:1px solid #E0E0DC; flex-shrink:0; }
.shl-trsub  { font-size:11px; color:#888; margin-bottom:2px; }
.shl-trh    { font-size:15px; font-weight:600; }
.shl-trsegs { display:flex; flex-shrink:0; }
.shl-trseg  { flex:1; height:3px; background:#EEE; transition:background .3s; }
.shl-trseg.done   { background:#2D5016; }
.shl-trseg.active { background:#1a1a1a; }
.shl-trcanvas { flex:1; display:flex; align-items:center; justify-content:center; background:#FAFAF8; min-height:0; overflow:hidden; }
.shl-trcoach  { padding:10px 18px 12px; border-top:1px solid #E0E0DC; flex-shrink:0; }
.shl-trbub  { background:#2D5016; color:#fff; border-radius:8px; padding:10px 14px; font-size:13px; line-height:1.5; margin-bottom:10px; position:relative; font-weight:500; }
.shl-trbub::before { content:''; position:absolute; top:-6px; left:16px; border:5px solid transparent; border-bottom-color:#2D5016; }
.shl-tropts { display:flex; gap:8px; flex-wrap:wrap; }
.shl-tropt  { background:#fff; border:1.5px solid #E0E0DC; border-radius:6px; padding:8px 14px; font-size:13px; font-weight:500; cursor:pointer; transition:all .15s; font-family:'Inter',sans-serif; }
.shl-tropt:hover  { border-color:#2D5016; color:#2D5016; }
.shl-tropt.pulse  { border-color:#2D5016; animation:shlP 1.4s infinite; }
@keyframes shlP { 0%,100%{box-shadow:0 0 0 0 rgba(45,80,22,.4)}50%{box-shadow:0 0 0 8px rgba(45,80,22,0)} }
.shl-trdone { width:100%; background:#2D5016; color:#fff; border:none; border-radius:6px; padding:13px; font-size:14px; font-weight:600; cursor:pointer; display:none; margin-top:10px; font-family:'Inter',sans-serif; }

/* AIDE */
#sh-aide-overlay { background:#fff; }
.shA-top   { display:flex; align-items:center; padding:14px 20px; border-bottom:1px solid #E0E0DC; flex-shrink:0; }
.shA-logo  { font-size:14px; flex:1; }
.shA-logo .snap  { font-weight:500; }
.shA-logo .house { font-weight:700; color:#2D5016; font-family:'Playfair Display',Georgia,serif; }
.shA-badge { margin-left:6px; font-size:9px; font-weight:700; letter-spacing:1px; text-transform:uppercase; background:#EDF2E8; color:#2D5016; padding:2px 6px; border-radius:10px; }
.shA-close { background:none; border:none; font-size:22px; cursor:pointer; color:#AAA; padding:0 4px; transition:color .15s; }
.shA-close:hover { color:#1a1a1a; }
.shA-msgs  { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:10px; }
.shA-bot   { background:#EDF2E8; border-radius:2px 10px 10px 10px; padding:11px 13px; font-size:13px; line-height:1.65; color:#1a1a1a; max-width:92%; align-self:flex-start; }
.shA-usr   { background:#2D5016; color:#fff; border-radius:10px 10px 2px 10px; padding:9px 13px; font-size:13px; line-height:1.5; max-width:80%; align-self:flex-end; }
.shA-chips { padding:0 16px 10px; display:flex; flex-wrap:wrap; gap:6px; flex-shrink:0; }
.shA-chip  { background:#F5F5F3; border:1px solid #E0E0DC; border-radius:20px; padding:5px 11px; font-size:11.5px; font-weight:500; color:#444; cursor:pointer; transition:all .15s; white-space:nowrap; }
.shA-chip:hover { border-color:#2D5016; color:#2D5016; background:#EDF2E8; }
.shA-inrow { display:flex; gap:8px; padding:10px 14px 14px; border-top:1px solid #E0E0DC; flex-shrink:0; }
.shA-in    { flex:1; border:1.5px solid #E0E0DC; border-radius:8px; padding:9px 13px; font-size:13px; font-family:'Inter',sans-serif; outline:none; transition:border-color .15s; }
.shA-in:focus { border-color:#2D5016; }
.shA-send  { background:#2D5016; color:#fff; border:none; border-radius:8px; width:40px; flex-shrink:0; cursor:pointer; font-size:16px; transition:background .15s; }
.shA-send:hover { background:#3D6B1E; }
.shA-typing { display:flex; align-items:center; gap:4px; padding:8px 12px; background:#EDF2E8; border-radius:2px 10px 10px 10px; align-self:flex-start; }
.shA-typing span { width:6px; height:6px; background:#2D5016; border-radius:50%; animation:tDot 1.2s infinite; }
.shA-typing span:nth-child(2){animation-delay:.2s}
.shA-typing span:nth-child(3){animation-delay:.4s}
@keyframes tDot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}
`;
  document.head.appendChild(s);
}

// ── MODUSWAHL ─────────────────────────────────────────────────────────────────
window.SH_showModeSelector = function(onEin, onDirekt) {
  _SHL_injectCSS();
  var wrap = document.getElementById('preview-wrap') || document.body;
  var old = document.getElementById('sh-mode-overlay');
  if (old) old.parentNode.removeChild(old);
  var el = document.createElement('div');
  el.id = 'sh-mode-overlay';
  el.innerHTML =
    '<div class="shl-mlogo"><span class="snap">Snap</span><span class="house">House</span></div>' +
    '<div class="shl-mq">' + _SHL_T('mode_q') + '</div>' +
    '<div class="shl-msub">' + _SHL_T('mode_sub') + '</div>' +
    '<div class="shl-mcards">' +
      '<button class="shl-mcard ft" id="shl-btn-ein">' +
        '<div class="shl-badge">' + _SHL_T('mode_badge') + '</div>' +
        '<div class="shl-mcard-t">' + _SHL_T('mode_intro_t') + '</div>' +
        '<div class="shl-mcard-s">' + _SHL_T('mode_intro_s') + '</div>' +
      '</button>' +
      '<button class="shl-mcard" id="shl-btn-dir">' +
        '<div class="shl-mcard-t">' + _SHL_T('mode_direct_t') + '</div>' +
        '<div class="shl-mcard-s">' + _SHL_T('mode_direct_s') + '</div>' +
      '</button>' +
      '<button class="shl-mcard" id="shl-btn-aide">' +
        '<div class="shl-mcard-t">' + _SHL_T('mode_aide_t') + '</div>' +
        '<div class="shl-mcard-s">' + _SHL_T('mode_aide_s') + '</div>' +
      '</button>' +
    '</div>';
  wrap.appendChild(el);
  document.getElementById('shl-btn-ein').onclick = function() {
    el.parentNode.removeChild(el);
    if (typeof onEin === 'function') onEin();
  };
  document.getElementById('shl-btn-dir').onclick = function() {
    el.parentNode.removeChild(el);
    sessionStorage.setItem('sh_lehrfilm_done', '1');
    if (typeof onDirekt === 'function') onDirekt();
  };
  document.getElementById('shl-btn-aide').onclick = function() {
    el.parentNode.removeChild(el);
    SH_showAide(function() { SH_showModeSelector(onEin, onDirekt); });
  };
};

// ── LEHRFILM ──────────────────────────────────────────────────────────────────
window.SH_showLehrfilm = function(onDone) {
  _SHL_injectCSS();
  var wrap = document.getElementById('preview-wrap') || document.body;
  var old = document.getElementById('sh-lehrfilm-overlay');
  if (old) old.parentNode.removeChild(old);
  var el = document.createElement('div');
  el.id = 'sh-lehrfilm-overlay';

  function dd(btn, body) {
    return '<div class="shl-dd">' +
      '<button class="shl-ddt" onclick="(function(b){b.classList.toggle(\'open\');b.nextElementSibling.classList.toggle(\'open\')})(this)">' +
        '<span class="shl-dda">▶</span> ' + btn +
      '</button>' +
      '<div class="shl-ddb">' + body + '</div>' +
    '</div>';
  }
  function rc(icon, title, sub, hl) {
    return '<div class="shl-rcard' + (hl ? ' hl' : '') + '">' +
      '<div class="shl-rico"' + (hl ? ' style="background:#1a4010"' : '') + '>' + icon + '</div>' +
      '<div><div class="shl-rt"' + (hl ? ' style="color:#2D5016"' : '') + '>' + title + '</div>' +
      '<div class="shl-rs">' + sub + '</div></div></div>';
  }

  var slides = [
    // SLIDE 0: HERO
    '<div class="shl-slide shl-hero" id="shl-s0">' +
      '<div class="shl-eyebrow">' + _SHL_T('s0_eye') + '</div>' +
      '<div class="shl-h1">' + _SHL_T('s0_h1') + '</div>' +
      '<div class="shl-h1i">' + _SHL_T('s0_h1i') + '</div>' +
      '<div class="shl-body">' + _SHL_T('s0_body') + '</div>' +
      '<div class="shl-tags">' +
        '<span class="shl-tag">' + _SHL_T('s0_t1') + '</span>' +
        '<span class="shl-tag">' + _SHL_T('s0_t2') + '</span>' +
        '<span class="shl-tag">' + _SHL_T('s0_t3') + '</span>' +
        '<span class="shl-tag">' + _SHL_T('s0_t4') + '</span>' +
      '</div>' +
    '</div>',

    // SLIDE 1: KASSETTEN
    '<div class="shl-slide shl-imgslide" id="shl-s1">' +
      '<div class="shl-imgarea">' + _SVG_CASSETTE + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s1_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s1_ttl') + '</div>' +
        '<div class="shl-text">'  + _SHL_T('s1_txt') + '</div>' +
      '</div>' +
      dd(_SHL_T('s1_dd'), _SHL_T('s1_ddb')) +
    '</div>',

    // SLIDE 2: SKYLARK 200 vs 250
    '<div class="shl-slide shl-gslide" id="shl-s2">' +
      '<div class="shl-label">' + _SHL_T('s2_lbl') + '</div>' +
      '<div class="shl-title">' + _SHL_T('s2_ttl') + '</div>' +
      '<div class="shl-grid2">' +
        '<div class="shl-card"><div class="shl-cn">' + _SHL_T('s2_c1n') + '</div><div class="shl-cl">' + _SHL_T('s2_c1l') + '</div></div>' +
        '<div class="shl-card d"><div class="shl-cn">' + _SHL_T('s2_c2n') + '</div><div class="shl-cl">' + _SHL_T('s2_c2l') + '</div></div>' +
      '</div>' +
      '<div class="shl-grid2" style="margin-bottom:0">' +
        '<div class="shl-card g"><div class="shl-cn" style="font-size:16px">' + _SHL_T('s2_c3n') + '</div><div class="shl-cl">' + _SHL_T('s2_c3l') + '</div></div>' +
        '<div class="shl-card g"><div class="shl-cn" style="font-size:16px">' + _SHL_T('s2_c4n') + '</div><div class="shl-cl">' + _SHL_T('s2_c4l') + '</div></div>' +
      '</div>' +
      dd(_SHL_T('s2_dd'), _SHL_T('s2_ddb')) +
    '</div>',

    // SLIDE 3: RASTER
    '<div class="shl-slide shl-imgslide" id="shl-s3">' +
      '<div class="shl-imgarea">' + _SVG_RASTER + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s3_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s3_ttl') + '</div>' +
        '<div class="shl-text">'  + _SHL_T('s3_txt') + '</div>' +
      '</div>' +
      dd(_SHL_T('s3_dd'), _SHL_T('s3_ddb')) +
    '</div>',

    // SLIDE 4: TRAGWERK
    '<div class="shl-slide shl-imgslide" id="shl-s4">' +
      '<div class="shl-imgarea">' + _SVG_STATIK + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s4_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s4_ttl') + '</div>' +
        '<div class="shl-steps">' +
          '<div class="shl-step"><div class="shl-snum">1</div><div class="shl-stext"><strong>' + _SHL_T('s4_r1h') + '</strong>' + _SHL_T('s4_r1t') + '</div></div>' +
          '<div class="shl-step"><div class="shl-snum">2</div><div class="shl-stext"><strong>' + _SHL_T('s4_r2h') + '</strong>' + _SHL_T('s4_r2t') + '</div></div>' +
          '<div class="shl-step"><div class="shl-snum">3</div><div class="shl-stext"><strong>' + _SHL_T('s4_r3h') + '</strong>' + _SHL_T('s4_r3t') + '</div></div>' +
        '</div>' +
      '</div>' +
      dd(_SHL_T('s4_dd'), _SHL_T('s4_ddb')) +
    '</div>',

    // SLIDE 5: DACH
    '<div class="shl-slide shl-imgslide" id="shl-s5">' +
      '<div class="shl-imgarea">' + _SVG_DACH + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s5_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s5_ttl') + '</div>' +
        '<div class="shl-rcards">' +
          rc(_SHL_T('s5_r1o'), _SHL_T('s5_r1t'), _SHL_T('s5_r1s'), false) +
          rc(_SHL_T('s5_r2o'), _SHL_T('s5_r2t'), _SHL_T('s5_r2s'), false) +
          rc(_SHL_T('s5_r3o'), _SHL_T('s5_r3t'), _SHL_T('s5_r3s'), true) +
        '</div>' +
      '</div>' +
      dd(_SHL_T('s5_dd'), _SHL_T('s5_ddb')) +
    '</div>',

    // SLIDE 6: FUNDAMENT
    '<div class="shl-slide shl-imgslide" id="shl-s6">' +
      '<div class="shl-imgarea">' + _SVG_FUNDAMENT + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s6_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s6_ttl') + '</div>' +
        '<div class="shl-rcards" style="margin-bottom:0">' +
          rc(_SHL_T('s6_r1o'), _SHL_T('s6_r1t'), _SHL_T('s6_r1s'), true) +
          rc(_SHL_T('s6_r2o'), _SHL_T('s6_r2t'), _SHL_T('s6_r2s'), false) +
        '</div>' +
      '</div>' +
      dd(_SHL_T('s6_dd'), _SHL_T('s6_ddb')) +
    '</div>',

    // SLIDE 7: KONFIGURATOR
    '<div class="shl-slide shl-imgslide" id="shl-s7">' +
      '<div class="shl-imgarea">' + _SVG_KONFIGURATOR + '</div>' +
      '<div class="shl-textarea">' +
        '<div class="shl-label">' + _SHL_T('s7_lbl') + '</div>' +
        '<div class="shl-title">' + _SHL_T('s7_ttl') + '</div>' +
        '<div class="shl-panels">' +
          '<div class="shl-prow"><div class="shl-pico">⚙️</div><div><div class="shl-pname">' + _SHL_T('s7_p1n') + '</div><div class="shl-pdesc">' + _SHL_T('s7_p1d') + '</div></div></div>' +
          '<div class="shl-prow"><div class="shl-pico">🪟</div><div><div class="shl-pname">' + _SHL_T('s7_p2n') + '</div><div class="shl-pdesc">' + _SHL_T('s7_p2d') + '</div></div></div>' +
          '<div class="shl-prow"><div class="shl-pico">📊</div><div><div class="shl-pname">' + _SHL_T('s7_p3n') + '</div><div class="shl-pdesc">' + _SHL_T('s7_p3d') + '</div></div></div>' +
          '<div class="shl-prow"><div class="shl-pico">🏠</div><div><div class="shl-pname">' + _SHL_T('s7_p4n') + '</div><div class="shl-pdesc">' + _SHL_T('s7_p4d') + '</div></div></div>' +
          '<div class="shl-prow" onclick="SH_hideLehrfilm();SH_showAide();" style="border-color:#2D5016;background:#EDF2E8;cursor:pointer">' +
            '<div class="shl-pico" style="background:#2D5016;font-size:16px">💬</div>' +
            '<div><div class="shl-pname" style="color:#2D5016">' + _SHL_T('s7_p5n') + '</div><div class="shl-pdesc">' + _SHL_T('s7_p5d') + '</div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>',

    // SLIDE 8: CTA
    '<div class="shl-slide shl-ctaslide" id="shl-s8">' +
      '<div class="shl-check"><svg width="28" height="28" viewBox="0 0 28 28" fill="none"><polyline points="5,14 11,20 23,8" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="shl-ctah">' + _SHL_T('s8_ttl') + '</div>' +
      '<div class="shl-ctab">' + _SHL_T('s8_sub') + '</div>' +
    '</div>'
  ];

  el.innerHTML =
    '<div class="shl-pbar"><div class="shl-pfill" id="shl-pf"></div></div>' +
    '<div class="shl-top">' +
      '<div class="shl-logo"><span class="snap">Snap</span><span class="house">House</span></div>' +
      '<span class="shl-step-badge" id="shl-sb"></span>' +
      '<button class="shl-navbtn restart" id="shl-restart" title="' + _SHL_T('restart_title') + '">' + _SHL_T('restart') + '</button>' +
      '<button class="shl-skip" id="shl-skip">' + _SHL_T('skip') + '</button>' +
      '<button class="shl-closebtn" id="shl-close" title="' + _SHL_T('close_title') + '">' + _SHL_T('close') + '</button>' +
    '</div>' +
    '<div class="shl-slides" id="shl-slides">' + slides.join('') + '</div>' +
    '<div class="shl-try" id="shl-try">' +
      '<div class="shl-trtop">' +
        '<div class="shl-trsub">' + _SHL_T('try_sub') + '</div>' +
        '<div class="shl-trh" id="shl-trh"></div>' +
      '</div>' +
      '<div class="shl-trsegs" id="shl-trsegs">' +
        '<div class="shl-trseg active" id="shl-ts0"></div>' +
        '<div class="shl-trseg" id="shl-ts1"></div>' +
        '<div class="shl-trseg" id="shl-ts2"></div>' +
        '<div class="shl-trseg" id="shl-ts3"></div>' +
      '</div>' +
      '<div class="shl-trcanvas" id="shl-trcanvas">' +
        '<svg id="shl-tsvg" viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg" style="max-height:200px;transition:all .4s ease">' +
          '<line id="shl-gr" x1="30" y1="210" x2="270" y2="210" stroke="#C8A84B" stroke-width="2"/>' +
          '<rect id="shl-wl" x="76" y="130" width="148" height="80" fill="#D9C9A3" stroke="#B8A478" stroke-width="1.5"/>' +
          '<polygon id="shl-rf" points="68,130 232,130 232,126 68,126" fill="#2D5016"/>' +
          '<line id="shl-c1" x1="76" y1="130" x2="76" y2="212" stroke="#B8A478" stroke-width="1" opacity=".4"/>' +
          '<line id="shl-c2" x1="150" y1="130" x2="150" y2="212" stroke="#B8A478" stroke-width="1" opacity=".4"/>' +
          '<line id="shl-c3" x1="224" y1="130" x2="224" y2="212" stroke="#B8A478" stroke-width="1" opacity=".4"/>' +
          '<rect id="shl-dr" x="131" y="168" width="38" height="42" rx="1" fill="#EDF2E8" stroke="#2D5016" stroke-width="1.2"/>' +
          '<rect id="shl-w1" x="85" y="145" width="32" height="24" rx="1" fill="#B8D8F8" stroke="#2D5016" stroke-width="1" opacity="0"/>' +
          '<rect id="shl-w2" x="183" y="145" width="32" height="24" rx="1" fill="#B8D8F8" stroke="#2D5016" stroke-width="1" opacity="0"/>' +
          '<line id="shl-fl2" x1="76" y1="130" x2="224" y2="130" stroke="#B8A478" stroke-width="1" opacity="0" stroke-dasharray="4 3"/>' +
        '</svg>' +
      '</div>' +
      '<div class="shl-trcoach">' +
        '<div class="shl-trbub" id="shl-trbub"></div>' +
        '<div class="shl-tropts" id="shl-tropts"></div>' +
        '<button class="shl-trdone" id="shl-trdone">' + _SHL_T('try_done') + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="shl-bottom" id="shl-bottom">' +
      '<div class="shl-dots" id="shl-dots"></div>' +
      '<div class="shl-btnrow">' +
        '<button class="shl-back" id="shl-back">' + _SHL_T('back') + '</button>' +
        '<button class="shl-next" id="shl-next"></button>' +
      '</div>' +
    '</div>';

  wrap.appendChild(el);

  // ── Navigation ──
  var cur = 0, N = 9;
  var slideEls = el.querySelectorAll('.shl-slide');
  var dotsEl   = el.querySelector('#shl-dots');
  var pfill    = el.querySelector('#shl-pf');
  var sbEl     = el.querySelector('#shl-sb');
  var nextBtn  = el.querySelector('#shl-next');
  var backBtn  = el.querySelector('#shl-back');

  for (var i = 0; i < N; i++) {
    var d = document.createElement('div');
    d.className = 'shl-dot';
    d.dataset.i = i;
    d.addEventListener('click', (function(idx){ return function(){ goSlide(idx); }; })(i));
    dotsEl.appendChild(d);
  }

  function updNav() {
    pfill.style.width = Math.round(((cur + 1) / N) * 100) + '%';
    sbEl.textContent = (cur + 1) + ' ' + _SHL_T('step_of') + ' ' + N;
    dotsEl.querySelectorAll('.shl-dot').forEach(function(d, i) {
      d.className = 'shl-dot' + (i === cur ? ' active' : (i < cur ? ' done' : ''));
    });
    backBtn.style.display = cur > 0 ? 'inline-flex' : 'none';
    nextBtn.textContent = cur === N - 1 ? _SHL_T('next_last') : (cur === 0 ? _SHL_T('next_go') : _SHL_T('next_mid'));
  }

  function goSlide(idx) {
    if (idx < 0 || idx >= N) return;
    var prev = slideEls[cur];
    prev.classList.remove('active');
    prev.classList.add('exit');
    setTimeout(function() { prev.classList.remove('exit'); }, 360);
    cur = idx;
    slideEls[cur].classList.add('active');
    updNav();
  }

  slideEls[0].classList.add('active');
  updNav();

  nextBtn.addEventListener('click', function() {
    if (cur < N - 1) goSlide(cur + 1); else startTry();
  });
  backBtn.addEventListener('click', function() { if (cur > 0) goSlide(cur - 1); });

  // Restart button
  el.querySelector('#shl-restart').addEventListener('click', function() {
    var tryEl = el.querySelector('#shl-try');
    if (tryEl.classList.contains('on')) {
      tryEl.classList.remove('on');
      el.querySelector('#shl-slides').style.display = '';
      el.querySelector('#shl-bottom').style.display = '';
      ts = 0;
    }
    goSlide(0);
  });

  // Skip / Close buttons — both close the overlay
  el.querySelector('#shl-skip').addEventListener('click', function() { doClose(); });
  el.querySelector('#shl-close').addEventListener('click', function() { doClose(); });

  function doClose() {
    window.SH_hideLehrfilm();
    sessionStorage.setItem('sh_lehrfilm_done', '1');
    if (typeof onDone === 'function') onDone();
    if (window.SH_emit) window.SH_emit('lehrfilm:done');
  }

  // Keyboard navigation
  function keyHandler(e) {
    if (e.key === 'Escape' || e.key === 'Esc') { doClose(); }
    else if (e.key === 'Home') {
      e.preventDefault();
      var tryEl = el.querySelector('#shl-try');
      if (tryEl.classList.contains('on')) {
        tryEl.classList.remove('on');
        el.querySelector('#shl-slides').style.display = '';
        el.querySelector('#shl-bottom').style.display = '';
        ts = 0;
      }
      goSlide(0);
    }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      if (cur < N - 1) goSlide(cur + 1);
    }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      if (cur > 0) goSlide(cur - 1);
    }
  }
  document.addEventListener('keydown', keyHandler);
  // Remove keyboard listener when overlay is removed
  var origHide = window.SH_hideLehrfilm;
  var _cleanupKeys = function() { document.removeEventListener('keydown', keyHandler); };
  el.addEventListener('remove', _cleanupKeys);

  // ── Guided Try ──
  var ts = 0;
  var st = { span: 'M', floors: 1, roof: 'saddle', win: false };

  function trySteps() {
    return [
      { h: _SHL_T('trys1h'), m: _SHL_T('trys1m'),
        opts: [{ l: _SHL_T('trys1o1'), v: 'S', p: false }, { l: _SHL_T('trys1o2'), v: 'M', p: true }, { l: _SHL_T('trys1o3'), v: 'L', p: false }],
        act: function(v) { st.span = v; uhv(); } },
      { h: _SHL_T('trys2h'), m: _SHL_T('trys2m'),
        opts: [{ l: _SHL_T('trys2o1'), v: 1, p: true }, { l: _SHL_T('trys2o2'), v: 2, p: false }],
        act: function(v) { st.floors = v; uhv(); } },
      { h: _SHL_T('trys3h'), m: _SHL_T('trys3m'),
        opts: [{ l: '🏠 ' + _SHL_T('trys3o1'), v: 'saddle', p: true }, { l: '🔲 ' + _SHL_T('trys3o2'), v: 'flat', p: false }],
        act: function(v) { st.roof = v; uhv(); } },
      { h: _SHL_T('trys4h'), m: _SHL_T('trys4m'),
        opts: [{ l: _SHL_T('trys4o1'), v: true, p: true }],
        act: function(v) { st.win = true; uhv(); } }
    ];
  }

  function rOpts() {
    var steps = trySteps();
    var step = steps[ts];
    el.querySelector('#shl-trh').textContent = step.h;
    el.querySelector('#shl-trbub').textContent = step.m;
    var optEl = el.querySelector('#shl-tropts');
    optEl.innerHTML = '';
    el.querySelector('#shl-trdone').style.display = 'none';
    step.opts.forEach(function(o) {
      var btn = document.createElement('button');
      btn.className = 'shl-tropt' + (o.p ? ' pulse' : '');
      btn.textContent = o.l;
      btn.addEventListener('click', function() {
        step.act(o.v);
        advTry();
      });
      optEl.appendChild(btn);
    });
  }

  function advTry() {
    var seg = el.querySelector('#shl-ts' + ts);
    if (seg) seg.className = 'shl-trseg done';
    ts++;
    if (ts >= 4) {
      el.querySelector('#shl-trbub').textContent = _SHL_T('try_final');
      el.querySelector('#shl-tropts').innerHTML = '';
      el.querySelector('#shl-trdone').style.display = 'block';
    } else {
      var nseg = el.querySelector('#shl-ts' + ts);
      if (nseg) nseg.className = 'shl-trseg active';
      rOpts();
    }
  }

  function uhv() {
    var wMap = { S: 100, M: 148, L: 182, XL: 210 };
    var w = wMap[st.span] || 148, cx = 150, x = cx - w / 2;
    var bh = st.floors === 2 ? 160 : 80, yt = 210 - bh;
    var ga = function(id) { return el.querySelector('#' + id); };
    var sa = function(el2, attrs) { if (!el2) return; for (var k in attrs) el2.setAttribute(k, attrs[k]); };
    sa(ga('shl-wl'), { x:x, y:yt, width:w, height:bh });
    sa(ga('shl-gr'), { x1:x-8, y1:210, x2:x+w+8, y2:210 });
    sa(ga('shl-c1'), { x1:x, y1:yt, x2:x, y2:212 });
    sa(ga('shl-c2'), { x1:cx, y1:yt, x2:cx, y2:212 });
    sa(ga('shl-c3'), { x1:x+w, y1:yt, x2:x+w, y2:212 });
    sa(ga('shl-dr'), { x:cx-19, y:yt+bh-42, width:38, height:42 });
    ga('shl-w1').setAttribute('opacity', st.win ? '1' : '0');
    ga('shl-w2').setAttribute('opacity', st.win ? '1' : '0');
    sa(ga('shl-w1'), { x:x+8, y:yt+12 });
    sa(ga('shl-w2'), { x:x+w-40, y:yt+12 });
    if (st.floors === 2) { sa(ga('shl-fl2'), { x1:x, y1:yt+80, x2:x+w, y2:yt+80, opacity:'0.6' }); }
    else { ga('shl-fl2').setAttribute('opacity','0'); }
    if (st.roof === 'flat') {
      sa(ga('shl-rf'), { points:(x-8)+','+(yt-4)+' '+(x+w+8)+','+(yt-4)+' '+(x+w+8)+','+yt+' '+(x-8)+','+yt, fill:'#1a1a1a' });
    } else if (st.roof === 'slope') {
      sa(ga('shl-rf'), { points:(x-10)+','+yt+' '+(x+w+10)+','+yt+' '+(x+w+10)+','+(yt-18)+' '+(x-10)+','+(yt-8), fill:'#2D5016' });
    } else {
      sa(ga('shl-rf'), { points:cx+','+(yt-44)+' '+(x-10)+','+yt+' '+(x+w+10)+','+yt, fill:'#2D5016' });
    }
  }

  function startTry() {
    el.querySelector('#shl-slides').style.display = 'none';
    el.querySelector('#shl-bottom').style.display = 'none';
    var tryEl = el.querySelector('#shl-try');
    tryEl.classList.add('on');
    ts = 0; st = { span:'M', floors:1, roof:'saddle', win:false };
    uhv(); rOpts();
  }

  el.querySelector('#shl-trdone').addEventListener('click', function() {
    _cleanupKeys();
    doClose();
  });
};

// ── HIDE ──────────────────────────────────────────────────────────────────────
window.SH_hideLehrfilm = function() {
  ['sh-lehrfilm-overlay','sh-mode-overlay','sh-aide-overlay'].forEach(function(id) {
    var e = document.getElementById(id);
    if (e) {
      e.dispatchEvent(new Event('remove'));
      e.parentNode.removeChild(e);
    }
  });
};

// ── AIDE ASSISTANT ────────────────────────────────────────────────────────────
window.SH_showAide = function(onClose) {
  _SHL_injectCSS();
  var wrap = document.getElementById('preview-wrap') || document.body;
  var old  = document.getElementById('sh-aide-overlay');
  if (old) old.parentNode.removeChild(old);

  var el = document.createElement('div');
  el.id = 'sh-aide-overlay';
  el.innerHTML =
    '<div class="shA-top">' +
      '<div class="shA-logo"><span class="snap">Snap</span><span class="house">House</span><span class="shA-badge">Hilfe</span></div>' +
      '<button class="shA-close" id="shA-close">×</button>' +
    '</div>' +
    '<div class="shA-msgs" id="shA-msgs">' +
      '<div class="shA-bot">' + _SHL_T('aide_hi') + '</div>' +
    '</div>' +
    '<div class="shA-chips" id="shA-chips">' +
      '<button class="shA-chip">' + _SHL_T('chip1') + '</button>' +
      '<button class="shA-chip">' + _SHL_T('chip2') + '</button>' +
      '<button class="shA-chip">' + _SHL_T('chip3') + '</button>' +
      '<button class="shA-chip">' + _SHL_T('chip4') + '</button>' +
      '<button class="shA-chip">' + _SHL_T('chip5') + '</button>' +
      '<button class="shA-chip">' + _SHL_T('chip6') + '</button>' +
    '</div>' +
    '<div class="shA-inrow">' +
      '<input class="shA-in" id="shA-in" type="text" placeholder="' + _SHL_T('aide_ph') + '" autocomplete="off"/>' +
      '<button class="shA-send" id="shA-send">➤</button>' +
    '</div>';
  wrap.appendChild(el);

  var msgsEl  = el.querySelector('#shA-msgs');
  var inputEl = el.querySelector('#shA-in');

  function addMsg(text, cls) {
    var d = document.createElement('div');
    d.className = cls; d.innerHTML = text;
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }

  function sendQ(q) {
    if (!q.trim()) return;
    addMsg(q, 'shA-usr');
    inputEl.value = '';
    var typing = addMsg('<span></span><span></span><span></span>', 'shA-typing');
    setTimeout(function() {
      typing.parentNode.removeChild(typing);
      var res = _aideSearch(q);
      addMsg(res ? res.a : _SHL_T('aide_none'), 'shA-bot');
    }, 700 + Math.random() * 400);
  }

  el.querySelectorAll('.shA-chip').forEach(function(c) {
    c.addEventListener('click', function() { sendQ(c.textContent); });
  });
  el.querySelector('#shA-send').addEventListener('click', function() { sendQ(inputEl.value); });
  inputEl.addEventListener('keydown', function(e) { if (e.key === 'Enter') sendQ(inputEl.value); });

  // Keyboard: Escape closes AIDE
  function aideKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      document.removeEventListener('keydown', aideKey);
      el.parentNode.removeChild(el);
      if (typeof onClose === 'function') onClose();
    }
  }
  document.addEventListener('keydown', aideKey);

  el.querySelector('#shA-close').addEventListener('click', function() {
    document.removeEventListener('keydown', aideKey);
    el.parentNode.removeChild(el);
    if (typeof onClose === 'function') onClose();
  });
};

// ── AIDE: In bestehenden Konfigurator integrieren ─────────────────────────────
window.SH_initAide = function() {
  var attempts = 0;
  var interval = setInterval(function() {
    attempts++;
    if (attempts > 30) { clearInterval(interval); return; }
    var inputs = document.querySelectorAll(
      'input[placeholder*="question"], input[placeholder*="WikiHouse"], input[placeholder*="Posez"],' +
      'textarea[placeholder*="question"], input[id*="aide"], input[id*="hilfe"]'
    );
    if (!inputs.length) return;
    clearInterval(interval);
    inputs.forEach(function(inp) {
      if (inp._aideHooked) return;
      inp._aideHooked = true;
      var container = inp.closest('form') || inp.parentElement;
      function handleQ(q) {
        if (!q || !q.trim()) return;
        var res = _aideSearch(q);
        var ansEl = container.querySelector('[data-aide-answer], .aide-answer, .sh-aide-answer');
        if (!ansEl) {
          ansEl = document.createElement('div');
          ansEl.className = 'sh-aide-answer';
          ansEl.style.cssText = 'background:#EDF2E8;border-radius:8px;padding:12px 14px;font-size:13px;line-height:1.65;margin-top:10px;color:#1a1a1a;';
          container.appendChild(ansEl);
        }
        ansEl.innerHTML = res ? res.a : _SHL_T('aide_none');
      }
      inp.addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); handleQ(inp.value); } });
      var sendBtn = container.querySelector('button[type="submit"], button.send, button.aide-send, button.sh-aide-send');
      if (sendBtn) sendBtn.addEventListener('click', function() { handleQ(inp.value); });
    });
  }, 600);
};

// ── AUTO-START ────────────────────────────────────────────────────────────────
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.SH_initAide);
} else {
  setTimeout(window.SH_initAide, 500);
}
