// Phase 1: Alte Loading (Vollbild-Guide + Fortschritt) — unverändert bis Fade-out.
// Phase 2: Alte Haftungs-/Startseite (wie Premium-Loader): Kontakt, Projekt, Spende, Haftungspunkte, Footer.
// Build: node scripts/rebuild_loading_full.js
pc.script.createLoadingScreen(function (app) {
    'use strict';

    var pcReady = false;
    var guideReady = false;
    var guideBlobUrl = null;
    var phase1Closing = false;

    function shLoadLang() {
        try {
            var c = (window.SHO_LANG && window.SHO_LANG.code) || localStorage.getItem('sh_lang') || navigator.language || document.documentElement.lang || 'de';
            c = String(c).slice(0, 2).toLowerCase();
            return ({ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[c]) ? c : 'de';
        } catch (e) {
            return 'de';
        }
    }

    var shLoadText = {
        de: {
            loading: '3D wird geladen',
            almost: 'Fast fertig - 3D wird noch geladen',
            legalTitle: 'Haftungsausschluss',
            legalAcc:
                'Ich habe den Haftungsausschluss gelesen und akzeptiere, dass dieses Tool ein Planungswerkzeug ist und keine Baufreigabe, statische Berechnung oder Fachplanung ersetzt.',
            legalStart: 'Konfigurator starten'
        },
        en: {
            loading: '3D is loading',
            almost: 'Almost ready - 3D is still loading',
            legalTitle: 'Disclaimer',
            legalAcc:
                'I have read the disclaimer and accept that this tool is a planning aid and does not replace building permits, structural calculations, or professional design.',
            legalStart: 'Start configurator'
        },
        fr: {
            loading: 'Chargement 3D',
            almost: 'Presque pr\u00eat - la 3D charge encore',
            legalTitle: 'Clause de non-responsabilit\u00e9',
            legalAcc:
                'J\u2019ai lu la clause de non-responsabilit\u00e9 et j\u2019accepte que cet outil est un outil de planification et ne remplace pas un permis de construire ou un calcul de structure.',
            legalStart: 'Lancer le configurateur'
        },
        es: {
            loading: 'Cargando 3D',
            almost: 'Casi listo - el 3D sigue cargando',
            legalTitle: 'Exenci\u00f3n de responsabilidad',
            legalAcc:
                'He le\u00eddo la exenci\u00f3n de responsabilidad y acepto que esta herramienta es un instrumento de planificaci\u00f3n y no sustituye permisos ni c\u00e1lculo estructural.',
            legalStart: 'Iniciar configurador'
        },
        pl: {
            loading: '\u0141adowanie 3D',
            almost: 'Prawie gotowe - 3D wci\u0105\u017c si\u0119 \u0142aduje',
            legalTitle: 'Wy\u0142\u0105czenie odpowiedzialno\u015bci',
            legalAcc:
                'Przeczyta\u0142em(-am) klauzul\u0119 i akceptuj\u0119, \u017ce to narz\u0119dzie planistyczne nie zast\u0119puje pozwolenia na budow\u0119, oblicze\u0144 statycznych ani projektu profesjonalnego.',
            legalStart: 'Uruchom konfigurator'
        }
    };

    function shLoadT(k) {
        var L = shLoadLang();
        return (shLoadText[L] || shLoadText.de)[k] || shLoadText.de[k] || k;
    }

    function _escHtml(s) {
        if (s == null) return '';
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function _escAttr(s) {
        return _escHtml(s).replace(/'/g, '&#39;');
    }

    /* Texte wie früher im Premium-Loader (21-04-2026) + Kontakt aus SH_CONFIG.COMPANY */
    var PHASE2_I = {
        de: {
            contactL: 'Kontakt',
            brand: 'Open Source \u00b7 Modular \u00b7 Lokal',
            title: 'Snap<strong>House</strong> Konfigurator',
            sub: 'Ein freies Werkzeug von Michael Herrmann f\u00fcr alle, die sich f\u00fcr das WikiHouse-System interessieren.',
            aboutL: '\u00dcber dieses Projekt',
            aboutT: 'Plane und visualisiere H\u00e4user auf Basis des WikiHouse-Bausystems \u2014 kostenlos, offen und f\u00fcr jeden zug\u00e4nglich. W\u00e4hle dein System, konfiguriere Gr\u00f6\u00dfe und Dach und erlebe dein Projekt direkt in 3D.',
            donL: 'Unterst\u00fctzung',
            donT: 'Dieser Konfigurator wird frei zur Verf\u00fcgung gestellt. Wenn er dir hilft, freue ich mich \u00fcber eine Unterst\u00fctzung \u2014 damit das Projekt weiterhin offen und kostenlos bleibt.',
            donN: 'Verwendungszweck: SnapHouse Spende',
            disL: 'Rechtlicher Hinweis',
            accL: 'Ich habe den Haftungsausschluss gelesen und akzeptiere, dass dieses Tool ein Planungswerkzeug ist und keine Baufreigabe, statische Berechnung oder Fachplanung ersetzt.',
            startB: 'Konfigurator starten',
            foot: 'Planungswerkzeug \u2014 Keine Baufreigabe',
            disc: [
                ['Zweck des Tools', 'Der SnapHouse-Konfigurator ist ein digitales Hilfsmittel zur orientierenden Visualisierung von Geb\u00e4uden auf Basis des WikiHouse-Systems. Er dient ausschlie\u00dflich der ersten Orientierung und ersetzt keine professionelle Fach- oder Ingenieurplanung.'],
                ['Keine Gew\u00e4hr', 'HERRMANN SARL \u00fcbernimmt keinerlei Gew\u00e4hr f\u00fcr die Richtigkeit der erzeugten Konfigurationen, Ma\u00dfe, Materiallisten oder Kostensch\u00e4tzungen.'],
                ['Keine Statik', 'Dieses Tool f\u00fchrt keine statischen oder bauphysikalischen Berechnungen durch. Vor jeder Bauausf\u00fchrung ist eine statische Berechnung durch einen zugelassenen Tragwerksplaner zwingend erforderlich.'],
                ['Pr\u00fcfpflicht', 'Alle Planungen m\u00fcssen vor jeder Verwendung durch qualifizierte Fachleute (Architekten, Ingenieure, Statiker) gepr\u00fcft und validiert werden.'],
                ['Eigene Verantwortung', 'Die Nutzung erfolgt auf eigene Gefahr. HERRMANN SARL haftet nicht f\u00fcr Sch\u00e4den aus der Nutzung dieses Tools.'],
                ['Keine Ausf\u00fchrung', 'Die Bereitstellung stellt kein Angebot zur \u00dcbernahme von Planungs- oder Bauleistungen dar.'],
                ['Verf\u00fcgbarkeit', 'Keine Garantie f\u00fcr st\u00e4ndige Verf\u00fcgbarkeit oder fehlerfreie Funktion.']
            ]
        },
        en: {
            contactL: 'Contact',
            brand: 'Open Source \u00b7 Modular \u00b7 Local',
            title: 'Snap<strong>House</strong> Configurator',
            sub: 'A free tool by Michael Herrmann for everyone interested in the WikiHouse building system.',
            aboutL: 'About this project',
            aboutT: 'Plan and visualize houses based on the WikiHouse building system \u2014 free, open-source and accessible to everyone. Choose your system, configure size and roof, and experience your project in 3D.',
            donL: 'Support',
            donT: 'This configurator is provided free of charge. If it helps you, I would appreciate your support \u2014 so the project can remain open and free.',
            donN: 'Reference: SnapHouse Donation',
            disL: 'Legal Notice',
            accL: 'I have read the disclaimer and accept that this tool is a planning aid and does not replace building permits, structural calculations, or professional design services.',
            startB: 'Start Configurator',
            foot: 'Planning Tool \u2014 Not a Building Permit',
            disc: [
                ['Purpose', 'The SnapHouse Configurator is a digital aid for indicative visualization of buildings based on the WikiHouse system. It is intended for initial orientation only and does not replace professional planning.'],
                ['No Warranty', 'HERRMANN SARL provides no warranty that configurations, dimensions, material lists or cost estimates are correct or suitable.'],
                ['No Structural Calc.', 'This tool performs no static or building-physics calculations. A structural calculation by a licensed engineer is mandatory before any construction.'],
                ['Verification', 'All outputs must be reviewed by qualified professionals (architects, engineers) before any use.'],
                ['Own Risk', 'Use is entirely at the user\'s own risk. HERRMANN SARL accepts no liability for damages.'],
                ['No Services', 'Providing this configurator does not constitute an offer for planning or construction services.'],
                ['Availability', 'No guarantee of permanent availability or error-free operation.']
            ]
        },
        fr: {
            contactL: 'Contact',
            brand: 'Open Source \u00b7 Modulaire \u00b7 Local',
            title: 'Snap<strong>House</strong> Configurateur',
            sub: 'Un outil gratuit de Michael Herrmann pour tous ceux qui s\u2019int\u00e9ressent au syst\u00e8me WikiHouse.',
            aboutL: '\u00c0 propos',
            aboutT: 'Planifiez et visualisez des maisons bas\u00e9es sur le syst\u00e8me WikiHouse \u2014 gratuit, open source et accessible \u00e0 tous. Choisissez votre syst\u00e8me, configurez taille et toiture et d\u00e9couvrez votre projet en 3D.',
            donL: 'Soutien',
            donT: 'Ce configurateur est mis \u00e0 disposition gratuitement. S\u2019il vous aide, je serais ravi de recevoir votre soutien.',
            donN: 'R\u00e9f\u00e9rence : Don SnapHouse',
            disL: 'Mentions l\u00e9gales',
            accL: 'J\u2019ai lu la clause de non-responsabilit\u00e9 et j\u2019accepte que cet outil est un outil de planification et ne remplace pas un permis de construire ou un calcul de structure.',
            startB: 'Lancer le configurateur',
            foot: 'Outil de planification \u2014 Pas de permis de construire',
            disc: [
                ['Objet', 'Le configurateur SnapHouse est un outil num\u00e9rique de visualisation indicative. Il ne remplace pas une planification professionnelle.'],
                ['Aucune garantie', 'HERRMANN SARL ne garantit pas l\u2019exactitude des configurations, dimensions ou estimations de co\u00fbts.'],
                ['Pas de calcul', 'Aucun calcul statique ou structurel n\u2019est effectu\u00e9. Un calcul par un ing\u00e9nieur agr\u00e9\u00e9 est obligatoire.'],
                ['V\u00e9rification', 'Tous les r\u00e9sultats doivent \u00eatre v\u00e9rifi\u00e9s par des professionnels qualifi\u00e9s.'],
                ['Vos risques', 'L\u2019utilisation se fait aux risques de l\u2019utilisateur.'],
                ['Pas de services', 'Ce configurateur ne constitue pas une offre de services.'],
                ['Disponibilit\u00e9', 'Aucune garantie de disponibilit\u00e9 permanente.']
            ]
        },
        es: {
            contactL: 'Contacto',
            brand: 'Open Source \u00b7 Modular \u00b7 Local',
            title: 'Snap<strong>House</strong> Configurador',
            sub: 'Una herramienta gratuita de Michael Herrmann para todos los interesados en el sistema WikiHouse.',
            aboutL: 'Sobre este proyecto',
            aboutT: 'Planifique y visualice casas basadas en el sistema WikiHouse \u2014 gratuito, de c\u00f3digo abierto y accesible para todos.',
            donL: 'Apoyo',
            donT: 'Este configurador se ofrece de forma gratuita. Si le resulta \u00fatil, agradecer\u00e9 su apoyo.',
            donN: 'Referencia: Donaci\u00f3n SnapHouse',
            disL: 'Aviso legal',
            accL: 'He le\u00eddo la exenci\u00f3n de responsabilidad y acepto que esta herramienta es un instrumento de planificaci\u00f3n.',
            startB: 'Iniciar configurador',
            foot: 'Herramienta de planificaci\u00f3n \u2014 No es un permiso',
            disc: [
                ['Finalidad', 'El Configurador SnapHouse es una herramienta digital de visualizaci\u00f3n orientativa. No sustituye la planificaci\u00f3n profesional.'],
                ['Sin garant\u00eda', 'HERRMANN SARL no garantiza la exactitud de las configuraciones o estimaciones.'],
                ['Sin c\u00e1lculo', 'No realiza ning\u00fan c\u00e1lculo estructural. Es obligatorio un c\u00e1lculo por un ingeniero.'],
                ['Verificaci\u00f3n', 'Todos los resultados deben ser verificados por profesionales cualificados.'],
                ['Su responsabilidad', 'El uso es a riesgo del usuario.'],
                ['Sin servicios', 'No constituye una oferta de servicios.'],
                ['Disponibilidad', 'Sin garant\u00eda de disponibilidad permanente.']
            ]
        },
        pl: {
            contactL: 'Kontakt',
            brand: 'Open Source \u00b7 Modularny \u00b7 Lokalny',
            title: 'Snap<strong>House</strong> Konfigurator',
            sub: 'Darmowe narz\u0119dzie Michaela Herrmanna dla wszystkich zainteresowanych systemem WikiHouse.',
            aboutL: 'O projekcie',
            aboutT: 'Planuj i wizualizuj domy w systemie WikiHouse \u2014 za darmo, otwarte i dla ka\u017cdych. Wybierz system, skonfiguruj rozmiar i dach i zobacz projekt w 3D.',
            donL: 'Wsparcie',
            donT: 'Ten konfigurator jest udost\u0119pniany bezp\u0142atnie. Je\u015bli Ci pomaga, b\u0119d\u0119 wdzi\u0119czny za wsparcie.',
            donN: 'Tytu\u0142em: darowizna SnapHouse',
            disL: 'Informacja prawna',
            accL: 'Przeczyta\u0142em(-am) klauzul\u0119 i akceptuj\u0119, \u017ce to narz\u0119dzie planistyczne nie zast\u0119puje pozwolenia na budow\u0119, oblicze\u0144 konstrukcyjnych ani projektu profesjonalnego.',
            startB: 'Uruchom konfigurator',
            foot: 'Narz\u0119dzie planistyczne \u2014 nie jest pozwoleniem na budow\u0119',
            disc: [
                ['Cel', 'SnapHouse to pomoc w wizualizacji orientacyjnej budynk\u00f3w w systemie WikiHouse. Nie zast\u0119puje profesjonalnego projektowania.'],
                ['Brak gwarancji', 'HERRMANN SARL nie gwarantuje poprawno\u015bci konfiguracji, wymiar\u00f3w, list materia\u0142owych ani koszt\u00f3w.'],
                ['Brak statyki', 'Narz\u0119dzie nie wykonuje oblicze\u0144 statycznych. Przed budow\u0105 wymagane jest obliczenie przez uprawnionego projektanta.'],
                ['Weryfikacja', 'Wyniki musz\u0105 by\u0107 zweryfikowane przez uprawnionych specjalist\u00f3w przed u\u017cyciem.'],
                ['Ryzyko', 'Korzystanie odbywa si\u0119 na w\u0142asne ryzyko.'],
                ['Brak us\u0142ug', 'Udost\u0119pnienie nie stanowi oferty us\u0142ug projektowych lub budowlanych.'],
                ['Dost\u0119pno\u015b\u0107', 'Brak gwarancji ci\u0105g\u0142ej dost\u0119pno\u015bci lub dzia\u0142ania bez b\u0142\u0119d\u00f3w.']
            ]
        }
    };

    var PHASE2_CSS =
        '#sh-legal-fullpage{position:fixed;inset:0;left:0;right:0;width:100%;max-width:100%;z-index:100002;background:#f5f0eb;font-family:\"Segoe UI\",-apple-system,BlinkMacSystemFont,sans-serif;color:#2c2a26;overflow-y:auto;overflow-x:hidden;-webkit-font-smoothing:antialiased;box-sizing:border-box}' +
        '#sh-legal-fullpage *,#sh-legal-fullpage *::before,#sh-legal-fullpage *::after{box-sizing:border-box}' +
        '#sh-legal-fullpage > div{width:100%;max-width:100%;min-width:0;overflow-x:hidden;box-sizing:border-box}' +
        '#sh-legal-fullpage .shl-bg{position:fixed;inset:0;left:0;right:0;width:100%;max-width:100%;background:radial-gradient(ellipse at 20% 80%,rgba(61,90,58,.06) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(107,91,62,.05) 0%,transparent 50%),linear-gradient(175deg,#f5f0eb,#ede6dc 40%,#e8dfd3);pointer-events:none}' +
        '#sh-legal-fullpage .shl-w{position:relative;z-index:1;min-height:100%;width:100%;max-width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;padding:0 16px 28px;box-sizing:border-box}' +
        '#sh-legal-fullpage .shl-tb{width:100%;max-width:580px;min-width:0;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:18px 0 10px}' +
        '#sh-legal-fullpage .sh-herrmann-logo{display:flex;flex-direction:column;align-items:flex-start;line-height:1}' +
        '#sh-legal-fullpage .sh-hl-name{font-size:16px;font-weight:800;letter-spacing:2px;color:#1a1a1a}' +
        '#sh-legal-fullpage .sh-hl-sub{font-size:7.5px;font-weight:500;letter-spacing:1.5px;color:#b8960b;margin-top:2px}' +
        '#sh-legal-fullpage .shl-ls{display:flex;gap:3px;background:rgba(255,255,255,.55);border-radius:7px;padding:3px;border:1px solid #e0d8cc;flex-wrap:wrap;justify-content:flex-end}' +
        '#sh-legal-fullpage .shl-lb{background:none;border:none;padding:5px 8px;font-size:10px;font-weight:600;color:#9a9488;border-radius:5px;cursor:pointer;font-family:inherit}' +
        '#sh-legal-fullpage .shl-lb:hover{color:#6b5b3e;background:rgba(255,255,255,.5)}' +
        '#sh-legal-fullpage .shl-lb.a{background:#fff;color:#6b5b3e;box-shadow:0 1px 3px rgba(0,0,0,.07)}' +
        '#sh-legal-fullpage .shl-h{width:100%;max-width:580px;min-width:0;text-align:center;padding:14px 0 10px}' +
        '#sh-legal-fullpage .shl-hb{font-size:11px;letter-spacing:2.2px;text-transform:uppercase;color:#9a9488;margin-bottom:6px}' +
        '#sh-legal-fullpage .shl-ht{font-size:clamp(21px,4vw,32px);font-weight:300;line-height:1.2;margin-bottom:8px}' +
        '#sh-legal-fullpage .shl-ht strong{font-weight:700;color:#3d5a3a}' +
        '#sh-legal-fullpage .shl-hs{font-size:clamp(12px,2vw,15px);color:#8a847a;max-width:520px;margin:0 auto;line-height:1.6}' +
        '#sh-legal-fullpage .shl-c{width:100%;max-width:580px;min-width:0;background:rgba(255,255,255,.92);border-radius:14px;border:1px solid #e0d8cc;box-shadow:0 6px 30px rgba(0,0,0,.05);margin:8px auto 0;padding:20px 20px 18px;backdrop-filter:blur(12px)}' +
        '#sh-legal-fullpage .shl-s{margin-bottom:18px}' +
        '#sh-legal-fullpage .shl-sl{font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#8a7553;margin-bottom:8px}' +
        '#sh-legal-fullpage .shl-st{font-size:13px;line-height:1.65;color:#8a847a;overflow-wrap:anywhere}' +
        '#sh-legal-fullpage .shl-don{background:linear-gradient(135deg,#f8f5f0,#f2ece3);border:1px solid #e0d8cc;border-radius:10px;padding:14px}' +
        '#sh-legal-fullpage .shl-di{font-size:12px;color:#8a847a;background:rgba(255,255,255,.55);border-radius:7px;padding:11px 13px;line-height:1.65;border:1px solid rgba(224,216,204,.5);margin-top:8px;overflow-wrap:anywhere;word-break:break-word;max-width:100%}' +
        '#sh-legal-fullpage .shl-di strong{color:#2c2a26}' +
        '#sh-legal-fullpage .shl-iban{letter-spacing:.35px}' +
        '#sh-legal-fullpage .shl-dsc-p2{max-height:min(42vh,320px);overflow-y:auto;padding:4px 0;margin-top:4px}' +
        '#sh-legal-fullpage .shl-di-item{display:flex;gap:11px;padding:9px 11px;margin-bottom:6px;background:rgba(255,255,255,.65);border-radius:8px;border:1px solid rgba(224,216,204,.45);max-width:100%;box-sizing:border-box}' +
        '#sh-legal-fullpage .shl-di-txt{flex:1;min-width:0}' +
        '#sh-legal-fullpage .shl-di-num{flex-shrink:0;width:21px;height:21px;border-radius:6px;background:linear-gradient(135deg,#3d5a3a,#4e6e4a);color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}' +
        '#sh-legal-fullpage .shl-di-title{font-size:12px;font-weight:700;color:#3d3b36;margin-bottom:2px}' +
        '#sh-legal-fullpage .shl-di-body{font-size:11.5px;line-height:1.6;color:#7a756c}' +
        '#sh-legal-fullpage .shl-acc{display:flex;gap:11px;align-items:flex-start;margin-top:14px;padding:13px;background:#faf7f3;border-radius:10px;border:2px solid #e0d8cc;cursor:pointer}' +
        '#sh-legal-fullpage .shl-acc input{width:18px;height:18px;flex-shrink:0;margin-top:2px;accent-color:#3d5a3a;cursor:pointer}' +
        '#sh-legal-fullpage .shl-acc span{font-size:12px;line-height:1.55;color:#7a756c;cursor:pointer}' +
        '#sh-legal-fullpage .shl-pa{margin-top:12px}' +
        '#sh-legal-fullpage .shl-btn{display:block;width:100%;padding:13px 20px;border:none;border-radius:10px;font-size:14px;font-weight:600;font-family:inherit;color:#fff;background:#c8c2b8;cursor:not-allowed;opacity:.5}' +
        '#sh-legal-fullpage .shl-btn.en{cursor:pointer;opacity:1;background:linear-gradient(135deg,#3d5a3a,#4a6e47);box-shadow:0 4px 14px rgba(61,90,58,.22)}' +
        '#sh-legal-fullpage .shl-f{width:100%;max-width:580px;min-width:0;text-align:center;padding:22px 8px 8px}' +
        '#sh-legal-fullpage .shl-flogos{display:flex;justify-content:center;align-items:center;gap:22px;margin-bottom:8px;opacity:.52}' +
        '#sh-legal-fullpage .shl-fl{width:26px;height:1px;background:#d4c5a9;margin:0 auto 8px}' +
        '#sh-legal-fullpage .shl-ft{font-size:11px;color:#a09888;line-height:1.6}' +
        '#sh-legal-fullpage .sh-wiki-logo{display:inline-flex;align-items:baseline;gap:1px}' +
        '#sh-legal-fullpage .sh-wl-name{font-size:12px;font-weight:400;color:#8a847a}' +
        '#sh-legal-fullpage .sh-wl-name em{font-style:normal;font-weight:700}' +
        '#sh-legal-fullpage .sh-wl-cc{font-size:7.5px;font-weight:700;color:#8a847a;border:1.5px solid #8a847a;border-radius:50%;width:11px;height:11px;display:inline-flex;align-items:center;justify-content:center;margin-left:1px}' +
        '#sh-legal-fullpage a{color:#3d5a3a}' +
        '@media (max-width:640px){' +
        '#sh-legal-fullpage .shl-w{padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px));padding-bottom:max(28px,env(safe-area-inset-bottom,0px))}' +
        '#sh-legal-fullpage .shl-tb,#sh-legal-fullpage .shl-h,#sh-legal-fullpage .shl-c,#sh-legal-fullpage .shl-f{max-width:100%}' +
        '#sh-legal-fullpage .shl-tb{flex-direction:column;align-items:center;text-align:center;gap:14px}' +
        '#sh-legal-fullpage .sh-herrmann-logo{align-items:center}' +
        '#sh-legal-fullpage .shl-ls{justify-content:center;width:100%;max-width:100%}' +
        '#sh-legal-fullpage .shl-c{width:100%;margin-left:0;margin-right:0;padding:16px 12px 14px}' +
        '#sh-legal-fullpage .shl-h,#sh-legal-fullpage .shl-f{padding-left:0;padding-right:0}' +
        '#sh-legal-fullpage .shl-don{padding:12px}' +
        '#sh-legal-fullpage .shl-dsc-p2{overflow-x:hidden;-webkit-overflow-scrolling:touch;max-width:100%}' +
        '#sh-legal-fullpage .shl-di-title,#sh-legal-fullpage .shl-di-body{overflow-wrap:anywhere;word-break:break-word}' +
        '#sh-legal-fullpage .shl-acc{box-sizing:border-box;max-width:100%;padding:11px}' +
        '#sh-legal-fullpage .shl-iban{word-break:break-all;display:inline-block;max-width:100%;font-size:11px}' +
        '}';

    function _phase2CompanyHtml(lg) {
        var C = window.SH_CONFIG && window.SH_CONFIG.COMPANY;
        var parts = [];
        if (!C) {
            return '<div class="shl-di"><strong>HERRMANN SARL</strong><br>42 Rue d\u2019Emmersweiler<br>57600 Forbach, France<br>SIREN 882 176 530<br>R.C.S. Sarreguemines<br><a href="mailto:contact@herrmann-sarl.fr">contact@herrmann-sarl.fr</a></div>';
        }
        var country = (C.country && C.country[lg]) || (C.country && C.country.de) || '';
        parts.push('<div class="shl-di"><strong>' + _escHtml(C.name) + '</strong><br>');
        parts.push(_escHtml(C.address) + '<br>' + _escHtml(C.zip_city));
        if (country) parts.push(', ' + _escHtml(country));
        parts.push('<br>SIREN ' + _escHtml(C.siren));
        parts.push('<br>R.C.S. Sarreguemines');
        if (C.email) {
            parts.push('<br>E-Mail: <a href="mailto:' + _escAttr(C.email) + '">' + _escHtml(C.email) + '</a>');
        }
        if (C.website) {
            parts.push('<br><a href="' + _escAttr(C.website) + '" target="_blank" rel="noopener noreferrer">' + _escHtml(C.website) + '</a>');
        }
        parts.push('</div>');
        return parts.join('');
    }

    function _phase2BuildDisc(lg) {
        var d = (PHASE2_I[lg] || PHASE2_I.de).disc;
        var out = [];
        for (var i = 0; i < d.length; i++) {
            out.push(
                '<div class="shl-di-item"><div class="shl-di-num">' +
                    (i + 1) +
                    '</div><div class="shl-di-txt"><div class="shl-di-title">' +
                    _escHtml(d[i][0]) +
                    '</div><div class="shl-di-body">' +
                    _escHtml(d[i][1]) +
                    '</div></div></div>'
            );
        }
        return out.join('');
    }

    function persistLegalAndLang(lang) {
        try {
            localStorage.setItem('sh_lang', lang);
            localStorage.setItem('sh_disclaimer_lang', lang);
            localStorage.setItem(
                'herrmann_legal_v1',
                JSON.stringify({
                    version: '1.0.0',
                    lang: lang,
                    accepted: true,
                    timestamp: new Date().toISOString()
                })
            );
            localStorage.setItem('sh_disclaimer_v', '1.0');
        } catch (e) {}
        window.SHO_LANG = window.SHO_LANG || {};
        window.SHO_LANG.code = lang;
        window.SHO = window.SHO || {};
        window.SHO.lang = lang;
        try {
            document.documentElement.lang = lang;
        } catch (e2) {}
    }

    function showLegalFullPage() {
        var p2Lang = shLoadLang();
        var wrap = document.createElement('div');
        wrap.id = 'sh-legal-fullpage';
        document.body.appendChild(wrap);

        var st = document.createElement('style');
        st.textContent = PHASE2_CSS;
        wrap.appendChild(st);

        var main = document.createElement('div');
        wrap.appendChild(main);

        function wikiLogoHtml() {
            return '<div class="sh-wiki-logo"><span class="sh-wl-name">Wiki<em>House</em></span><sup class="sh-wl-cc">cc</sup></div>';
        }

        function herrmannLogoHtml() {
            return '<div class="sh-herrmann-logo"><span class="sh-hl-name">HERRMANN</span><span class="sh-hl-sub">CR\u00c9ATION DE QUALIT\u00c9</span></div>';
        }

        function renderPhase2() {
            var tx = PHASE2_I[p2Lang] || PHASE2_I.de;
            var langs = ['de', 'en', 'fr', 'es', 'pl'];
            var nav = langs
                .map(function (lg) {
                    return (
                        '<button type="button" class="shl-lb' +
                        (lg === p2Lang ? ' a' : '') +
                        '" data-p2l="' +
                        lg +
                        '">' +
                        lg.toUpperCase() +
                        '</button>'
                    );
                })
                .join('');
            var donationHtml =
                '<div class="shl-s">' +
                '<div class="shl-sl">' +
                _escHtml(tx.donL) +
                '</div>' +
                '<div class="shl-don">' +
                '<p class="shl-st">' +
                _escHtml(tx.donT) +
                '</p>' +
                '<div class="shl-di"><strong>HERRMANN SARL</strong><br>' +
                'IBAN: <span class="shl-iban">FR76 3008 7333 4000 0208 9290 249</span><br>' +
                'BIC: CMCI FR PP<br>' +
                'Banque: CIC Forbach<br>' +
                '<span style="font-size:11px;color:#a09888">' +
                _escHtml(tx.donN) +
                '</span></div></div></div>';
            main.innerHTML =
                '<div class="shl-bg"></div>' +
                '<div class="shl-w">' +
                '<header class="shl-tb">' +
                herrmannLogoHtml() +
                '<nav class="shl-ls">' +
                nav +
                '</nav></header>' +
                '<section class="shl-h">' +
                '<p class="shl-hb">' +
                _escHtml(tx.brand) +
                '</p>' +
                '<h1 class="shl-ht">' +
                tx.title +
                '</h1>' +
                '<p class="shl-hs">' +
                _escHtml(tx.sub) +
                '</p></section>' +
                '<div class="shl-c">' +
                '<div class="shl-s"><div class="shl-sl">' +
                _escHtml(tx.contactL) +
                '</div>' +
                _phase2CompanyHtml(p2Lang) +
                '</div>' +
                '<div class="shl-s"><div class="shl-sl">' +
                _escHtml(tx.aboutL) +
                '</div>' +
                '<p class="shl-st">' +
                _escHtml(tx.aboutT) +
                '</p></div>' +
                donationHtml +
                '<div class="shl-s"><div class="shl-sl">' +
                _escHtml(tx.disL) +
                '</div>' +
                '<div class="shl-dsc-p2">' +
                _phase2BuildDisc(p2Lang) +
                '</div></div>' +
                '<label class="shl-acc" for="shlp2-cb">' +
                '<input type="checkbox" id="shlp2-cb">' +
                '<span>' +
                _escHtml(tx.accL) +
                '</span></label>' +
                '<div class="shl-pa">' +
                '<button type="button" class="shl-btn" id="shlp2-go" disabled><span>' +
                _escHtml(tx.startB) +
                '</span></button></div></div>' +
                '<footer class="shl-f">' +
                '<div class="shl-flogos">' +
                herrmannLogoHtml() +
                wikiLogoHtml() +
                '</div><div class="shl-fl"></div>' +
                '<p class="shl-ft">HERRMANN SARL \u00b7 42 Rue d\u2019Emmersweiler \u00b7 57600 Forbach, France<br>' +
                'SIREN 882 176 530 \u00b7 R.C.S. Sarreguemines<br>' +
                _escHtml(tx.foot) +
                '</p></footer></div>';

            var cb = document.getElementById('shlp2-cb');
            var btn = document.getElementById('shlp2-go');
            function syncBtn() {
                var ok = cb && cb.checked;
                if (!btn) return;
                btn.disabled = !ok;
                btn.classList.toggle('en', !!ok);
            }
            if (cb) {
                cb.addEventListener('change', syncBtn);
            }
            syncBtn();
            if (btn) {
                btn.addEventListener('click', function () {
                    if (!cb || !cb.checked) return;
                    persistLegalAndLang(p2Lang);
                    wrap.style.transition = 'opacity .45s ease';
                    wrap.style.opacity = '0';
                    setTimeout(function () {
                        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
                    }, 460);
                });
            }
            main.querySelectorAll('[data-p2l]').forEach(function (b) {
                b.addEventListener('click', function () {
                    var lg = b.getAttribute('data-p2l');
                    if (!lg) return;
                    p2Lang = lg;
                    try {
                        localStorage.setItem('sh_lang', lg);
                    } catch (e1) {}
                    try {
                        document.documentElement.lang = lg;
                    } catch (e2) {}
                    renderPhase2();
                });
            });
        }

        renderPhase2();
    }

    function shApplyRemoteLocale() {
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', 'https://ipwho.is/', true);
            xhr.timeout = 2500;
            xhr.onload = function () {
                try {
                    var d = JSON.parse(xhr.responseText || '{}');
                    var cc = String(d.country_code || '').toUpperCase();
                    var lang =
                        {
                            DE: 'de',
                            AT: 'de',
                            CH: 'de',
                            LI: 'de',
                            FR: 'fr',
                            BE: 'fr',
                            LU: 'fr',
                            ES: 'es',
                            MX: 'es',
                            AR: 'es',
                            CO: 'es',
                            GB: 'en',
                            US: 'en',
                            AU: 'en',
                            NZ: 'en',
                            CA: 'en',
                            IE: 'en',
                            SG: 'en',
                            ZA: 'en',
                            IN: 'en',
                            PL: 'pl'
                        }[cc] || '';
                    if (!lang) return;
                    try {
                        localStorage.setItem('sh_lang', lang);
                    } catch (eStore) {}
                    if (typeof badge !== 'undefined' && badge) {
                        badge.textContent = shLoadT('loading') + ' ...';
                    }
                    try {
                        if (typeof frame !== 'undefined' && frame && frame.contentWindow && frame.contentWindow.applyGuideLanguage) {
                            frame.contentWindow.applyGuideLanguage(lang);
                        }
                    } catch (eFrameLang) {}
                } catch (eParse) {}
            };
            xhr.send();
        } catch (e) {}
    }

    /* ─── Phase 1: alte Loading (wie Backup) ─── */
    var overlay = document.createElement('div');
    overlay.id = 'sh-guide-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;overflow:hidden;';

    var frame = document.createElement('iframe');
    frame.id = 'sh-guide-loading-frame';
    frame.title = 'SnapHouse Guide';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff;';

    try {
        var html = typeof window._SH_GUIDE_HTML_CACHE === 'string' ? window._SH_GUIDE_HTML_CACHE : '';
        if (html.length > 20) {
            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            guideBlobUrl = URL.createObjectURL(blob);
            frame.src = guideBlobUrl;
        }
    } catch (eBlob) {
        try {
            frame.srcdoc = window._SH_GUIDE_HTML_CACHE;
        } catch (e2) {}
    }

    var badge = document.createElement('div');
    badge.id = 'sh-guide-status';
    badge.style.cssText =
        'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:100000;background:rgba(29,29,31,0.88);color:#fff;font:600 12px system-ui,sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 8px 28px rgba(0,0,0,.22);pointer-events:none;transition:opacity .3s ease;';
    badge.textContent = shLoadT('loading') + ' ... 0%';

    var progressDiv = document.createElement('div');
    progressDiv.id = 'sh-guide-progress';
    progressDiv.style.cssText =
        'position:fixed;left:18px;right:18px;bottom:8px;height:4px;z-index:100000;background:rgba(0,0,0,.10);border-radius:999px;overflow:hidden;transition:opacity .3s ease;';
    var progressFill = document.createElement('div');
    progressFill.style.cssText = 'height:100%;width:0%;background:#2C5F2E;transition:width .2s ease;';
    progressDiv.appendChild(progressFill);

    document.body.appendChild(overlay);
    overlay.appendChild(frame);
    document.body.appendChild(badge);
    document.body.appendChild(progressDiv);
    shApplyRemoteLocale();

    function teardownPhase1() {
        if (guideBlobUrl) {
            try {
                URL.revokeObjectURL(guideBlobUrl);
            } catch (e) {}
            guideBlobUrl = null;
        }
        [overlay, badge, progressDiv].forEach(function (el) {
            if (el && el.parentNode) {
                el.parentNode.removeChild(el);
            }
        });
    }

    function tryRevealPhase1() {
        if (guideReady && !pcReady) {
            badge.textContent = shLoadT('almost') + ' ...';
            return;
        }
        if (!pcReady || !guideReady || phase1Closing) {
            return;
        }
        phase1Closing = true;
        overlay.style.transition = 'opacity 0.6s ease';
        overlay.style.opacity = '0';
        badge.style.opacity = '0';
        progressDiv.style.opacity = '0';
        setTimeout(function () {
            teardownPhase1();
            showLegalFullPage();
        }, 700);
    }

    window.__SH_guideReady = function () {
        if (!guideReady) {
            guideReady = true;
        }
        tryRevealPhase1();
    };
    window.addEventListener('message', function (e) {
        if (e.data === 'sh:guide:done') {
            if (!guideReady) {
                guideReady = true;
            }
            tryRevealPhase1();
        }
    });
    app.on('preload:progress', function (value) {
        progressFill.style.width = Math.round(value * 90) + '%';
        if (!guideReady) {
            badge.textContent = shLoadT('loading') + ' ... ' + Math.round(value * 100) + '%';
        }
    });
    app.on('preload:end', function () {
        app.off('preload:progress');
        progressFill.style.width = '95%';
    });
    app.on('start', function () {
        progressFill.style.width = '100%';
        pcReady = true;
        tryRevealPhase1();
    });
});
