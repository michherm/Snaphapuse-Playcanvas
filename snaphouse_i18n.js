// ============================================================================
// SnapHouse — zentrale UI-Übersetzungen (de · en · fr · es · pl)
// PlayCanvas: möglichst VOR snaphouse_konfigurator_ui.js / snaphouse_welcome.js
// ============================================================================
(function (g) {
    'use strict';

    var VALID = { de: 1, en: 1, fr: 1, es: 1, pl: 1 };
    var LABEL = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', pl: 'Polski' };

    function norm(lang) {
        var c = String(lang || 'de').toLowerCase().slice(0, 2);
        return VALID[c] ? c : 'de';
    }

    function readStoredLang() {
        try {
            var a = localStorage.getItem('snaphouse_language');
            var b = localStorage.getItem('sh_lang');
            if (a && VALID[norm(a)]) return norm(a);
            if (b && VALID[norm(b)]) return norm(b);
        } catch (e) {}
        return 'de';
    }

    var I18N = {
        currentLanguage: 'de',
        translations: { de: {}, en: {}, fr: {}, es: {}, pl: {} },
        _ingested: false,
        _missingLogged: {},

        mergeLang: function (lang, map) {
            if (!map || typeof map !== 'object') return;
            lang = norm(lang);
            if (!this.translations[lang]) this.translations[lang] = {};
            var t = this.translations[lang];
            Object.keys(map).forEach(function (k) {
                t[k] = map[k];
            });
        },

        t: function (key, fallback) {
            var lang = norm(this.currentLanguage || 'de');
            var row = this.translations[lang];
            var v = row && row[key];
            if (v !== undefined && v !== '') return v;
            var deRow = this.translations.de;
            var vd = deRow && deRow[key];
            if (vd !== undefined && vd !== '') return vd;
            var mk = lang + '|' + String(key);
            if (!this._missingLogged[mk]) {
                this._missingLogged[mk] = 1;
                console.warn('[i18n missing] lang=' + lang + ' key=' + key);
            }
            if (fallback !== undefined && fallback !== null && String(fallback) !== '') return fallback;
            return key;
        },

        setLanguage: function (lang) {
            var L = String(lang || 'de').toLowerCase().slice(0, 2);
            if (!VALID[L]) return;
            this.currentLanguage = L;
            try {
                localStorage.setItem('snaphouse_language', L);
                localStorage.setItem('sh_lang', L);
            } catch (e) {}
            if (g.SHO_LANG) {
                g.SHO_LANG.code = L;
                g.SHO_LANG.label = LABEL[L] || L;
            }
            try {
                g.document.dispatchEvent(new CustomEvent('snaphouse:languageChanged', { detail: { lang: L } }));
            } catch (e1) {}
            try {
                g.document.dispatchEvent(new Event('sho-lang-changed'));
            } catch (e2) {}
            try {
                if (typeof g.SHO_updateDockLabels === 'function') g.SHO_updateDockLabels();
            } catch (e3) {}
        },

        syncFromStorage: function () {
            var code = readStoredLang();
            this.currentLanguage = code;
            if (g.SHO_LANG) {
                g.SHO_LANG.code = code;
                g.SHO_LANG.label = LABEL[code] || g.SHO_LANG.label || code;
            }
        },

        ingestLegacyDictionary: function (_D) {
            if (!_D || typeof _D !== 'object') return;
            var self = this;
            ['de', 'en', 'fr', 'es', 'pl'].forEach(function (L) {
                if (_D[L] && typeof _D[L] === 'object') self.mergeLang(L, _D[L]);
            });
            this._ingested = true;
            this.syncFromStorage();
            g.SHL_t = function (key, fallback) {
                return self.t(key, fallback);
            };
        }
    };

    var BOOT = {
        de: {
            'boot.start': 'SnapHouse startet…',
            'boot.ready': 'SnapHouse bereit',
            'boot.ui_init': 'UI wird initialisiert…',
            'boot.slow': 'Start dauert länger…',
            'boot.modules': 'Module werden vorbereitet…'
        },
        en: {
            'boot.start': 'SnapHouse starting…',
            'boot.ready': 'SnapHouse ready',
            'boot.ui_init': 'Initializing UI…',
            'boot.slow': 'Startup is taking longer…',
            'boot.modules': 'Preparing modules…'
        },
        fr: {
            'boot.start': 'SnapHouse démarre…',
            'boot.ready': 'SnapHouse prêt',
            'boot.ui_init': 'Initialisation de l’interface…',
            'boot.slow': 'Le démarrage prend plus de temps…',
            'boot.modules': 'Préparation des modules…'
        },
        es: {
            'boot.start': 'SnapHouse se inicia…',
            'boot.ready': 'SnapHouse listo',
            'boot.ui_init': 'Inicializando la interfaz…',
            'boot.slow': 'El inicio tarda más…',
            'boot.modules': 'Preparando módulos…'
        },
        pl: {
            'boot.start': 'SnapHouse się uruchamia…',
            'boot.ready': 'SnapHouse gotowy',
            'boot.ui_init': 'Inicjowanie interfejsu…',
            'boot.slow': 'Uruchamianie trwa dłużej…',
            'boot.modules': 'Przygotowywanie modułów…'
        }
    };
    ['de', 'en', 'fr', 'es', 'pl'].forEach(function (L) {
        I18N.mergeLang(L, BOOT[L] || {});
    });

    var OPENING3 = {
        de: {
            'openings3.cprev_warn': '\u26A0\u202fWarnung',
            'openings3.cprev_ok': '\u2713\u202fOK',
            'openings3.cprev_blocked': '\u2715\u202fGesperrt',
            'openings3.undo_title': 'R\u00fcckg\u00e4ngig: {desc} (Strg+Z)',
            'openings3.undo_empty': 'Nichts r\u00fcckg\u00e4ngig zu machen',
            'openings3.toast_undo': '\u21A9 R\u00fcckg\u00e4ngig: {desc}',
            'openings3.toast_undo_fail': 'R\u00fcckg\u00e4ngig fehlgeschlagen',
            'openings3.toast_removed': '\u00d6ffnung entfernt \u2713',
            'openings3.toast_changed': '\u00d6ffnung ge\u00e4ndert \u2713',
            'openings3.toast_placed': 'Eingebaut \u2713',
            'openings3.toast_corner': 'Ecke \u2014 strukturell gesperrt',
            'openings3.toast_none_here': 'Keine \u00d6ffnung hier',
            'openings3.toast_pos_unknown': 'Position nicht erkannt',
            'openings3.face_front': 'Vorne',
            'openings3.face_back': 'Hinten',
            'openings3.face_left': 'Links',
            'openings3.face_right': 'Rechts',
            'openings3.op_fallback': '\u00d6ffnung',
            'openings3.op_at': ' an '
        },
        en: {
            'openings3.cprev_warn': '\u26A0\u202fWarning',
            'openings3.cprev_ok': '\u2713\u202fOK',
            'openings3.cprev_blocked': '\u2715\u202fBlocked',
            'openings3.undo_title': 'Undo: {desc} (Ctrl+Z)',
            'openings3.undo_empty': 'Nothing to undo',
            'openings3.toast_undo': '\u21A9 Undo: {desc}',
            'openings3.toast_undo_fail': 'Undo failed',
            'openings3.toast_removed': 'Opening removed \u2713',
            'openings3.toast_changed': 'Opening changed \u2713',
            'openings3.toast_placed': 'Placed \u2713',
            'openings3.toast_corner': 'Corner \u2014 structurally blocked',
            'openings3.toast_none_here': 'No opening here',
            'openings3.toast_pos_unknown': 'Position not recognized',
            'openings3.face_front': 'Front',
            'openings3.face_back': 'Back',
            'openings3.face_left': 'Left',
            'openings3.face_right': 'Right',
            'openings3.op_fallback': 'Opening',
            'openings3.op_at': ' on '
        },
        fr: {
            'openings3.cprev_warn': '\u26A0\u202fAttention',
            'openings3.cprev_ok': '\u2713\u202fOK',
            'openings3.cprev_blocked': '\u2715\u202fBloqu\u00e9',
            'openings3.undo_title': 'Annuler : {desc} (Ctrl+Z)',
            'openings3.undo_empty': 'Rien \u00e0 annuler',
            'openings3.toast_undo': '\u21A9 Annul\u00e9 : {desc}',
            'openings3.toast_undo_fail': '\u00c9chec de l\u2019annulation',
            'openings3.toast_removed': 'Ouverture supprim\u00e9e \u2713',
            'openings3.toast_changed': 'Ouverture modifi\u00e9e \u2713',
            'openings3.toast_placed': 'Plac\u00e9 \u2713',
            'openings3.toast_corner': 'Coin \u2014 bloqu\u00e9 structurellement',
            'openings3.toast_none_here': 'Pas d\u2019ouverture ici',
            'openings3.toast_pos_unknown': 'Position non reconnue',
            'openings3.face_front': 'Avant',
            'openings3.face_back': 'Arri\u00e8re',
            'openings3.face_left': 'Gauche',
            'openings3.face_right': 'Droite',
            'openings3.op_fallback': 'Ouverture',
            'openings3.op_at': ' sur '
        },
        es: {
            'openings3.cprev_warn': '\u26A0\u202fAviso',
            'openings3.cprev_ok': '\u2713\u202fOK',
            'openings3.cprev_blocked': '\u2715\u202fBloqueado',
            'openings3.undo_title': 'Deshacer: {desc} (Ctrl+Z)',
            'openings3.undo_empty': 'Nada que deshacer',
            'openings3.toast_undo': '\u21A9 Deshecho: {desc}',
            'openings3.toast_undo_fail': 'No se pudo deshacer',
            'openings3.toast_removed': 'Abertura eliminada \u2713',
            'openings3.toast_changed': 'Abertura cambiada \u2713',
            'openings3.toast_placed': 'Colocado \u2713',
            'openings3.toast_corner': 'Esquina \u2014 bloqueada estructuralmente',
            'openings3.toast_none_here': 'No hay abertura aqu\u00ed',
            'openings3.toast_pos_unknown': 'Posici\u00f3n no reconocida',
            'openings3.face_front': 'Delante',
            'openings3.face_back': 'Detr\u00e1s',
            'openings3.face_left': 'Izquierda',
            'openings3.face_right': 'Derecha',
            'openings3.op_fallback': 'Abertura',
            'openings3.op_at': ' en '
        },
        pl: {
            'openings3.cprev_warn': '\u26A0\u202fOstrze\u017cenie',
            'openings3.cprev_ok': '\u2713\u202fOK',
            'openings3.cprev_blocked': '\u2715\u202fZablokowano',
            'openings3.undo_title': 'Cofnij: {desc} (Ctrl+Z)',
            'openings3.undo_empty': 'Brak czynno\u015bci do cofni\u0119cia',
            'openings3.toast_undo': '\u21A9 Cofni\u0119to: {desc}',
            'openings3.toast_undo_fail': 'Cofni\u0119cie nie powiod\u0142o si\u0119',
            'openings3.toast_removed': 'Usuni\u0119to otw\u00f3r \u2713',
            'openings3.toast_changed': 'Zmieniono otw\u00f3r \u2713',
            'openings3.toast_placed': 'Wstawiono \u2713',
            'openings3.toast_corner': 'Naro\u017cnik \u2014 zablokowany konstrukcyjnie',
            'openings3.toast_none_here': 'Brak otworu w tym miejscu',
            'openings3.toast_pos_unknown': 'Nie rozpoznano pozycji',
            'openings3.face_front': 'Prz\u00f3d',
            'openings3.face_back': 'Ty\u0142',
            'openings3.face_left': 'Lewo',
            'openings3.face_right': 'Prawo',
            'openings3.op_fallback': 'Otw\u00f3r',
            'openings3.op_at': ' na '
        }
    };
    ['de', 'en', 'fr', 'es', 'pl'].forEach(function (L) {
        I18N.mergeLang(L, OPENING3[L] || {});
    });

    // Zentrale UI-Korrekturen (überschreiben ggf. ältere eingebettete Wörterbücher)
    var UI_OVERRIDES = {
        de: { 'order.btn': 'Projekt anfragen' },
        en: { 'order.btn': 'Project enquiry' },
        fr: { 'order.btn': 'Demande de projet' },
        es: { 'order.btn': 'Solicitud de proyecto' },
        pl: { 'order.btn': 'Zapytanie o projekt' }
    };
    ['de', 'en', 'fr', 'es', 'pl'].forEach(function (L) {
        I18N.mergeLang(L, UI_OVERRIDES[L] || {});
    });

    g.SnapHouseI18N = I18N;
    I18N.syncFromStorage();

    if (g.__SH_I18N_EMBED_D) {
        I18N.ingestLegacyDictionary(g.__SH_I18N_EMBED_D);
    }
})(typeof window !== 'undefined' ? window : this);
