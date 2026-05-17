/**
 * ============================================================
 *  HERRMANN SARL – Legal System Module
 *  Version : 1.0.0  |  2026
 * ============================================================
 *  Komponenten:
 *    1. Spracherkennung (DE / FR / EN / ES)
 *    2. Start-Popup mit Pflicht-Checkbox
 *    3. Permanenter Footer-Hinweis
 *    4. Vollständiger Haftungsausschluss (Modal)
 *    5. Impressum (Modal)
 *    6. Export-Text-Generator (für PDF / Print)
 *    7. LocalStorage-Persistenz (mit Versions-Hash)
 *
 *  PlayCanvas-Integration:
 *    Einbinden via <script src="herrmann-legal-system.js"></script>
 *    Initialisierung: HerLegal.init();
 *    (oder: HerLegal.init({ forceShow: true }) zum Erzwingen des Popups)
 * ============================================================
 *  WICHTIG: Dieses Modul verändert KEINE bestehende Konfigurator-
 *  Logik. Es fügt ausschließlich ein eigenständiges rechtliches
 *  UI-Layer hinzu.
 * ============================================================
 */

(function (global) {
  'use strict';

  /* ============================================================
   *  0. KONFIGURATION
   * ============================================================ */
  var CFG = {
    STORAGE_KEY    : 'herrmann_legal_v1',
    STORAGE_VERSION: '1.0.0',
    COMPANY: {
      name        : 'HERRMANN SARL',
      legal_form  : 'Société à responsabilité limitée (SARL)',
      address     : '42 Rue d\'Emmersweiler',
      zip_city    : '57600 Forbach',
      country     : { de: 'Frankreich', fr: 'France', en: 'France', es: 'Francia' },
      siren       : '882 176 530',
      manager     : 'Michael Herrmann',
      activities  : {
        de: ['Bau (Dach, Zinguerie / Klempnerarbeiten)', 'Photovoltaikanlagen', 'Energieanlagen', 'Planung und Entwicklung im Energiebereich'],
        fr: ['Construction (toiture, zinguerie)', 'Installations photovoltaïques', 'Installations énergétiques', 'Planification et développement dans le domaine de l\'énergie'],
        en: ['Construction (roofing, sheet-metal work)', 'Photovoltaic installations', 'Energy installations', 'Planning and development in the energy sector'],
        es: ['Construcción (techos, hojalatería)', 'Instalaciones fotovoltaicas', 'Instalaciones energéticas', 'Planificación y desarrollo en el sector energético']
      }
    }
  };

  /* ============================================================
   *  1. ÜBERSETZUNGEN
   * ============================================================ */
  var T = {

    /* ── DEUTSCH ─────────────────────────────────────────────── */
    de: {
      lang_label : 'DE',
      popup_title: 'Rechtliche Hinweise & Haftungsausschluss',
      popup_intro: 'Bitte lesen Sie die folgenden Hinweise sorgfältig durch, bevor Sie den SnapHouse-Konfigurator verwenden. Die Nutzung ist erst nach Ihrer ausdrücklichen Zustimmung möglich.',

      disclaimer_title: 'HAFTUNGSAUSSCHLUSS',
      disclaimer_body: [
        '<strong>1. Zweck und Charakter dieses Tools</strong>',
        'Der SnapHouse-Konfigurator ist ein digitales Hilfsmittel zur orientierenden Visualisierung und Vorkonfiguration von Gebäuden auf Basis des WikiHouse/SnapHouse-Systems. Das Tool dient ausschließlich der ersten Orientierung und Ideenfindung. Es ersetzt in keiner Weise eine professionelle Fach- oder Ingenieurplanung.',

        '<strong>2. Keine Gewähr für Richtigkeit, Vollständigkeit oder Aktualität</strong>',
        'HERRMANN SARL übernimmt keinerlei Gewähr dafür, dass die durch dieses Tool erzeugten Konfigurationen, Maße, Mengenangaben, Materiallisten, Kostenschätzungen oder sonstigen Ausgaben korrekt, vollständig, aktuell oder für einen bestimmten Zweck geeignet sind. Fehler, Abweichungen und technische Ungenauigkeiten sind möglich und ausdrücklich nicht ausgeschlossen.',

        '<strong>3. Kein Ersatz für statische Berechnung</strong>',
        'Dieses Tool führt <u>keine statischen, strukturellen oder bauphysikalischen Berechnungen</u> durch. Sämtliche Ausgaben des Tools haben keinerlei statischen oder ingenieurtechnischen Aussagewert. Vor jeder Bauausführung ist zwingend eine vollständige statische Berechnung durch einen zugelassenen Tragwerksplaner oder Statiker erforderlich.',

        '<strong>4. Pflicht zur Überprüfung durch qualifizierte Fachleute</strong>',
        'Alle mit diesem Tool erstellten Planungen, Konfigurationen, Kostenschätzungen und Ausgaben müssen vor jeder weiteren Verwendung, insbesondere vor Einreichung von Baugenehmigungsanträgen, vor Beauftragung von Handwerkern oder vor Beginn von Bauarbeiten, durch geeignete und zugelassene Fachleute (Architekten, Ingenieure, Statiker, Energieberater etc.) überprüft, validiert und gegebenenfalls korrigiert werden.',

        '<strong>5. Nutzung auf eigene Verantwortung</strong>',
        'Die Nutzung dieses Tools erfolgt vollständig auf eigene Gefahr und Verantwortung des Nutzers. HERRMANN SARL haftet nicht für direkte, indirekte, zufällige, besondere oder Folgeschäden, die sich aus der Nutzung oder der Nichtnutzbarkeit dieses Tools ergeben, einschließlich, aber nicht beschränkt auf Baumängel, Kostenüberschreitungen, Planungsfehler, baurechtliche Verstöße oder sonstige Schäden.',

        '<strong>6. Keine Übernahme der Ausführung durch HERRMANN SARL</strong>',
        'Die Bereitstellung dieses Konfigurators stellt kein Angebot und keinen Vertrag zur Übernahme von Planungs-, Bau- oder sonstigen Dienstleistungen durch HERRMANN SARL dar. HERRMANN SARL übernimmt durch die Bereitstellung dieses Tools keinerlei Verpflichtung zur Ausführung von Arbeiten.',

        '<strong>7. Technische Verfügbarkeit</strong>',
        'HERRMANN SARL übernimmt keine Garantie für die ständige Verfügbarkeit, Fehlerfreiheit oder unterbrechungsfreie Funktion des Tools. Das Tool kann jederzeit ohne Vorankündigung geändert, eingeschränkt oder abgeschaltet werden.'
      ],

      copyright_title: 'URHEBERRECHTSHINWEIS',
      copyright_body: [
        'Dieser Konfigurator wurde entwickelt von <strong>HERRMANN SARL</strong>, 42 Rue d\'Emmersweiler, 57600 Forbach, Frankreich.',
        'Das Tool basiert auf dem Open-Source-Bausystem WikiHouse / SnapHouse und dient als unterstützendes digitales Werkzeug für Planungszwecke.',
        '⚠️ Dieses Tool ist <u>kein Ersatz</u> für eine qualifizierte architektonische Planung, statische Berechnung oder Bauberatung. Es stellt lediglich eine erste visuelle Orientierungshilfe dar.'
      ],

      imprint_title : 'IMPRESSUM',

      accept_label: 'Ich habe die rechtlichen Hinweise, den Haftungsausschluss und den Urheberrechtshinweis vollständig gelesen und akzeptiere diese Bedingungen ausdrücklich.',
      accept_btn  : 'Akzeptieren & Konfigurator starten',
      footer_hint : '⚠ Nur Hilfsmittel – keine Statik – Fachprüfung erforderlich',
      btn_imprint : 'Impressum',
      btn_disclaimer: 'Haftungsausschluss',
      btn_close   : 'Schließen',
      btn_lang    : 'Sprache / Language',
      export_header: 'RECHTLICHER HINWEIS (HERRMANN SARL)',
      export_line1: 'Dieses Dokument wurde mit dem SnapHouse-Konfigurator von HERRMANN SARL erstellt.',
      export_line2: 'Es handelt sich um eine unverbindliche Vorkonfiguration ohne statische Aussagekraft.',
      export_line3: 'Keine Gewähr für Richtigkeit. Nutzung auf eigene Verantwortung.',
      export_line4: 'Prüfung durch qualifizierte Fachleute (Architekt / Statiker) ist zwingend erforderlich.',
      export_line5: 'HERRMANN SARL, 42 Rue d\'Emmersweiler, 57600 Forbach, France | SIREN: 882 176 530'
    },

    /* ── FRANÇAIS ────────────────────────────────────────────── */
    fr: {
      lang_label : 'FR',
      popup_title: 'Mentions légales & Clause de non-responsabilité',
      popup_intro: 'Veuillez lire attentivement les informations suivantes avant d\'utiliser le configurateur SnapHouse. L\'utilisation n\'est possible qu\'après votre consentement explicite.',

      disclaimer_title: 'CLAUSE DE NON-RESPONSABILITÉ',
      disclaimer_body: [
        '<strong>1. Objet et nature de cet outil</strong>',
        'Le configurateur SnapHouse est un outil numérique destiné à la visualisation indicative et à la pré-configuration de bâtiments basés sur le système WikiHouse/SnapHouse. Cet outil est exclusivement destiné à une première orientation et à la génération d\'idées. Il ne remplace en aucun cas une planification professionnelle ou d\'ingénierie.',

        '<strong>2. Aucune garantie d\'exactitude, d\'exhaustivité ou d\'actualité</strong>',
        'HERRMANN SARL ne garantit pas que les configurations, dimensions, quantités, listes de matériaux, estimations de coûts ou autres résultats produits par cet outil sont corrects, complets, à jour ou adaptés à un usage particulier. Des erreurs, écarts et imprécisions techniques sont possibles et ne sont pas exclus.',

        '<strong>3. Aucun remplacement du calcul de structure</strong>',
        'Cet outil n\'effectue <u>aucun calcul statique, structurel ou de physique du bâtiment</u>. Tous les résultats de l\'outil n\'ont aucune valeur statique ou d\'ingénierie. Avant toute réalisation, un calcul structurel complet par un ingénieur structure agréé est obligatoire.',

        '<strong>4. Obligation de vérification par des professionnels qualifiés</strong>',
        'Toutes les planifications, configurations, estimations de coûts et résultats créés avec cet outil doivent, avant toute utilisation ultérieure – notamment avant toute demande de permis de construire, avant la commande d\'artisans ou avant le début des travaux – être vérifiés, validés et le cas échéant corrigés par des professionnels qualifiés et agréés (architectes, ingénieurs, calculateurs de structures, conseillers en énergie, etc.).',

        '<strong>5. Utilisation à vos propres risques</strong>',
        'L\'utilisation de cet outil se fait entièrement aux risques et sous la responsabilité de l\'utilisateur. HERRMANN SARL ne saurait être tenue responsable des dommages directs, indirects, accidentels, particuliers ou consécutifs résultant de l\'utilisation ou de l\'impossibilité d\'utiliser cet outil.',

        '<strong>6. Aucune prise en charge des travaux par HERRMANN SARL</strong>',
        'La mise à disposition de ce configurateur ne constitue ni une offre ni un contrat de prise en charge de services de planification, de construction ou autres par HERRMANN SARL.',

        '<strong>7. Disponibilité technique</strong>',
        'HERRMANN SARL ne garantit pas la disponibilité permanente, l\'absence d\'erreurs ou le fonctionnement ininterrompu de l\'outil. L\'outil peut être modifié, restreint ou arrêté à tout moment sans préavis.'
      ],

      copyright_title: 'MENTION DE DROITS D\'AUTEUR',
      copyright_body: [
        'Ce configurateur a été développé par <strong>HERRMANN SARL</strong>, 42 Rue d\'Emmersweiler, 57600 Forbach, France.',
        'L\'outil est basé sur le système de construction open source WikiHouse / SnapHouse et sert d\'outil numérique d\'aide à la planification.',
        '⚠️ Cet outil <u>ne remplace pas</u> une planification architecturale qualifiée, un calcul structurel ou un conseil en construction. Il représente uniquement une aide à l\'orientation visuelle préliminaire.'
      ],

      imprint_title: 'MENTIONS LÉGALES',

      accept_label: 'J\'ai lu intégralement les mentions légales, la clause de non-responsabilité et la mention de droits d\'auteur et j\'accepte expressément ces conditions.',
      accept_btn  : 'Accepter & démarrer le configurateur',
      footer_hint : '⚠ Outil indicatif uniquement – pas de calcul structurel – vérification professionnelle requise',
      btn_imprint : 'Mentions légales',
      btn_disclaimer: 'Non-responsabilité',
      btn_close   : 'Fermer',
      btn_lang    : 'Langue / Language',
      export_header: 'MENTION LÉGALE (HERRMANN SARL)',
      export_line1: 'Ce document a été créé avec le configurateur SnapHouse de HERRMANN SARL.',
      export_line2: 'Il s\'agit d\'une pré-configuration non contraignante sans valeur structurelle.',
      export_line3: 'Aucune garantie d\'exactitude. Utilisation à vos propres risques.',
      export_line4: 'La vérification par des professionnels qualifiés (architecte / ingénieur structure) est obligatoire.',
      export_line5: 'HERRMANN SARL, 42 Rue d\'Emmersweiler, 57600 Forbach, France | SIREN : 882 176 530'
    },

    /* ── ENGLISH ─────────────────────────────────────────────── */
    en: {
      lang_label : 'EN',
      popup_title: 'Legal Notice & Disclaimer',
      popup_intro: 'Please read the following information carefully before using the SnapHouse Configurator. Use is only possible after your explicit consent.',

      disclaimer_title: 'DISCLAIMER',
      disclaimer_body: [
        '<strong>1. Purpose and nature of this tool</strong>',
        'The SnapHouse Configurator is a digital aid for indicative visualisation and pre-configuration of buildings based on the WikiHouse/SnapHouse system. This tool is intended exclusively for initial orientation and idea generation. It does not replace professional or engineering planning in any way.',

        '<strong>2. No warranty of accuracy, completeness or currency</strong>',
        'HERRMANN SARL provides no warranty that the configurations, dimensions, quantities, material lists, cost estimates or other outputs produced by this tool are correct, complete, up to date or suitable for any particular purpose. Errors, deviations and technical inaccuracies are possible and are expressly not excluded.',

        '<strong>3. No substitute for structural calculation</strong>',
        'This tool performs <u>no static, structural or building-physics calculations</u>. All outputs of the tool have no static or engineering value whatsoever. Prior to any construction, a complete structural calculation by a licensed structural engineer is mandatory.',

        '<strong>4. Obligation to verify by qualified professionals</strong>',
        'All plans, configurations, cost estimates and outputs created with this tool must, before any further use – in particular before submitting building permit applications, commissioning tradespeople or commencing construction work – be reviewed, validated and, if necessary, corrected by appropriately qualified and licensed professionals (architects, engineers, structural engineers, energy consultants, etc.).',

        '<strong>5. Use at your own risk</strong>',
        'Use of this tool is entirely at the user\'s own risk and responsibility. HERRMANN SARL shall not be liable for any direct, indirect, incidental, special or consequential damages arising from the use or inability to use this tool, including but not limited to construction defects, cost overruns, planning errors, building code violations or other losses.',

        '<strong>6. No assumption of work by HERRMANN SARL</strong>',
        'The provision of this configurator does not constitute an offer or contract for HERRMANN SARL to undertake planning, construction or other services. HERRMANN SARL assumes no obligation to carry out any work by making this tool available.',

        '<strong>7. Technical availability</strong>',
        'HERRMANN SARL provides no guarantee of permanent availability, freedom from errors or uninterrupted operation of the tool. The tool may be modified, restricted or shut down at any time without notice.'
      ],

      copyright_title: 'COPYRIGHT NOTICE',
      copyright_body: [
        'This configurator was developed by <strong>HERRMANN SARL</strong>, 42 Rue d\'Emmersweiler, 57600 Forbach, France.',
        'The tool is based on the open-source building system WikiHouse / SnapHouse and serves as a supporting digital planning aid.',
        '⚠️ This tool is <u>not a substitute</u> for qualified architectural planning, structural calculation or construction consultancy. It represents only a preliminary visual orientation aid.'
      ],

      imprint_title: 'LEGAL NOTICE / IMPRINT',

      accept_label: 'I have fully read the legal notice, disclaimer and copyright notice and expressly accept these conditions.',
      accept_btn  : 'Accept & start configurator',
      footer_hint : '⚠ Guidance tool only – no structural calculation – professional review required',
      btn_imprint : 'Legal notice',
      btn_disclaimer: 'Disclaimer',
      btn_close   : 'Close',
      btn_lang    : 'Language',
      export_header: 'LEGAL NOTICE (HERRMANN SARL)',
      export_line1: 'This document was created with the SnapHouse Configurator by HERRMANN SARL.',
      export_line2: 'This is a non-binding pre-configuration with no structural engineering value.',
      export_line3: 'No warranty of accuracy. Use at your own risk.',
      export_line4: 'Review by qualified professionals (architect / structural engineer) is mandatory.',
      export_line5: 'HERRMANN SARL, 42 Rue d\'Emmersweiler, 57600 Forbach, France | SIREN: 882 176 530'
    },

    /* ── ESPAÑOL ─────────────────────────────────────────────── */
    es: {
      lang_label : 'ES',
      popup_title: 'Aviso legal & Exención de responsabilidad',
      popup_intro: 'Por favor, lea detenidamente la siguiente información antes de utilizar el Configurador SnapHouse. El uso solo es posible tras su consentimiento explícito.',

      disclaimer_title: 'EXENCIÓN DE RESPONSABILIDAD',
      disclaimer_body: [
        '<strong>1. Finalidad y naturaleza de esta herramienta</strong>',
        'El Configurador SnapHouse es una herramienta digital de ayuda para la visualización orientativa y la preconfiguración de edificios basados en el sistema WikiHouse/SnapHouse. Esta herramienta está destinada exclusivamente a una primera orientación y generación de ideas. No sustituye en modo alguno la planificación profesional o de ingeniería.',

        '<strong>2. Sin garantía de exactitud, integridad o actualidad</strong>',
        'HERRMANN SARL no garantiza que las configuraciones, dimensiones, cantidades, listas de materiales, estimaciones de costes u otros resultados producidos por esta herramienta sean correctos, completos, actuales o adecuados para un fin concreto. Son posibles errores, desviaciones e inexactitudes técnicas, que no quedan expresamente excluidos.',

        '<strong>3. Sin sustitución del cálculo estructural</strong>',
        'Esta herramienta no realiza <u>ningún cálculo estático, estructural ni de física de la construcción</u>. Todos los resultados de la herramienta carecen de cualquier valor estático o de ingeniería. Antes de cualquier construcción es obligatorio un cálculo estructural completo realizado por un ingeniero estructural habilitado.',

        '<strong>4. Obligación de verificación por profesionales cualificados</strong>',
        'Todos los planes, configuraciones, estimaciones de costes y resultados creados con esta herramienta deben, antes de cualquier uso posterior —en particular antes de presentar solicitudes de licencia de obras, contratar artesanos o iniciar obras— ser revisados, validados y, en su caso, corregidos por profesionales cualificados y habilitados (arquitectos, ingenieros, calculistas de estructuras, asesores energéticos, etc.).',

        '<strong>5. Uso bajo su propia responsabilidad</strong>',
        'El uso de esta herramienta es completamente a riesgo y responsabilidad del usuario. HERRMANN SARL no será responsable de daños directos, indirectos, incidentales, especiales o consecuentes derivados del uso o la imposibilidad de usar esta herramienta.',

        '<strong>6. Sin asunción de trabajos por parte de HERRMANN SARL</strong>',
        'La puesta a disposición de este configurador no constituye una oferta ni un contrato para que HERRMANN SARL asuma servicios de planificación, construcción u otros.',

        '<strong>7. Disponibilidad técnica</strong>',
        'HERRMANN SARL no garantiza la disponibilidad permanente, la ausencia de errores ni el funcionamiento ininterrumpido de la herramienta. La herramienta puede modificarse, restringirse o cerrarse en cualquier momento sin previo aviso.'
      ],

      copyright_title: 'AVISO DE DERECHOS DE AUTOR',
      copyright_body: [
        'Este configurador fue desarrollado por <strong>HERRMANN SARL</strong>, 42 Rue d\'Emmersweiler, 57600 Forbach, Francia.',
        'La herramienta se basa en el sistema de construcción de código abierto WikiHouse / SnapHouse y sirve como herramienta digital de apoyo a la planificación.',
        '⚠️ Esta herramienta <u>no sustituye</u> la planificación arquitectónica cualificada, el cálculo estructural ni la consultoría de construcción. Solo representa una ayuda orientativa visual preliminar.'
      ],

      imprint_title: 'AVISO LEGAL / PIE DE IMPRENTA',

      accept_label: 'He leído íntegramente el aviso legal, la exención de responsabilidad y el aviso de derechos de autor y acepto expresamente estas condiciones.',
      accept_btn  : 'Aceptar e iniciar el configurador',
      footer_hint : '⚠ Solo herramienta orientativa – sin cálculo estructural – revisión profesional obligatoria',
      btn_imprint : 'Aviso legal',
      btn_disclaimer: 'Exención de responsabilidad',
      btn_close   : 'Cerrar',
      btn_lang    : 'Idioma / Language',
      export_header: 'AVISO LEGAL (HERRMANN SARL)',
      export_line1: 'Este documento fue creado con el Configurador SnapHouse de HERRMANN SARL.',
      export_line2: 'Se trata de una preconfiguración no vinculante sin valor de ingeniería estructural.',
      export_line3: 'Sin garantía de exactitud. Uso bajo su propia responsabilidad.',
      export_line4: 'La revisión por profesionales cualificados (arquitecto / ingeniero estructural) es obligatoria.',
      export_line5: 'HERRMANN SARL, 42 Rue d\'Emmersweiler, 57600 Forbach, Francia | SIREN: 882 176 530'
    }
  };

  /* ============================================================
   *  2. SPRACHERKENNUNG
   * ============================================================ */
  function detectLanguage() {
    var nav  = (navigator.language || navigator.userLanguage || 'en').toLowerCase().slice(0, 2);
    var supported = ['de', 'fr', 'en', 'es'];
    return supported.indexOf(nav) !== -1 ? nav : 'en';
  }

  /* ============================================================
   *  3. STATE
   * ============================================================ */
  var state = {
    lang        : detectLanguage(),
    accepted    : false,
    popupOpen   : false,
    modalOpen   : false
  };

  function t() { return T[state.lang]; }

  /* ============================================================
   *  4. LOCALSTORAGE UTILITIES
   * ============================================================ */
  var LS = {
    save: function () {
      try {
        localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify({
          version  : CFG.STORAGE_VERSION,
          lang     : state.lang,
          accepted : true,
          timestamp: new Date().toISOString()
        }));
      } catch (e) { /* silent */ }
    },
    load: function () {
      try {
        var raw = localStorage.getItem(CFG.STORAGE_KEY);
        if (!raw) return null;
        var data = JSON.parse(raw);
        if (data.version !== CFG.STORAGE_VERSION) return null;
        return data;
      } catch (e) { return null; }
    },
    clear: function () {
      try { localStorage.removeItem(CFG.STORAGE_KEY); } catch (e) { /* silent */ }
    }
  };

  /* ============================================================
   *  5. DOM HELPERS
   * ============================================================ */
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') e.className = attrs[k];
        else if (k === 'html') e.innerHTML = attrs[k];
        else if (k === 'text') e.textContent = attrs[k];
        else e.setAttribute(k, attrs[k]);
      });
    }
    if (children) children.forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function removeEl(id) {
    var existing = document.getElementById(id);
    if (existing) existing.parentNode.removeChild(existing);
  }

  /* ============================================================
   *  6. IMPRESSUM CONTENT
   * ============================================================ */
  function buildImprintHTML(lang) {
    var c = CFG.COMPANY;
    var activities = c.activities[lang] || c.activities.en;
    var country    = c.country[lang]    || c.country.en;

    var labelMap = {
      de: { company:'Unternehmen', form:'Rechtsform', address:'Adresse',
            siren:'SIREN', manager:'Geschäftsführer', activity:'Tätigkeiten',
            responsible:'Inhaltlich Verantwortlicher' },
      fr: { company:'Société', form:'Forme juridique', address:'Adresse',
            siren:'SIREN', manager:'Gérant', activity:'Activités',
            responsible:'Responsable du contenu' },
      en: { company:'Company', form:'Legal form', address:'Address',
            siren:'SIREN', manager:'Managing Director', activity:'Activities',
            responsible:'Content responsible' },
      es: { company:'Empresa', form:'Forma jurídica', address:'Dirección',
            siren:'SIREN', manager:'Director gerente', activity:'Actividades',
            responsible:'Responsable del contenido' }
    };
    var L = labelMap[lang] || labelMap.en;

    return [
      '<table class="herl-imprint-table">',
      '<tr><td class="herl-it-label">' + L.company  + '</td><td><strong>' + c.name + '</strong></td></tr>',
      '<tr><td class="herl-it-label">' + L.form     + '</td><td>' + c.legal_form + '</td></tr>',
      '<tr><td class="herl-it-label">' + L.address  + '</td><td>' + c.address + ', ' + c.zip_city + ', ' + country + '</td></tr>',
      '<tr><td class="herl-it-label">' + L.siren    + '</td><td>' + c.siren + '</td></tr>',
      '<tr><td class="herl-it-label">' + L.manager  + '</td><td>' + c.manager + '</td></tr>',
      '<tr><td class="herl-it-label">' + L.activity + '</td><td><ul>' +
        activities.map(function(a){ return '<li>' + a + '</li>'; }).join('') +
        '</ul></td></tr>',
      '<tr><td class="herl-it-label">' + L.responsible + '</td><td>' + c.manager + '</td></tr>',
      '</table>'
    ].join('');
  }

  /* ============================================================
   *  7. START-POPUP
   * ============================================================ */
  function buildPopup() {
    removeEl('herl-popup-overlay');

    var tr = t();
    var lang = state.lang;

    /* Sprachbuttons */
    var langBtns = ['de','fr','en','es'].map(function(l) {
      var btn = el('button', {
        class: 'herl-lang-btn' + (l === lang ? ' herl-lang-active' : ''),
        'data-lang': l,
        text: T[l].lang_label
      });
      btn.addEventListener('click', function () {
        state.lang = l;
        buildPopup(); // Rebuild with new lang
      });
      return btn;
    });

    var langBar = el('div', { class: 'herl-lang-bar' }, langBtns);

    /* Disclaimer-Text-Absätze */
    var discParts = tr.disclaimer_body.map(function (p) {
      return el('p', { class: 'herl-body-p', html: p });
    });
    var discSection = el('div', { class: 'herl-section' }, [
      el('h3', { class: 'herl-section-title', text: tr.disclaimer_title }),
      el('div', { class: 'herl-body-text' }, discParts)
    ]);

    /* Copyright-Absätze */
    var copyParts = tr.copyright_body.map(function (p) {
      return el('p', { class: 'herl-body-p', html: p });
    });
    var copySection = el('div', { class: 'herl-section' }, [
      el('h3', { class: 'herl-section-title', text: tr.copyright_title }),
      el('div', { class: 'herl-body-text' }, copyParts)
    ]);

    /* Impressum */
    var imprintSection = el('div', { class: 'herl-section' }, [
      el('h3', { class: 'herl-section-title', text: tr.imprint_title }),
      el('div', { class: 'herl-body-text', html: buildImprintHTML(lang) })
    ]);

    /* Scrollbarer Inhalt */
    var scrollBody = el('div', { class: 'herl-scroll-body' }, [
      discSection,
      copySection,
      imprintSection
    ]);

    /* Checkbox */
    var cbWrap = el('div', { class: 'herl-checkbox-wrap' });
    var cb = el('input', { type: 'checkbox', id: 'herl-accept-cb', class: 'herl-cb' });
    var cbLabel = el('label', { 'for': 'herl-accept-cb', class: 'herl-cb-label', html: tr.accept_label });
    cbWrap.appendChild(cb);
    cbWrap.appendChild(cbLabel);

    /* Accept button */
    var acceptBtn = el('button', {
      class: 'herl-accept-btn herl-accept-disabled',
      id   : 'herl-accept-btn',
      text : tr.accept_btn
    });
    acceptBtn.disabled = true;

    cb.addEventListener('change', function () {
      acceptBtn.disabled = !cb.checked;
      acceptBtn.className = cb.checked
        ? 'herl-accept-btn'
        : 'herl-accept-btn herl-accept-disabled';
    });

    acceptBtn.addEventListener('click', function () {
      if (!cb.checked) return;
      onAccept();
    });

    /* Footer der Box */
    var popupFooter = el('div', { class: 'herl-popup-footer' }, [cbWrap, acceptBtn]);

    /* Header der Box */
    var popupHeader = el('div', { class: 'herl-popup-header' }, [
      el('div', { class: 'herl-popup-logo', html: '⚖️' }),
      el('div', { class: 'herl-popup-titles' }, [
        el('h2', { class: 'herl-popup-title', text: tr.popup_title }),
        el('p',  { class: 'herl-popup-intro', text: tr.popup_intro })
      ]),
      langBar
    ]);

    /* Box gesamt */
    var box = el('div', { class: 'herl-popup-box', id: 'herl-popup-box', role: 'dialog',
      'aria-modal': 'true', 'aria-labelledby': 'herl-popup-title' }, [
      popupHeader,
      scrollBody,
      popupFooter
    ]);

    /* Overlay */
    var overlay = el('div', { class: 'herl-overlay', id: 'herl-popup-overlay' }, [box]);

    document.body.appendChild(overlay);
    state.popupOpen = true;

    /* Focus-Trap */
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { /* Escape erlaubt kein Schließen ohne Checkbox */ }
    });

    /* Prevent scroll on body */
    document.body.style.overflow = 'hidden';
  }

  /* ============================================================
   *  8. ACCEPT HANDLER
   * ============================================================ */
  function onAccept() {
    state.accepted = true;
    LS.save();
    removeEl('herl-popup-overlay');
    document.body.style.overflow = '';
    state.popupOpen = false;
    buildFooter();
    if (typeof HerLegal.onAcceptCallback === 'function') {
      HerLegal.onAcceptCallback();
    }
  }

  /* ============================================================
   *  9. PERMANENTER FOOTER
   * ============================================================ */
  function buildFooter() {
    removeEl('herl-footer');

    var tr = t();
    var footer = el('div', { class: 'herl-footer', id: 'herl-footer', role: 'contentinfo' });

    var hint = el('span', { class: 'herl-footer-hint', text: tr.footer_hint });

    var btnDisc = el('button', {
      class: 'herl-footer-btn',
      text : tr.btn_disclaimer
    });
    btnDisc.addEventListener('click', function () { showModal('disclaimer'); });

    var btnImp = el('button', {
      class: 'herl-footer-btn',
      text : tr.btn_imprint
    });
    btnImp.addEventListener('click', function () { showModal('imprint'); });

    var logo = el('span', { class: 'herl-footer-brand', text: '© HERRMANN SARL' });

    footer.appendChild(hint);
    footer.appendChild(btnDisc);
    footer.appendChild(btnImp);
    footer.appendChild(logo);

    document.body.appendChild(footer);
  }

  /* ============================================================
   *  10. MODAL (Disclaimer / Impressum)
   * ============================================================ */
  function showModal(type) {
    removeEl('herl-modal-overlay');

    var tr = t();
    var lang = state.lang;

    var title, content;
    if (type === 'imprint') {
      title   = tr.imprint_title;
      var parts = [
        el('div', { class: 'herl-body-text', html: buildImprintHTML(lang) })
      ];
      var copArr = tr.copyright_body.map(function (p) {
        return el('p', { class: 'herl-body-p', html: p });
      });
      content = el('div', {}, [
        el('h3', { class: 'herl-section-title', text: tr.copyright_title }),
        el('div', { class: 'herl-body-text' }, copArr),
        el('h3', { class: 'herl-section-title', text: tr.imprint_title }),
      ].concat(parts));
    } else {
      title  = tr.disclaimer_title;
      var pArr = tr.disclaimer_body.map(function (p) {
        return el('p', { class: 'herl-body-p', html: p });
      });
      content = el('div', { class: 'herl-body-text' }, pArr);
    }

    var closeBtn = el('button', { class: 'herl-modal-close', 'aria-label': tr.btn_close, text: '✕' });
    var modal = el('div', { class: 'herl-modal-box', role: 'dialog', 'aria-modal': 'true' }, [
      el('div', { class: 'herl-modal-header' }, [
        el('h2', { class: 'herl-modal-title', text: title }),
        closeBtn
      ]),
      el('div', { class: 'herl-modal-body' }, [content])
    ]);

    var overlay = el('div', { class: 'herl-overlay herl-modal-overlay', id: 'herl-modal-overlay' }, [modal]);

    closeBtn.addEventListener('click', function () { removeEl('herl-modal-overlay'); });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) removeEl('herl-modal-overlay');
    });

    document.body.appendChild(overlay);
  }

  /* ============================================================
   *  11. EXPORT TEXT GENERATOR
   * ============================================================ */
  function getExportText(lang) {
    var l = lang || state.lang;
    var tr = T[l] || T.en;
    return [
      '========================================',
      tr.export_header,
      '========================================',
      tr.export_line1,
      tr.export_line2,
      tr.export_line3,
      tr.export_line4,
      '----------------------------------------',
      tr.export_line5,
      '========================================'
    ].join('\n');
  }

  function getExportHTML(lang) {
    var l = lang || state.lang;
    var tr = T[l] || T.en;
    return [
      '<div style="border:2px solid #b8860b;padding:12px 16px;margin:16px 0;',
      'background:#fffbe6;font-family:sans-serif;font-size:11px;color:#333;page-break-inside:avoid;">',
      '<strong style="color:#b8860b;font-size:12px;">' + tr.export_header + '</strong><br><br>',
      tr.export_line1 + '<br>',
      '<em>' + tr.export_line2 + '</em><br><br>',
      '<strong>⚠ ' + tr.export_line3 + '</strong><br>',
      '<strong>⚠ ' + tr.export_line4 + '</strong><br><br>',
      '<small>' + tr.export_line5 + '</small>',
      '</div>'
    ].join('');
  }

  /* ============================================================
   *  12. PUBLIC API
   * ============================================================ */
  var HerLegal = {

    /** Initialisiert das Legal-System. Zeigt Popup wenn nötig. */
    init: function (opts) {
      opts = opts || {};

      /* Gespeicherte Sprache übernehmen, falls vorhanden */
      var stored = LS.load();
      if (stored && stored.lang && T[stored.lang]) {
        state.lang = stored.lang;
      }

      if (opts.lang && T[opts.lang]) {
        state.lang = opts.lang;
      }

      /* Popup anzeigen wenn nicht akzeptiert oder forceShow */
      if (opts.forceShow || !stored) {
        /* Warte bis DOM bereit */
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () { buildPopup(); });
        } else {
          buildPopup();
        }
      } else {
        state.accepted = true;
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () { buildFooter(); });
        } else {
          buildFooter();
        }
      }
    },

    /** Setzt die aktuelle Sprache (de/fr/en/es) */
    setLanguage: function (lang) {
      if (T[lang]) {
        state.lang = lang;
        buildFooter();
      }
    },

    /** Gibt aktuell gesetzte Sprache zurück */
    getLanguage: function () { return state.lang; },

    /** true wenn Nutzer bereits akzeptiert hat */
    hasAccepted: function () { return state.accepted; },

    /** Popup erneut anzeigen (z.B. für Tests) */
    showPopup: function () { buildPopup(); },

    /** Haftungsausschluss-Modal anzeigen */
    showDisclaimer: function () { showModal('disclaimer'); },

    /** Impressum-Modal anzeigen */
    showImprint: function () { showModal('imprint'); },

    /** Footer erzwingen */
    showFooter: function () { buildFooter(); },

    /** Zustimmung zurücksetzen (z.B. bei neuem Release) */
    resetConsent: function () { LS.clear(); state.accepted = false; },

    /**
     * Gibt den Haftungsausschluss-Text für Exporte zurück.
     * @param {string} lang - 'de'|'fr'|'en'|'es' (optional, Default: aktuelle Sprache)
     * @returns {string} Plain-Text
     */
    getExportText: getExportText,

    /**
     * Gibt den Haftungsausschluss als HTML-Block zurück (für PDF-Generatoren).
     * @param {string} lang - (optional)
     * @returns {string} HTML-String
     */
    getExportHTML: getExportHTML,

    /**
     * Callback der nach dem Akzeptieren aufgerufen wird.
     * Überschreibbar: HerLegal.onAcceptCallback = function() { ... };
     */
    onAcceptCallback: null,

    /** Alle Übersetzungen (für externe Nutzung) */
    translations: T,

    /** Firmenkonfiguration (für externe Nutzung) */
    company: CFG.COMPANY,

    /** Version */
    version: CFG.STORAGE_VERSION
  };

  /* ============================================================
   *  13. EXPORT (global + PlayCanvas-kompatibel)
   * ============================================================ */
  global.HerLegal = HerLegal;

  /* PlayCanvas Script-Attribute (falls als PC-Script genutzt) */
  if (typeof pc !== 'undefined' && pc.createScript) {
    var HerLegalScript = pc.createScript('herLegal');
    HerLegalScript.attributes.add('forceShow',   { type: 'boolean', default: false });
    HerLegalScript.attributes.add('language',     { type: 'string',  default: 'auto', enum: [['auto','auto'],['de','de'],['fr','fr'],['en','en'],['es','es']] });
    HerLegalScript.prototype.initialize = function () {
      var opts = { forceShow: this.forceShow };
      if (this.language !== 'auto') opts.lang = this.language;
      HerLegal.init(opts);
    };
  }

}(typeof window !== 'undefined' ? window : this));
