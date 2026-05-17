// ============================================================================
// SnapHouse — WELCOME SCREEN + CURRENCY/LANGUAGE DETECTION v2.0
// PlayCanvas Script Name: "snapHouseWelcome"
// ============================================================================

// !! SOFORT setzen — noch bevor initialize() läuft !!
// Verhindert Auto-Build in konfigurator_ui.js, egal welches Script zuerst init läuft
window._SH_WELCOME_LOADED = true;

var SHWelcomeScript = pc.createScript('snapHouseWelcome');

// ── Globale Währungs-/Sprachdaten ────────────────────────────────────────────
window.SHO_CURR = window.SHO_CURR || { sym: '€', code: 'EUR', rate: 1.0, country: 'DE' };
window.SHO_LANG = window.SHO_LANG || { code: 'de', label: 'Deutsch' };
window.SH_ENABLE_REMOTE_LOCALE = (window.SH_ENABLE_REMOTE_LOCALE !== false);
try {
    var _shLangStore = (typeof localStorage !== 'undefined' && (localStorage.getItem('snaphouse_language') || localStorage.getItem('sh_lang'))) || '';
    if (_shLangStore && /^(de|en|fr|es|pl)$/.test(_shLangStore)) window.SHO_LANG.code = _shLangStore;
} catch (e) {}

// ── Länderkarte: ISO-2 → Währung ────────────────────────────────────────────
var _SH_CC2CURR = {
    DE:'EUR', AT:'EUR', FR:'EUR', IT:'EUR', ES:'EUR', NL:'EUR', BE:'EUR',
    LU:'EUR', FI:'EUR', PT:'EUR', IE:'EUR', GR:'EUR', SK:'EUR', SI:'EUR',
    EE:'EUR', LV:'EUR', LT:'EUR', MT:'EUR', CY:'EUR', HR:'EUR',
    GB:'GBP', CH:'CHF', NO:'NOK', SE:'SEK', DK:'DKK', PL:'PLN', CZ:'CZK',
    HU:'HUF', RO:'RON', BG:'BGN', RS:'RSD', TR:'TRY', UA:'UAH',
    US:'USD', CA:'CAD', AU:'AUD', NZ:'NZD', SG:'SGD', HK:'HKD',
    JP:'JPY', CN:'CNY', IN:'INR', BR:'BRL', MX:'MXN', ZA:'ZAR',
    AE:'AED', SA:'SAR', KR:'KRW', TW:'TWD'
};
var _SH_CURR_INFO = {
    EUR:{ sym:'€',   name:'Euro',              rate:1.00  },
    GBP:{ sym:'£',   name:'Britisches Pfund',  rate:0.86  },
    CHF:{ sym:'Fr.', name:'Schweizer Franken', rate:0.97  },
    NOK:{ sym:'kr',  name:'Norweg. Krone',     rate:11.5  },
    SEK:{ sym:'kr',  name:'Schwed. Krone',     rate:11.3  },
    DKK:{ sym:'kr',  name:'Dän. Krone',        rate:7.46  },
    PLN:{ sym:'zł',  name:'Poln. Zloty',       rate:4.30  },
    CZK:{ sym:'Kč',  name:'Tschech. Krone',    rate:25.0  },
    HUF:{ sym:'Ft',  name:'Ung. Forint',       rate:395   },
    USD:{ sym:'$',   name:'US-Dollar',         rate:1.08  },
    CAD:{ sym:'CA$', name:'Kanad. Dollar',     rate:1.47  },
    AUD:{ sym:'A$',  name:'Austr. Dollar',     rate:1.64  },
    NZD:{ sym:'NZ$', name:'NZ-Dollar',         rate:1.79  },
    SGD:{ sym:'S$',  name:'Singapur-Dollar',   rate:1.45  },
    JPY:{ sym:'¥',   name:'Japan. Yen',        rate:162   },
    CNY:{ sym:'¥',   name:'Chines. Yuan',      rate:7.80  },
    INR:{ sym:'₹',   name:'Ind. Rupie',        rate:91.0  },
    BRL:{ sym:'R$',  name:'Brasil. Real',      rate:6.0   },
    ZAR:{ sym:'R',   name:'Südafr. Rand',      rate:20.0  },
    AED:{ sym:'د.إ', name:'Dirham',            rate:3.97  },
    KRW:{ sym:'₩',   name:'Südkor. Won',       rate:1470  }
};
var _SH_CC2LANG = {
    DE:'de', AT:'de', CH:'de', LI:'de',
    GB:'en', US:'en', AU:'en', NZ:'en', CA:'en', IE:'en', SG:'en', ZA:'en', IN:'en',
    FR:'fr', BE:'fr', LU:'fr',
    IT:'it', ES:'es', MX:'es', AR:'es', CO:'es', PT:'pt', BR:'pt', NL:'nl',
    PL:'pl', CZ:'cs', HU:'hu', RO:'ro', SK:'sk', HR:'hr',
    SE:'sv', NO:'nb', DK:'da', FI:'fi',
    JP:'ja', CN:'zh', KR:'ko', TW:'zh',
    RU:'ru', UA:'uk', TR:'tr', GR:'el'
};
var _SH_LANG_LABEL = {
    de:'Deutsch', en:'English', fr:'Français', it:'Italiano', es:'Español',
    pt:'Português', nl:'Nederlands', pl:'Polski', cs:'Čeština', sv:'Svenska',
    nb:'Norsk', da:'Dansk', fi:'Suomi', ja:'日本語', zh:'中文', ko:'한국어',
    tr:'Türkçe', ru:'Русский', uk:'Українська', hu:'Magyar', ro:'Română',     el:'Ελληνικά'
};
try {
    if (window.SHO_LANG && window.SHO_LANG.code && _SH_LANG_LABEL[window.SHO_LANG.code]) {
        window.SHO_LANG.label = _SH_LANG_LABEL[window.SHO_LANG.code];
    }
} catch (e) {}

function SH_setCurrencyForCC(cc) {
    cc = (cc || 'DE').toUpperCase();
    var code = _SH_CC2CURR[cc] || 'EUR';
    var info = _SH_CURR_INFO[code] || _SH_CURR_INFO.EUR;
    var lang = _SH_CC2LANG[cc] || 'de';
    SHO_CURR.code    = code;
    SHO_CURR.sym     = info.sym;
    SHO_CURR.rate    = info.rate;
    SHO_CURR.country = cc;
    SHO_LANG.code    = lang;
    SHO_LANG.label   = _SH_LANG_LABEL[lang] || lang;
    console.log('[SHWelcome] Land='+cc+' Währung='+code+' ('+info.sym+') Sprache='+lang);
    var pel = document.getElementById('sho-price');
    if (pel) pel.dataset.last = '';
    var lb = document.getElementById('sh-lang-badge');
    if (lb) lb.textContent = _SH_LANG_LABEL[lang] || lang;
    var wb = document.getElementById('sh-curr-badge');
    if (wb) wb.textContent = code + ' ' + info.sym;
    if (window.SnapHouseI18N && (lang === 'de' || lang === 'en' || lang === 'fr' || lang === 'es' || lang === 'pl')) {
        window.SnapHouseI18N.setLanguage(lang);
    } else {
        try { document.dispatchEvent(new Event('sho-lang-changed')); } catch(e3) {}
    }
}

/** Statuszeile nach Musterhaus-Laden (kurz, sprachabhängig). */
window.SH_formatTemplateLoaded = function (name) {
    var c = (window.SHO_LANG && window.SHO_LANG.code) || 'de';
    var n = String(name || '');
    var fmt = {
        de: function () { return '\uD83C\uDFE0 ' + n + ' geladen'; },
        en: function () { return '\uD83C\uDFE0 ' + n + ' loaded'; },
        fr: function () { return '\uD83C\uDFE0 ' + n + ' chargé'; },
        es: function () { return '\uD83C\uDFE0 ' + n + ' cargado'; },
        pl: function () { return '\uD83C\uDFE0 Wczytano: ' + n; }
    };
    return (fmt[c] || fmt.de)();
};

function SH_detectLocale() {
    if (window.__SH_LOCALE_DETECTED__) return;
    window.__SH_LOCALE_DETECTED__ = true;
    try {
        var bl = (navigator.language || navigator.userLanguage || 'de-DE');
        var parts = bl.split('-');
        var blCC = parts.length > 1 ? parts[1].toUpperCase() : parts[0].toUpperCase();
        if (_SH_CC2CURR[blCC]) SH_setCurrencyForCC(blCC);
    } catch(e) {}
    // Externe Geo-IP-Calls verursachen im Launch-Host oft CORS/429.
    // Standard: lokale Browser-Locale verwenden, optional manuell aktivierbar.
    if (window.SH_ENABLE_REMOTE_LOCALE === true) {
        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', 'https://ipwho.is/', true);
            xhr.timeout = 2500;
            xhr.onload = function() {
                try {
                    var d = JSON.parse(xhr.responseText);
                    if (d && d.country_code) SH_setCurrencyForCC(d.country_code);
                } catch(ex) {}
            };
            xhr.send();
        } catch(e) {
            console.warn('[SHWelcome] IP-Erkennung fehlgeschlagen:', e);
        }
    }
}

window.SHO_formatPrice = function(eurValue) {
    var c = window.SHO_CURR || { sym:'€', rate:1.0 };
    var val = Math.round(eurValue * c.rate / 1000);
    return val + ' Tsd.\u200a' + c.sym;
};

// ============================================================================
// LOGO AUF DER WIESE (HTML-Overlay über 3D-Canvas)
// ============================================================================
/** Startkarte in die Mitte des PlayCanvas legen (nicht Fenstermitte — sonst schief zur Drehscheibe). */
window.SH_syncWelcomeCardLayout = function () {
    var el = document.getElementById('sh-field-logo');
    if (!el) return;
    var cv = document.getElementById('application-canvas');
    if (!cv) try { cv = document.querySelector('canvas'); } catch (eC) { cv = null; }
    var cx = window.innerWidth * 0.5;
    var cy = window.innerHeight * 0.36;
    if (cv && cv.getBoundingClientRect) {
        var r = cv.getBoundingClientRect();
        if (r.width > 8 && r.height > 8) {
            cx = r.left + r.width * 0.5;
            /* Höher setzen, damit Logo/Mitte der Drehscheibe unter der Karte sichtbar bleibt */
            cy = r.top + r.height * 0.34;
        }
    }
    el.style.left = Math.round(cx) + 'px';
    el.style.top = Math.round(cy) + 'px';
};

window.SH_showFieldLogo = function() {
    if (document.getElementById('sh-field-logo')) return;

    // Logo-URLs aus PlayCanvas-Assets laden
    var logoUrl = '';
    var wikiLogoUrl = '';
    try {
        var app = window.pc && pc.Application && pc.Application.getApplication
            ? pc.Application.getApplication() : null;
        if (app && app.assets) {
            var logoNames = ['herrmann_preview', 'herrmann_preview.png', 'HERRMANN', 'Herrmann'];
            for (var li = 0; li < logoNames.length && !logoUrl; li++) {
                var a = app.assets.find(logoNames[li], 'texture') || app.assets.find(logoNames[li]);
                if (a && a.getFileUrl) logoUrl = a.getFileUrl();
                else if (a && a.file && a.file.url) logoUrl = a.file.url;
            }
            var wikiNames = ['wikihouse_preview', 'wikihouse_preview.png', 'WikiHouse'];
            for (var wi = 0; wi < wikiNames.length && !wikiLogoUrl; wi++) {
                var w = app.assets.find(wikiNames[wi], 'texture') || app.assets.find(wikiNames[wi]);
                if (w && w.getFileUrl) wikiLogoUrl = w.getFileUrl();
                else if (w && w.file && w.file.url) wikiLogoUrl = w.file.url;
            }
        }
    } catch(e) {}
    try {
        var topLogo = document.getElementById('sho-h-logo');
        if (topLogo && topLogo.src) logoUrl = topLogo.src;
    } catch(e2) {}

    function SH_getWelcomeLangCode() {
        var code = '';
        try {
            code = (window.SHO_LANG && window.SHO_LANG.code) || '';
            if (!code && window.SHO_CURR && window.SHO_CURR.country) {
                var cc = String(window.SHO_CURR.country).toUpperCase();
                code = ({DE:'de', FR:'fr', GB:'en', ES:'es', PL:'pl'}[cc]) || '';
            }
            if (!code) {
                var flag = document.getElementById('sho-flag-img');
                var ft = flag ? String(flag.textContent || '').trim().toUpperCase() : '';
                code = ({DE:'de', FR:'fr', GB:'en', ES:'es', PL:'pl'}[ft]) || '';
            }
            if (!code && window.URLSearchParams) {
                code = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase().slice(0, 2);
            }
        } catch(e3) {}
        var nav = ((navigator.language || navigator.userLanguage || 'de') + '').slice(0, 2).toLowerCase();
        var c = (code || nav || 'de').toLowerCase().slice(0, 2);
        return ({ de: 1, en: 1, fr: 1, es: 1, pl: 1 }[c]) ? c : 'de';
    }

    var translations = {
        de: {
            ready: 'WikiHouse Konfigurator ist bereit',
            title: 'Wie möchtest du starten?',
            template: 'Musterhaus wählen',
            own: 'Eigenes Haus'
        },
        en: {
            ready: 'WikiHouse configurator is ready',
            title: 'How would you like to start?',
            template: 'Choose sample house',
            own: 'Custom house'
        },
        fr: {
            ready: 'Le configurateur WikiHouse est prêt',
            title: 'Comment voulez-vous commencer ?',
            template: 'Choisir une maison modèle',
            own: 'Maison personnalisée'
        },
        es: {
            ready: 'El configurador WikiHouse está listo',
            title: '¿Cómo quieres empezar?',
            template: 'Elegir casa modelo',
            own: 'Casa propia'
        },
        pl: {
            ready: 'Konfigurator WikiHouse jest gotowy',
            title: 'Jak chcesz zacząć?',
            template: 'Wybierz dom wzorcowy',
            own: 'Własny projekt domu'
        }
    };
    function SH_getWelcomeText() {
        return translations[SH_getWelcomeLangCode()] || translations.de;
    }
    var tx = SH_getWelcomeText();

    var div = document.createElement('div');
    div.id = 'sh-field-logo';
    div.innerHTML = [
        '<div class="sh-field-card-wrap">',
        '<div class="sh-field-card">',
        '  <div class="sh-field-brand">',
        '    <div class="sh-field-logo-mark">',
        logoUrl
            ? '      <img src="'+logoUrl+'" alt="HERRMANN" />'
            : '      <span class="sh-field-logo-fallback">HERRMANN<small>CREATION DE QUALITE</small></span>',
        '    </div>',
        '    <div class="sh-field-sep"></div>',
        '    <div class="sh-field-snap">Snap<span>House</span></div>',
        wikiLogoUrl ? '    <img class="sh-field-wiki" src="'+wikiLogoUrl+'" alt="WikiHouse" />' : '',
        '  </div>',
        '  <div class="sh-field-kicker" data-sh-welcome-text="ready">'+tx.ready+'</div>',
        '  <div class="sh-field-title" data-sh-welcome-text="title">'+tx.title+'</div>',
        '  <div class="sh-field-actions">',
        '    <button id="sh-field-open-btn" class="sh-field-btn sh-field-primary" type="button">',
        '      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M9 20v-6h6v6"/></svg>',
        '      <span data-sh-welcome-text="template">'+tx.template+'</span>',
        '    </button>',
        '    <button id="sh-field-own-btn" class="sh-field-btn sh-field-secondary" type="button">',
        '      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="m14 7 3 3"/></svg>',
        '      <span data-sh-welcome-text="own">'+tx.own+'</span>',
        '    </button>',
        '  </div>',
        '</div>',
        '</div>',
    ].join('');

    div.style.cssText = [
        'position:fixed;',
        'left:50%;',
        'top:36%;',
        'transform:translate(-50%,-50%);',
        'z-index:5000;',
        'text-align:center;',
        'pointer-events:none;',
        'max-width:min(320px,calc(100vw - 28px));',
        'box-sizing:border-box;'
    ].join('');

    // Keyframe-Animation
    if (!document.getElementById('sh-field-logo-style')) {
        var s = document.createElement('style');
        s.id = 'sh-field-logo-style';
        s.textContent = [
            '#sh-field-logo{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
            '.sh-field-card-wrap{pointer-events:auto;animation:shWelcomeReveal 0.95s cubic-bezier(0.22,1,0.36,1) both;}',
            '@keyframes shWelcomeReveal{0%{opacity:0;transform:scale(0.88) translateY(18px);filter:blur(8px)}55%{filter:blur(0)}100%{opacity:1;transform:scale(1) translateY(0)}}',
            '@keyframes shWelcomeGlow{0%,100%{box-shadow:0 22px 60px rgba(22,34,28,0.20),0 0 0 0 rgba(44,95,46,0)}50%{box-shadow:0 26px 64px rgba(22,34,28,0.24),0 0 32px 2px rgba(44,95,46,0.14)}}',
            '.sh-field-card{width:260px;padding:18px 16px 16px;border-radius:24px;background:rgba(255,255,255,0.96);border:1px solid rgba(226,232,240,0.95);box-shadow:0 22px 60px rgba(22,34,28,0.20),inset 0 1px 0 rgba(255,255,255,0.9);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);color:#1D1D1F;animation:shWelcomeGlow 3.2s ease-in-out 0.4s 2;}',
            '.sh-field-brand{display:flex;align-items:center;justify-content:center;gap:9px;margin-bottom:10px;}',
            '.sh-field-logo-mark{display:flex;align-items:center;justify-content:center;min-width:104px;height:38px;}',
            '.sh-field-logo-mark img{max-width:112px;max-height:38px;object-fit:contain;display:block;}',
            '.sh-field-logo-mark span{font-size:14px;font-weight:900;letter-spacing:0.08em;color:#1D1D1F;line-height:1;}',
            '.sh-field-logo-fallback{display:flex;flex-direction:column;align-items:center;gap:4px;}',
            '.sh-field-logo-fallback small{font-size:5px;font-weight:700;letter-spacing:0.13em;color:#C7A366;}',
            '.sh-field-sep{width:1px;height:22px;background:rgba(29,29,31,0.16);}',
            '.sh-field-snap{font-size:16px;font-weight:850;letter-spacing:-0.04em;white-space:nowrap;}',
            '.sh-field-snap span{color:#2C5F2E;}',
            '.sh-field-wiki{height:18px;max-width:70px;object-fit:contain;opacity:0.78;}',
            '.sh-field-kicker{font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:rgba(29,29,31,0.55);margin-top:2px;}',
            '.sh-field-title{font-size:14px;font-weight:800;color:#1D1D1F;margin:8px 0 14px;}',
            '.sh-field-actions{display:flex;flex-direction:column;gap:9px;}',
            '.sh-field-btn{height:42px;width:100%;border-radius:999px;border:1.5px solid transparent;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;font-weight:800;cursor:pointer;transition:transform .14s ease,box-shadow .14s ease,background .14s ease,border-color .14s ease;font-family:inherit;}',
            '.sh-field-btn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;}',
            '.sh-field-primary{background:#fff;color:#24552A;border-color:rgba(44,95,46,0.28);box-shadow:0 8px 18px rgba(34,79,42,0.14);}',
            '.sh-field-secondary{background:rgba(44,95,46,0.08);color:#2C5F2E;border-color:rgba(44,95,46,0.28);}',
            '.sh-field-btn:hover{transform:translateY(-1px);box-shadow:0 12px 24px rgba(34,79,42,0.22);}',
            '.sh-field-btn:active{transform:translateY(0) scale(0.98);}',
            '@media(max-width:700px){',
            '#sh-field-logo{max-width:min(292px,calc(100vw - 24px))!important;}',
            '.sh-field-card{width:100%;padding:16px 14px 14px;border-radius:22px;}',
            '.sh-field-brand{gap:7px;flex-wrap:wrap;}',
            '.sh-field-wiki{display:none;}',
            '}'
        ].join('\n');
        document.head.appendChild(s);
    }

    document.body.appendChild(div);
    try {
        SH_syncWelcomeCardLayout();
        var _syncWelcome = function () { try { SH_syncWelcomeCardLayout(); } catch (eS) {} };
        window.addEventListener('resize', _syncWelcome);
        window.addEventListener('orientationchange', _syncWelcome);
        if (window.visualViewport && visualViewport.addEventListener) {
            try { visualViewport.addEventListener('resize', _syncWelcome); } catch (eV) {}
        }
        requestAnimationFrame(_syncWelcome);
        setTimeout(_syncWelcome, 120);
        setTimeout(_syncWelcome, 450);
    } catch (eLay0) {}

    function SH_updateWelcomeText() {
        var fresh = SH_getWelcomeText();
        var root = document.getElementById('sh-field-logo');
        if (!root) return;
        root.querySelectorAll('[data-sh-welcome-text]').forEach(function(el) {
            var key = el.getAttribute('data-sh-welcome-text');
            if (fresh[key]) el.textContent = fresh[key];
        });
    }
    SH_updateWelcomeText();
    try { document.addEventListener('sho-lang-changed', SH_updateWelcomeText); } catch(e4) {}
    var syncTries = 0;
    var syncTimer = setInterval(function() {
        syncTries++;
        if (!document.getElementById('sh-field-logo') || syncTries > 30) {
            clearInterval(syncTimer);
            return;
        }
        SH_updateWelcomeText();
    }, 150);

    var openBtn = document.getElementById('sh-field-open-btn');
    if (openBtn) {
        openBtn.addEventListener('click', function() {
            SH_hideFieldLogo();
            SH_showTemplatesModal();
        });
    }

    var ownBtn = document.getElementById('sh-field-own-btn');
    if (ownBtn) {
        ownBtn.addEventListener('click', function() {
            SH_hideFieldLogo();
            window._SH_WELCOME_LOADED = false;
            function tryOpenGeo(attempt) {
                var self = window.SHO && window.SHO._self;
                var openFn = (typeof SHO_openPanel === 'function')
                    ? SHO_openPanel
                    : (typeof window.SHO_openPanel === 'function' ? window.SHO_openPanel : null);
                if (self && openFn) {
                    try { openFn(self, 'geo'); } catch (eO) {}
                    return;
                }
                var dk = document.querySelector('.sho-db[data-s="geo"]');
                if (dk && attempt > 4) {
                    try { dk.click(); } catch (eC) {}
                    return;
                }
                if (attempt < 35) setTimeout(function() { tryOpenGeo(attempt + 1); }, 90);
            }
            tryOpenGeo(0);
        });
    }
};

window.SH_hideFieldLogo = function() {
    var el = document.getElementById('sh-field-logo');
    if (!el) return;
    el.style.transition = 'opacity 0.4s, transform 0.4s';
    el.style.opacity = '0';
    el.style.transform = 'translate(-50%,-55%)';
    setTimeout(function() { if (el.parentNode) el.parentNode.removeChild(el); }, 420);
};

// ============================================================================
// MUSTERHÄUSER — TEMPLATES (vom alten Konfigurator übernommen + erweitert)
// ============================================================================
// Parameter:
//   sys    → SHK._sys    ('250' oder '200')
//   span   → SHK._span   (XXXS|XXS|XS|S|M|L|XL)
//   floors → SHK._etagen (1|2|3)
//   nFloor → SHK._nFloor (Länge in Module: mm/600)
//   roof   → SHK._roofType ('saddle'|'flat10'|'flat')
//   wallH  → SHK._wallH / _wallHArr[0] (S|M|L|XL)
//   pult   → SHK._wallHPult (0|1)  – nur für flat10
var SH_TEMPLATES = [
    {
        id: 'efh_eg',
        emoji: '🏠',
        badge: 'Beliebt',
        name: 'Einfamilienhaus EG',
        desc: 'Kompaktes Erdgeschoss mit Giebeldach — ideal als Wohnhaus oder Bungalow.',
        specs: ['Skylark 250', '9,6 × 6,6 m', '1 Etage', 'Giebel 42°'],
        priceEUR: 72000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:6, catKey:'win-2'},
            {face:'south', floor:0, slot:11, catKey:'win-2'},
            {face:'north', floor:0, slot:4, catKey:'win-2'},
            {face:'north', floor:0, slot:10, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'west',  floor:0, slot:2, catKey:'win-1'}
        ],
        p: { sys:'250', span:'L',  floors:1, nFloor:16, roof:'saddle', wallH:'M', pult:0 }
    },
    {
        id: 'efh_og',
        emoji: '🏡',
        badge: null,
        name: 'Einfamilienhaus EG+OG',
        desc: 'Zweistöckiges Wohnhaus mit Giebeldach — Klassiker für Familien.',
        specs: ['Skylark 250', '9,6 × 6,6 m', '2 Etagen', 'Giebel 42°'],
        priceEUR: 118000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:7, catKey:'win-2'},
            {face:'north', floor:0, slot:4, catKey:'win-2'},
            {face:'north', floor:0, slot:10, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'west',  floor:0, slot:2, catKey:'win-1'},
            {face:'south', floor:1, slot:3, catKey:'win-2'},
            {face:'south', floor:1, slot:8, catKey:'win-2'},
            {face:'south', floor:1, slot:12, catKey:'win-1'},
            {face:'north', floor:1, slot:3, catKey:'win-2'},
            {face:'north', floor:1, slot:9, catKey:'win-2'},
            {face:'east',  floor:1, slot:2, catKey:'win-1'},
            {face:'west',  floor:1, slot:2, catKey:'win-1'}
        ],
        p: { sys:'250', span:'L',  floors:2, nFloor:16, roof:'saddle', wallH:'M', pult:0 }
    },
    {
        id: 'gartenhaus',
        emoji: '🌿',
        badge: 'Einfach',
        name: 'Gartenhaus',
        desc: 'Kompaktes Gartenhaus — perfekt als Gerätehaus, Atelier oder Rückzugsort.',
        specs: ['Skylark 200', '4,8 × 3,6 m', '1 Etage', 'Flachdach 1°'],
        priceEUR: 28000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:5, catKey:'win-1'},
            {face:'north', floor:0, slot:3, catKey:'win-1'}
        ],
        p: { sys:'200', span:'XS', floors:1, nFloor:8,  roof:'flat1', wallH:'M', pult:0 }
    },
    {
        id: 'sauna',
        emoji: '🧖',
        badge: 'Wellness',
        name: 'Sauna & Wellness',
        desc: 'Kleine Sauna mit Vorraum — kompaktes Wellness-Häuschen für den Garten.',
        specs: ['Skylark 200', '3,6 × 2,4 m', '1 Etage', 'Flachdach'],
        priceEUR: 18000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'north', floor:0, slot:2, catKey:'win-1'}
        ],
        p: { sys:'200', span:'XXXS', floors:1, nFloor:6, roof:'flat', wallH:'S', pult:0 }
    },
    {
        id: 'workspace',
        emoji: '💼',
        badge: 'HomeOffice',
        name: 'Workspace / Büro',
        desc: 'Modernes Pultdach-Büro — lichtdurchflutet und produktiv im Garten.',
        specs: ['Skylark 250', '7,2 × 4,8 m', '1 Etage', 'Pultdach 10°'],
        priceEUR: 52000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:6, catKey:'win-2'},
            {face:'south', floor:0, slot:10, catKey:'win-1'},
            {face:'north', floor:0, slot:5, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'}
        ],
        p: { sys:'250', span:'M',  floors:1, nFloor:12, roof:'flat10', wallH:'M', pult:1 }
    },
    {
        id: 'loft',
        emoji: '🌙',
        badge: 'Modern',
        name: 'Loft / Studio',
        desc: 'Hohe Wände, offener Grundriss, Pultdach 10° — urban und großzügig.',
        specs: ['Skylark 250', '8,4 × 5,4 m', '1 Etage', 'Pultdach 10°'],
        priceEUR: 67000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:6, catKey:'win-2'},
            {face:'south', floor:0, slot:11, catKey:'win-2'},
            {face:'north', floor:0, slot:6, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'west',  floor:0, slot:2, catKey:'win-1'}
        ],
        p: { sys:'250', span:'L',  floors:1, nFloor:14, roof:'flat10', wallH:'XL', pult:1 }
    },
    {
        id: 'ferienhaus',
        emoji: '🏕️',
        badge: 'Tiny',
        name: 'Ferienhaus / Tiny House',
        desc: 'Kompaktes Tiny House mit Giebeldach — minimalistisch und gemütlich.',
        specs: ['Skylark 200', '6,0 × 3,6 m', '1 Etage', 'Giebel 42°'],
        priceEUR: 32000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:5, catKey:'win-2'},
            {face:'north', floor:0, slot:4, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'roof-front', floor:0, slot:3, catKey:'sky-s'}
        ],
        p: { sys:'200', span:'XS', floors:1, nFloor:10, roof:'saddle', wallH:'S', pult:0 }
    },
    {
        id: 'scheune',
        emoji: '🌾',
        badge: 'Groß',
        name: 'Scheune / Atelier',
        desc: 'Großzügige Scheune mit hohem Giebeldach — Atelier, Werkstatt oder Lager.',
        specs: ['Skylark 250', '12,0 × 6,6 m', '1 Etage', 'Giebel 42°'],
        priceEUR: 95000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'south', floor:0, slot:8, catKey:'win-2'},
            {face:'south', floor:0, slot:14, catKey:'win-2'},
            {face:'north', floor:0, slot:6, catKey:'win-2'},
            {face:'north', floor:0, slot:13, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'west',  floor:0, slot:2, catKey:'win-1'}
        ],
        p: { sys:'250', span:'L',  floors:1, nFloor:20, roof:'saddle', wallH:'L', pult:0 }
    },
    {
        id: 'garage',
        emoji: '🚗',
        badge: 'Garage',
        name: 'Garage / Carport',
        desc: 'Garage mit Pultdach — großzügig und funktional.',
        specs: ['Skylark 250', '7,2 × 6,6 m', '1 Etage', 'Pultdach 10°'],
        priceEUR: 58000,
        includeBaseFloor: false,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-2'},
            {face:'north', floor:0, slot:4, catKey:'win-1'}
        ],
        p: { sys:'250', span:'L',  floors:1, nFloor:12, roof:'flat10', wallH:'L', pult:1 }
    },
    {
        id: 'aufstockung',
        emoji: '🏗️',
        badge: 'Anbau',
        name: 'Aufstockung / DG',
        desc: 'Aufstockung ohne Boden — Dachgeschoss auf bestehendes Gebäude.',
        specs: ['Skylark 250', '7,2 × 4,8 m', '1 Etage', 'Giebel 42°'],
        priceEUR: 43000,
        includeBaseFloor: false,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'win-2'},
            {face:'south', floor:0, slot:7, catKey:'win-2'},
            {face:'north', floor:0, slot:4, catKey:'win-2'},
            {face:'east',  floor:0, slot:2, catKey:'win-1'},
            {face:'roof-front', floor:0, slot:3, catKey:'sky-s'}
        ],
        p: { sys:'250', span:'M',  floors:1, nFloor:12, roof:'saddle', wallH:'M', pult:0 }
    },
    {
        id: 'anbau',
        emoji: '🧱',
        badge: 'Anbau',
        name: 'Anbau / Erweiterung',
        desc: 'Kompakter Anbau mit Flachdach — Nebenraum oder Werkstatt.',
        specs: ['Skylark 200', '4,8 × 3,6 m', '1 Etage', 'Flachdach'],
        priceEUR: 22000,
        includeBaseFloor: true,
        openings: [
            {face:'south', floor:0, slot:2, catKey:'door-1'},
            {face:'north', floor:0, slot:3, catKey:'win-1'}
        ],
        p: { sys:'200', span:'XS', floors:1, nFloor:8,  roof:'flat',   wallH:'M', pult:0 }
    }
];

function SH_templateCalcBlockEUR(key, qty) {
    qty = Number(qty || 0);
    if (!qty || !window.SH_KALK_DATA || !window.SH_KALK_DATA[key]) return 0;
    var d = window.SH_KALK_DATA[key];
    var k = window.SH_HERRMANN_PRICE_VALUES || window.SH_KALK || {};
    var woodRate = k.wood === 'sph' ? (k.pWoodSph || k.pWood || 0) : (k.pWoodOsb || k.pWood || 0);
    var insKey = k.insul || d.it || 'mw';
    var insRate = (insKey === 'hw' || insKey === 'h') ? (k.pInsHw || 0)
        : (insKey === 'pe' || insKey === 'p') ? (k.pInsPe || k.pI200 || 0)
        : (k.pInsMw || k.pI250 || 0);
    var net = (Number(d.sh||0) * woodRate) +
        (Number(d.im||0) * insRate) +
        (Number(d.fp||0) * Number(k.pNails||0)) +
        (Number(d.mh||0) * Number(k.pMach||0)) +
        (Number(d.mh||0) * Number(k.kwhPerMachHour||0) * Number(k.pKwh||0)) +
        (Number(d.ah||0) * Number(k.pLabour||0));
    return net * qty * (1 + Number(k.pVAT || 19) / 100);
}

function SH_templatePriceEUR(tpl) {
    if (!tpl || !tpl.p || !window.SH_KALK_DATA) return tpl && tpl.priceEUR ? tpl.priceEUR : 0;
    var p = tpl.p, sys = String(p.sys || '250');
    var prefix = 'SKYLARK' + sys + '_';
    var span = p.span || 'M';
    var wallH = p.wallH || 'M';
    var floors = Math.max(1, parseInt(p.floors,10) || 1);
    var nFloor = Math.max(1, parseInt(p.nFloor,10) || 1);
    var sideSlots = {XXXS:4,XXS:5,XS:6,S:7,M:8,L:9}[span] || 8;
    var qty = {};
    function add(key, n){ if(key && n) qty[key] = (qty[key] || 0) + n; }
    add(prefix + 'WALL-' + wallH, floors * (2 * nFloor + 2 * sideSlots));
    add(prefix + 'CORNER-' + wallH, floors * 4);
    if (tpl.includeBaseFloor !== false) {
        add(prefix + 'FLOOR-' + span + '-0', nFloor);
        add(prefix + 'END-' + span + '-0', 2);
    }
    for (var f=1; f<floors; f++) {
        add(prefix + 'FLOOR-' + span + '-1', nFloor);
        add(prefix + 'END-' + span + '-1', 2);
    }
    if (p.roof === 'saddle') {
        add(sys === '200' ? (prefix + 'ROOF-42-' + span) : (prefix + 'ROOF-' + span + '42'), nFloor);
        if (sys === '200') {
            add(prefix + 'VERGE-' + span, 1);
            add(prefix + 'VERGE+' + span, 1);
        }
    } else if (p.roof === 'flat10') {
        add(sys === '200' ? (prefix + 'ROOF-' + span) : (prefix + 'ROOF-' + span + '10'), nFloor);
    } else {
        add(prefix + 'FLOOR-' + span + '-1', nFloor);
    }
    var whForOpening = wallH;
    (tpl.openings || []).forEach(function(op) {
        if (!op || !op.catKey) return;
        if (op.catKey.indexOf('win-2') === 0) add(prefix + 'WINDOW-' + whForOpening + '2', 1);
        else if (op.catKey.indexOf('win-') === 0) add(prefix + 'WINDOW-' + whForOpening + '1', 1);
        else if (op.catKey === 'door-2') add(prefix + 'DOOR-' + whForOpening + '2', 1);
        else if (op.catKey.indexOf('door-') === 0) add(prefix + 'DOOR-' + whForOpening + '1', 1);
        else if (op.catKey.indexOf('sky') === 0) add(prefix + 'SKYLIGHT-' + span, 1);
    });
    var total = 0;
    Object.keys(qty).forEach(function(key){ total += SH_templateCalcBlockEUR(key, qty[key]); });
    return total || tpl.priceEUR || 0;
}

var SH_TEMPLATE_I18N = {
    de: {
        title:'Musterhaus wählen',
        subtitle:'Starte mit einem fertigen Entwurf und passe ihn nach deinen Wünschen an.',
        own:'Eigene Konfiguration',
        floorToggle:'Bodenplatte vorhanden / Boden ausblenden',
        floorOff:'ohne Boden',
        pricePrefix:'~',
        priceUnit:'Tsd.',
        specs:{floor1:'1 Etage',floor2:'2 Etagen',gable:'Giebel 42°',flat:'Flachdach',pult:'Pultdach 10°'},
        badges:{beliebt:'Beliebt',einfach:'Einfach',wellness:'Wellness',homeoffice:'HomeOffice',modern:'Modern',tiny:'Tiny',gross:'Groß',garage:'Garage',anbau:'Anbau'},
        templates:{
            efh_eg:{name:'Einfamilienhaus EG',desc:'Kompaktes Erdgeschoss mit Giebeldach — ideal als Wohnhaus oder Bungalow.'},
            efh_og:{name:'Einfamilienhaus EG+OG',desc:'Zweistöckiges Wohnhaus mit Giebeldach — Klassiker für Familien.'},
            gartenhaus:{name:'Gartenhaus',desc:'Kompaktes Gartenhaus — perfekt als Gerätehaus, Atelier oder Rückzugsort.'},
            sauna:{name:'Sauna & Wellness',desc:'Kleine Sauna mit Vorraum — kompaktes Wellness-Häuschen für den Garten.'},
            workspace:{name:'Workspace / Büro',desc:'Modernes Pultdach-Büro — lichtdurchflutet und produktiv im Garten.'},
            loft:{name:'Loft / Studio',desc:'Hohe Wände, offener Grundriss, Pultdach 10° — urban und großzügig.'},
            ferienhaus:{name:'Ferienhaus / Tiny House',desc:'Kompaktes Tiny House mit Giebeldach — minimalistisch und gemütlich.'},
            scheune:{name:'Scheune / Atelier',desc:'Großzügige Scheune mit hohem Giebeldach — Atelier, Werkstatt oder Lager.'},
            garage:{name:'Garage / Carport',desc:'Garage mit Pultdach — großzügig und funktional.'},
            aufstockung:{name:'Aufstockung / DG',desc:'Aufstockung ohne Boden — Dachgeschoss auf bestehendes Gebäude.'},
            anbau:{name:'Anbau / Erweiterung',desc:'Kompakter Anbau mit Flachdach — Nebenraum oder Werkstatt.'}
        }
    },
    en: {
        title:'Choose a sample house',
        subtitle:'Start from a ready-made design and adapt it to your needs.',
        own:'Custom configuration',
        floorToggle:'Existing slab / hide floor',
        floorOff:'no floor',
        pricePrefix:'~',
        priceUnit:'k',
        specs:{floor1:'1 floor',floor2:'2 floors',gable:'Gable 42°',flat:'Flat roof',pult:'Mono-pitch 10°'},
        badges:{beliebt:'Popular',einfach:'Simple',wellness:'Wellness',homeoffice:'Home office',modern:'Modern',tiny:'Tiny',gross:'Large',garage:'Garage',anbau:'Extension'},
        templates:{
            efh_eg:{name:'Single-storey house',desc:'Compact ground-floor home with gable roof — ideal as a house or bungalow.'},
            efh_og:{name:'Two-storey family house',desc:'Classic two-storey family house with gable roof.'},
            gartenhaus:{name:'Garden house',desc:'Compact garden building — for storage, studio or retreat.'},
            sauna:{name:'Sauna & wellness',desc:'Small sauna with anteroom — compact wellness cabin for the garden.'},
            workspace:{name:'Workspace / office',desc:'Modern mono-pitch office — bright and productive in the garden.'},
            loft:{name:'Loft / studio',desc:'Tall walls, open plan, mono-pitch roof — spacious and modern.'},
            ferienhaus:{name:'Holiday / tiny house',desc:'Compact tiny house with gable roof — minimal and cosy.'},
            scheune:{name:'Barn / studio',desc:'Large barn with high gable roof — studio, workshop or storage.'},
            garage:{name:'Garage / carport',desc:'Garage with mono-pitch roof — generous and functional.'},
            aufstockung:{name:'Rooftop extension',desc:'Upper-floor addition without floor slab — for existing buildings.'},
            anbau:{name:'Annex / extension',desc:'Compact flat-roof extension — utility room or workshop.'}
        }
    },
    fr: {
        title:'Choisir une maison modèle',
        subtitle:'Partez d’un modèle prêt à l’emploi et adaptez-le à votre projet.',
        own:'Configuration personnalisée',
        floorToggle:'Dalle existante / masquer le plancher',
        floorOff:'sans plancher',
        pricePrefix:'~',
        priceUnit:'k',
        specs:{floor1:'1 étage',floor2:'2 étages',gable:'Toit à deux pans 42°',flat:'Toit plat',pult:'Toit monopente 10°'},
        badges:{beliebt:'Populaire',einfach:'Simple',wellness:'Bien-être',homeoffice:'Bureau',modern:'Moderne',tiny:'Tiny',gross:'Grand',garage:'Garage',anbau:'Extension'},
        templates:{
            efh_eg:{name:'Maison plain-pied',desc:'Rez-de-chaussée compact avec toit à deux pans — idéal comme maison ou bungalow.'},
            efh_og:{name:'Maison familiale R+1',desc:'Maison familiale classique à deux niveaux avec toit à deux pans.'},
            gartenhaus:{name:'Maison de jardin',desc:'Petit bâtiment de jardin — rangement, atelier ou espace de retrait.'},
            sauna:{name:'Sauna & bien-être',desc:'Petit sauna avec vestibule — cabane bien-être compacte pour le jardin.'},
            workspace:{name:'Workspace / bureau',desc:'Bureau moderne à toit monopente — lumineux et productif dans le jardin.'},
            loft:{name:'Loft / studio',desc:'Murs hauts, plan ouvert, toit monopente 10° — spacieux et moderne.'},
            ferienhaus:{name:'Maison de vacances / tiny house',desc:'Tiny house compacte avec toit à deux pans — minimaliste et chaleureuse.'},
            scheune:{name:'Grange / atelier',desc:'Grande grange avec haut toit à deux pans — atelier, workshop ou stockage.'},
            garage:{name:'Garage / carport',desc:'Garage à toit monopente — généreux et fonctionnel.'},
            aufstockung:{name:'Surélévation / combles',desc:'Surélévation sans plancher — étage posé sur un bâtiment existant.'},
            anbau:{name:'Annexe / extension',desc:'Extension compacte à toit plat — local annexe ou atelier.'}
        }
    },
    es: {
        title:'Elegir casa modelo',
        subtitle:'Empieza con un diseño preparado y adáptalo a tus necesidades.',
        own:'Configuración propia',
        floorToggle:'Losa existente / ocultar suelo',
        floorOff:'sin suelo',
        pricePrefix:'~',
        priceUnit:'k',
        specs:{floor1:'1 planta',floor2:'2 plantas',gable:'Cubierta a dos aguas 42°',flat:'Cubierta plana',pult:'Cubierta inclinada 10°'},
        badges:{beliebt:'Popular',einfach:'Simple',wellness:'Wellness',homeoffice:'Oficina',modern:'Moderno',tiny:'Tiny',gross:'Grande',garage:'Garaje',anbau:'Anexo'},
        templates:{
            efh_eg:{name:'Casa de una planta',desc:'Planta baja compacta con cubierta a dos aguas — ideal como vivienda o bungalow.'},
            efh_og:{name:'Casa familiar de dos plantas',desc:'Casa familiar clásica de dos niveles con cubierta a dos aguas.'},
            gartenhaus:{name:'Casa de jardín',desc:'Construcción compacta para jardín — almacén, taller o refugio.'},
            sauna:{name:'Sauna & wellness',desc:'Pequeña sauna con antesala — cabina wellness compacta para el jardín.'},
            workspace:{name:'Workspace / oficina',desc:'Oficina moderna con cubierta inclinada — luminosa y productiva en el jardín.'},
            loft:{name:'Loft / estudio',desc:'Muros altos, planta abierta y cubierta inclinada 10° — amplio y moderno.'},
            ferienhaus:{name:'Casa de vacaciones / tiny house',desc:'Tiny house compacta con cubierta a dos aguas — minimalista y acogedora.'},
            scheune:{name:'Granero / taller',desc:'Granero amplio con cubierta alta a dos aguas — taller, estudio o almacén.'},
            garage:{name:'Garaje / carport',desc:'Garaje con cubierta inclinada — amplio y funcional.'},
            aufstockung:{name:'Ampliación superior',desc:'Elevación sin suelo — planta sobre edificio existente.'},
            anbau:{name:'Anexo / ampliación',desc:'Anexo compacto con cubierta plana — sala auxiliar o taller.'}
        }
    }
};

var SH_TEMPLATE_BADGE_KEY = {
    'Beliebt':'beliebt',
    'Einfach':'einfach',
    'Wellness':'wellness',
    'HomeOffice':'homeoffice',
    'Modern':'modern',
    'Tiny':'tiny',
    'Groß':'gross',
    'Garage':'garage',
    'Anbau':'anbau'
};

function SH_templateLang() {
    var code = (window.SHO_LANG && SHO_LANG.code) || 'de';
    code = String(code || 'de').toLowerCase();
    return SH_TEMPLATE_I18N[code] ? code : 'de';
}

function SH_templateText() {
    return SH_TEMPLATE_I18N[SH_templateLang()] || SH_TEMPLATE_I18N.de;
}

function SH_templateDisplay(tpl) {
    var tx = SH_templateText();
    var tr = (tx.templates && tx.templates[tpl.id]) || {};
    var specs = (tpl.specs || []).slice();
    if (tx.specs) {
        specs = specs.map(function(s) {
            if (s === '1 Etage') return tx.specs.floor1;
            if (s === '2 Etagen') return tx.specs.floor2;
            if (s === 'Giebel 42°') return tx.specs.gable;
            if (s === 'Flachdach') return tx.specs.flat;
            if (s === 'Pultdach 10°') return tx.specs.pult;
            return s;
        });
    }
    var badge = '';
    if (tpl.badge && tx.badges) {
        var bk = SH_TEMPLATE_BADGE_KEY[tpl.badge] || tpl.badge;
        badge = tx.badges[bk] || tpl.badge;
    }
    return {
        name: tr.name || tpl.name,
        desc: tr.desc || tpl.desc,
        specs: specs,
        badge: badge
    };
}

// ============================================================================
// CSS FÜR TEMPLATES-MODAL (orientiert am alten Konfigurator)
// ============================================================================
function SH_injectTemplateCSS() {
    if (document.getElementById('sh-tpl-style')) return;
    var s = document.createElement('style');
    s.id = 'sh-tpl-style';
    s.textContent = [
        '#sh-tpl-overlay{position:fixed;inset:0;z-index:20500;display:flex;align-items:flex-start;',
        '  justify-content:center;padding-top:52px;pointer-events:auto;}',
        '#sh-tpl-backdrop{position:absolute;inset:0;background:rgba(12,28,18,0.62);',
        '  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}',
        '#sh-tpl-modal{position:relative;z-index:1;background:rgba(255,255,255,0.96);border:1px solid rgba(226,232,240,0.95);border-radius:24px;',
        '  padding:26px 30px 22px;max-width:860px;width:96%;max-height:84vh;overflow-y:auto;',
        '  box-shadow:0 32px 100px rgba(22,34,28,0.30),inset 0 1px 0 rgba(255,255,255,0.9);',
        '  animation:shTplIn 0.32s cubic-bezier(0.34,1.4,0.64,1) both;',
        '  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
        '@keyframes shTplIn{from{opacity:0;transform:translateY(18px) scale(0.97)}',
        '  to{opacity:1;transform:translateY(0) scale(1)}}',
        '#sh-tpl-modal h2{margin:0 0 4px;font-size:1.35rem;font-weight:900;color:#1D1D1F;letter-spacing:-0.02em;display:flex;align-items:center;gap:9px;}',
        '#sh-tpl-modal h2 .sh-tpl-icon{width:24px;height:24px;color:#2C5F2E;}',
        '#sh-tpl-modal p{margin:0 0 20px;font-size:0.78rem;color:#8E8E93;}',
        '.sh-tpl-close{position:absolute;top:14px;right:14px;width:34px;height:34px;',
        '  border-radius:50%;background:#F2F2F7;border:none;cursor:pointer;',
        '  font-size:18px;color:#555;display:flex;align-items:center;justify-content:center;',
        '  transition:0.15s;}',
        '.sh-tpl-close:hover{background:#FFE8D5;color:#C8561E;transform:rotate(90deg);}',
        '.sh-tpl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:12px;}',
        '@media(max-width:600px){.sh-tpl-grid{grid-template-columns:repeat(2,1fr);gap:9px;}}',
        '.sh-tpl-card{border:1.5px solid #E2E8E2;border-radius:18px;cursor:pointer;',
        '  background:#fff;overflow:hidden;transition:0.18s;position:relative;box-shadow:0 2px 10px rgba(22,34,28,0.04);}',
        '.sh-tpl-card:hover{border-color:#2C5F2E;',
        '  box-shadow:0 6px 24px rgba(44,95,46,0.18);transform:translateY(-3px);}',
        '.sh-tpl-preview{height:95px;display:flex;align-items:center;justify-content:center;',
        '  background:linear-gradient(145deg,#F8FFF8,#EEF7EE);color:#2C5F2E;',
        '  border-bottom:1px solid #EAEDF2;}',
        '.sh-tpl-card:hover .sh-tpl-preview{background:linear-gradient(145deg,#F0FAF0,#E4F4E4);}',
        '.sh-tpl-icon{width:46px;height:46px;display:block;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;}',
        '.sh-tpl-icon-fill{fill:rgba(44,95,46,0.10);stroke:currentColor;}',
        '.sh-tpl-info{padding:10px 12px 12px;}',
        '.sh-tpl-name{font-size:0.77rem;font-weight:800;color:#1D1D1F;margin-bottom:3px;}',
        '.sh-tpl-desc{font-size:0.67rem;color:#8E8E93;line-height:1.35;margin-bottom:7px;}',
        '.sh-tpl-specs{display:flex;gap:4px;flex-wrap:wrap;}',
        '.sh-tpl-spec{font-size:0.62rem;font-weight:700;background:#F0F7F0;color:#2C5F2E;',
        '  padding:2px 6px;border-radius:4px;}',
        '.sh-tpl-badge{position:absolute;top:8px;right:8px;font-size:0.58rem;font-weight:800;',
        '  background:#2C5F2E;color:#fff;padding:3px 8px;border-radius:999px;box-shadow:0 3px 10px rgba(44,95,46,0.18);}',
        '.sh-tpl-price{font-size:0.68rem;font-weight:700;color:#2C5F2E;margin-top:5px;}',
        '.sh-tpl-floor{margin-top:8px;padding-top:7px;border-top:1px solid rgba(44,95,46,0.12);font-size:0.62rem;color:#4b6353;display:flex;gap:5px;align-items:flex-start;line-height:1.25;}',
        '.sh-tpl-floor input{accent-color:#2C5F2E;margin-top:1px;flex:0 0 auto;}',
        '.sh-tpl-footer{display:flex;align-items:center;justify-content:space-between;',
        '  border-top:1px solid #F0F0F5;padding-top:14px;margin-top:16px;gap:10px;}',
        '.sh-tpl-own{background:#fff;border:1.5px solid rgba(44,95,46,0.28);border-radius:999px;',
        '  padding:9px 18px;font-size:0.75rem;font-weight:800;color:#2C5F2E;cursor:pointer;',
        '  transition:0.15s;font-family:inherit;}',
        '.sh-tpl-own:hover{border-color:#2C5F2E;box-shadow:0 8px 18px rgba(34,79,42,0.14);transform:translateY(-1px);}',
        '.sh-tpl-locale{display:flex;align-items:center;gap:6px;font-size:0.65rem;color:#A0A0A5;}',
        '.sh-tpl-locale select{border:none;background:transparent;font-size:0.65rem;',
        '  color:#6E6E73;cursor:pointer;outline:none;padding:2px 4px;border-radius:4px;',
        '  font-family:inherit;}',
        '.sh-tpl-locale select:hover{background:#F5F5F7;}',
        '@media(max-width:700px){',
        '  #sh-tpl-overlay{padding:14px 10px calc(14px + env(safe-area-inset-bottom,0px));align-items:flex-start;}',
        '  #sh-tpl-modal{width:100%;max-width:calc(100vw - 20px);max-height:calc(100vh - 28px);padding:20px 14px 16px;border-radius:18px;box-sizing:border-box;}',
        '  #sh-tpl-modal h2{font-size:1.08rem;padding-right:36px;}',
        '  #sh-tpl-modal p{font-size:0.72rem;margin-bottom:14px;}',
        '  .sh-tpl-grid{grid-template-columns:1fr;gap:8px;}',
        '  .sh-tpl-preview{height:70px;}',
        '  .sh-tpl-icon{width:36px;height:36px;}',
        '  .sh-tpl-info{padding:8px 10px 10px;}',
        '  .sh-tpl-footer{flex-direction:column;align-items:stretch;}',
        '  .sh-tpl-own{min-height:42px;}',
        '}'
    ].join('\n');
    document.head.appendChild(s);
}

function SH_templateIcon(id) {
    var paths = {
        efh_eg: '<path d="M5 12.5 12 6l7 6.5"/><path d="M7 11.5V19h10v-7.5"/><path d="M10 19v-5h4v5"/>',
        efh_og: '<path d="M4.5 12.5 12 5.5l7.5 7"/><path d="M6.5 11.5V20h11v-8.5"/><path d="M9 15h2.2"/><path d="M12.8 15H15"/><path d="M9 18h6"/>',
        gartenhaus: '<path d="M7 18c4.8-1.2 7.6-4.1 9-10"/><path d="M8 13c-1.2-2.8.2-5.4 3.5-6.5 1.2 2.7.2 5.1-2.4 6.5"/><path d="M12.5 12.5c1.6-2.3 4-3 6.5-2.1-.4 2.5-2.8 4-5.5 3.6"/>',
        sauna: '<path d="M8 19h8"/><path d="M9 19v-5.5a3 3 0 0 1 6 0V19"/><path d="M9.5 8.5c1.2-1.3 1.2-2.3 0-3.5"/><path d="M12 8.5c1.2-1.3 1.2-2.3 0-3.5"/><path d="M14.5 8.5c1.2-1.3 1.2-2.3 0-3.5"/>',
        workspace: '<rect x="6" y="9" width="12" height="9" rx="1.5"/><path d="M9 9V7.5A1.5 1.5 0 0 1 10.5 6h3A1.5 1.5 0 0 1 15 7.5V9"/><path d="M6 12.5h12"/><path d="M11 13h2"/>',
        loft: '<path d="M6 17c5.5-.2 9.5-4.2 10-10-2.8.8-5 2.5-6.3 4.7C8.4 13.8 7.1 15.3 6 17z"/><path d="M7 17c2.6 1.5 6.2.8 8.4-1.6"/>',
        ferienhaus: '<path d="M5 13 12 7l7 6"/><path d="M7 12v7h10v-7"/><path d="M9 19v-4h3v4"/><path d="M15 16h1.4"/><path d="M4 20h16"/>',
        scheune: '<path d="M5 19V9l7-4 7 4v10"/><path d="M8 19v-6h8v6"/><path d="M8 13l8 6"/><path d="M16 13l-8 6"/>',
        garage: '<path d="M5 18V9.5L8 7h8l3 2.5V18"/><path d="M7.5 18v-5h9v5"/><path d="M9 15h6"/><path d="M8 10h8"/>',
        aufstockung: '<path d="M6 18h12"/><path d="M8 18V9h8v9"/><path d="M7 9h10"/><path d="M10 9V6h4v3"/><path d="M12 6V4"/><path d="M9 13h6"/>',
        anbau: '<rect x="5" y="8" width="14" height="10" rx="1.5"/><path d="M5 12h14"/><path d="M9 8v10"/><path d="M15 8v10"/>'
    };
    return '<svg class="sh-tpl-icon" viewBox="0 0 24 24" aria-hidden="true">' + (paths[id] || paths.efh_eg) + '</svg>';
}

function SH_syncTemplateAfterBuild() {
    var tries = 0;
    var timer = setInterval(function() {
        tries++;
        var stillBuilding = !!(window.SHK && window.SHK._building);
        if (stillBuilding && tries < 100) return;
        if (stillBuilding) {
            clearInterval(timer);
            console.warn('[SHWelcome] Template-Rebuild nicht fertig — Öffnungen werden nicht angewendet.');
            window._SH_TEMPLATE_PENDING = null;
            return;
        }
        clearInterval(timer);

        function runTemplateApply() {
            try {
                if (window._SH_TEMPLATE_PENDING) SH_applyTemplateOpenings(window._SH_TEMPLATE_PENDING);
                if (window.SHO3 && SHO3.boot && SHO3.boot.reapplyAllOpenings) SHO3.boot.reapplyAllOpenings({ trigger: 'template' });
                else if (window.SHO3 && SHO3.apply && SHO3.apply.reapplyAll) SHO3.apply.reapplyAll();
                if (window.SHO3 && SHO3.ui && SHO3.ui._restoreAllHover) SHO3.ui._restoreAllHover();
                if (window.SHO_buildStuecklisteHTML) window.SHO_buildStuecklisteHTML();
                if (window.SHO_updatePriceChip) window.SHO_updatePriceChip();
                window._SH_TEMPLATE_PENDING = null;
            } catch (eCalc) {}
        }

        var fired = false;
        function fireOnce() {
            if (fired) return;
            fired = true;
            setTimeout(runTemplateApply, 100);
        }
        if (window.SHG && window.SHG.ready) {
            fireOnce();
            return;
        }
        if (window.SH_once) SH_once('shg:overlays:ready', fireOnce);
        setTimeout(function() {
            if (window._SH_TEMPLATE_PENDING) fireOnce();
        }, 6500);
    }, 120);
}

function SH_applyTemplateOpenings(tpl) {
    if (!tpl || !window.SHO3 || !SHO3.core || !SHO3.state) return false;
    try {
        if (SHO3.apply && SHO3.apply.restoreAll) SHO3.apply.restoreAll();
        SHO3.core.clearAll();
        SHO3.state.nextId = 1;
        var plannedByWall = {};
        function safeSlotForTemplate(o) {
            var slot = parseInt(o.slot || o.slotStart || 0, 10) || 0;
            var slots = 1;
            try {
                var cat = SHO3.cat && SHO3.cat.get && SHO3.cat.get(o.catKey);
                if (cat && cat.slots) slots = parseInt(cat.slots, 10) || slots;
            } catch(eCat) {}
            var p = tpl.p || {};
            var total = parseInt(p.nFloor, 10) || 8;
            if (o.face === 'east' || o.face === 'west') {
                total = ({ XXXS:4, XXS:5, XS:6, S:7, M:8, L:9, XL:10 })[p.span] || total;
            }
            if (o.face === 'roof-front' || o.face === 'roof-back' || o.face === 'roof') total = parseInt(p.nFloor, 10) || total;
            var maxStart = Math.max(1, total - slots - 1);
            slot = Math.max(1, Math.min(slot, maxStart));
            var key = String(o.face) + '_' + String(o.floor || 0);
            var planned = plannedByWall[key] || (plannedByWall[key] = []);
            function conflicts(s) {
                var a0 = s, a1 = s + slots - 1;
                for (var i = 0; i < planned.length; i++) {
                    var b = planned[i];
                    // +1 Slot Abstand zwischen Öffnungen.
                    if (a0 <= b.end + 1 && a1 >= b.start - 1) return true;
                }
                return false;
            }
            var best = slot;
            while (best <= maxStart && conflicts(best)) best++;
            if (best > maxStart) {
                best = slot;
                while (best >= 1 && conflicts(best)) best--;
            }
            best = Math.max(1, Math.min(best, maxStart));
            planned.push({ start: best, end: best + slots - 1 });
            return best;
        }
        (tpl.openings || []).forEach(function(o) {
            var op = SHO3.core.makeOpening(o.face, o.floor || 0, safeSlotForTemplate(o), o.catKey);
            if (op) SHO3.core.addOpening(op);
        });
        SHO3.core.rebuildAllLogicalWalls();
        console.log('[SHWelcome] Template-Öffnungen vorbereitet:', tpl.id, (tpl.openings || []).length);
        return true;
    } catch(eOpen) {
        console.warn('[SHWelcome] Template-Öffnungen konnten nicht vorbereitet werden:', eOpen);
    }
    return false;
}

// ============================================================================
// MUSTERHÄUSER MODAL ANZEIGEN
// ============================================================================
window.SH_showTemplatesModal = function(onDone) {
    SH_injectTemplateCSS();
    var old = document.getElementById('sh-tpl-overlay');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var c = window.SHO_CURR || { sym:'€', rate:1.0 };
    var tx = SH_templateText();

    // Karten HTML bauen
    var cardsHtml = SH_TEMPLATES.map(function(tpl) {
        var disp = SH_templateDisplay(tpl);
        var badge  = disp.badge ? '<div class="sh-tpl-badge">'+disp.badge+'</div>' : '';
        var specs  = disp.specs.map(function(s){ return '<span class="sh-tpl-spec">'+s+'</span>'; }).join('');
        var price  = Math.round(SH_templatePriceEUR(tpl) * c.rate / 1000);
        var floorDefaultOff = tpl.includeBaseFloor === false;
        return [
            '<div class="sh-tpl-card" data-tpl-id="'+tpl.id+'">',
            badge,
            '<div class="sh-tpl-preview">'+SH_templateIcon(tpl.id)+'</div>',
            '<div class="sh-tpl-info">',
            '  <div class="sh-tpl-name">'+disp.name+'</div>',
            '  <div class="sh-tpl-desc">'+disp.desc+'</div>',
            '  <div class="sh-tpl-specs">'+specs+'</div>',
            '  <div class="sh-tpl-price">'+tx.pricePrefix+price+' '+tx.priceUnit+'\u200a'+c.sym+'</div>',
            '  <label class="sh-tpl-floor"><input type="checkbox" class="sh-tpl-floor-toggle" '+(floorDefaultOff?'checked':'')+'><span>'+tx.floorToggle+(floorDefaultOff?' · '+tx.floorOff:'')+'</span></label>',
            '</div>',
            '</div>'
        ].join('');
    }).join('');

    // Währungsoptionen
    var currOptions = Object.keys(_SH_CURR_INFO).map(function(cc) {
        var sel = (SHO_CURR.code === cc) ? ' selected' : '';
        return '<option value="'+cc+'"'+sel+'>'+cc+' '+_SH_CURR_INFO[cc].sym+'</option>';
    }).join('');

    var overlay = document.createElement('div');
    overlay.id = 'sh-tpl-overlay';
    overlay.innerHTML = [
        '<div id="sh-tpl-backdrop"></div>',
        '<div id="sh-tpl-modal">',
        '  <button class="sh-tpl-close" id="sh-tpl-close-btn">×</button>',
        '  <h2>'+SH_templateIcon('efh_eg')+'<span>'+tx.title+'</span></h2>',
        '  <p>'+tx.subtitle+'</p>',
        '  <div class="sh-tpl-grid">'+cardsHtml+'</div>',
        '  <div class="sh-tpl-footer">',
        '    <div class="sh-tpl-locale">',
        '      🌍',
        '      <select id="sh-tpl-curr">'+currOptions+'</select>',
        '    </div>',
        '    <button class="sh-tpl-own" id="sh-tpl-own-btn">'+tx.own+'</button>',
        '  </div>',
        '</div>'
    ].join('');
    document.body.appendChild(overlay);

    overlay.querySelectorAll('.sh-tpl-floor,.sh-tpl-floor-toggle').forEach(function(el) {
        el.addEventListener('click', function(ev) { ev.stopPropagation(); });
    });

    function closeModal() {
        overlay.style.transition = 'opacity 0.2s';
        overlay.style.opacity = '0';
        setTimeout(function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 220);
    }

    // Schließen per X oder Backdrop → Logo bleibt, kein Auto-Build!
    document.getElementById('sh-tpl-close-btn').onclick = function() {
        closeModal();
        if (typeof onDone === 'function') onDone(null);
    };
    document.getElementById('sh-tpl-backdrop').onclick = function() {
        closeModal();
        if (typeof onDone === 'function') onDone(null);
    };

    // "Eigene Konfiguration"
    document.getElementById('sh-tpl-own-btn').onclick = function() {
        closeModal();
        SH_hideFieldLogo();
        window._SH_WELCOME_LOADED = false; // Konfigurator-UI wieder freischalten
        if (typeof onDone === 'function') onDone(null);
    };

    // Währung wechseln
    document.getElementById('sh-tpl-curr').onchange = function() {
        var code = this.value;
        var info = _SH_CURR_INFO[code];
        if (!info) return;
        SHO_CURR.code = code; SHO_CURR.sym = info.sym; SHO_CURR.rate = info.rate;
        // Preise in Karten aktualisieren
        overlay.querySelectorAll('.sh-tpl-card').forEach(function(card) {
            var tid = card.getAttribute('data-tpl-id');
            for (var i = 0; i < SH_TEMPLATES.length; i++) {
                if (SH_TEMPLATES[i].id === tid) {
                    var priceEl = card.querySelector('.sh-tpl-price');
                    var freshTx = SH_templateText();
                    if (priceEl) priceEl.textContent = freshTx.pricePrefix+Math.round(SH_templatePriceEUR(SH_TEMPLATES[i]) * info.rate / 1000)+' '+freshTx.priceUnit+'\u200a'+info.sym;
                    break;
                }
            }
        });
        var pel = document.getElementById('sho-price');
        if (pel) pel.dataset.last = '';
    };

    // Template-Karte anklicken
    overlay.querySelectorAll('.sh-tpl-card').forEach(function(card) {
        card.onclick = function() {
            var tid = card.getAttribute('data-tpl-id');
            var tpl = null;
            for (var i = 0; i < SH_TEMPLATES.length; i++) {
                if (SH_TEMPLATES[i].id === tid) { tpl = SH_TEMPLATES[i]; break; }
            }
            if (!tpl) return;
            closeModal();
            SH_hideFieldLogo();
            var hideFloor = !!(card.querySelector('.sh-tpl-floor-toggle') && card.querySelector('.sh-tpl-floor-toggle').checked);
            SH_applyTemplate(tpl, { includeBaseFloor: !hideFloor });
            if (typeof onDone === 'function') onDone(tpl);
        };
    });
};

// ============================================================================
// TEMPLATE ANWENDEN UND HAUS BAUEN
// ============================================================================
function SH_applyTemplate(tpl, opts) {
    opts = opts || {};
    var p = Object.assign({}, tpl.p || {});
    if (p.sys === '200' && p.roof === 'flat10') {
        p.roof = 'flat1';
        p.pult = 0;
    }
    var includeBaseFloor = (typeof opts.includeBaseFloor === 'boolean')
        ? opts.includeBaseFloor
        : (tpl.includeBaseFloor !== false);
    console.log('[SHWelcome] Template laden:', tpl.id, p);

    // SHK direkt setzen (sofort, vor SH_setState)
    if (window.SHK) {
        window.SHK._sys      = p.sys;
        window.SHK._span     = p.span;
        window.SHK._etagen   = p.floors;
        window.SHK._nFloor   = p.nFloor;
        window.SHK._roofType = p.roof;
        window.SHK._wallH    = p.wallH;
        window.SHK._wallHArr = [p.wallH, p.wallH, p.wallH];
        window.SHK._wallHPult = p.pult || 0;
        window.SHK._gefalle  = 'vorne';
        window.SHK._withBaseFloor = includeBaseFloor;
    }

    // SH_setState aufrufen falls vorhanden (synchronisiert PlayCanvas-Attribute)
    if (window.SH_setState) {
        try {
            window.SH_setState({ system: p.sys },       { silent: true });
            window.SH_setState({ span: p.span },         { silent: true });
            window.SH_setState({ floors: p.floors },     { silent: true });
            window.SH_setState({ lengthModules: p.nFloor }, { silent: true });
            window.SH_setState({ roofType: p.roof },     { silent: true });
            window.SH_setState({ wallHeights: [p.wallH, p.wallH, p.wallH] }, { silent: true });
            window.SH_setState({ wallHPult: p.pult||0 }, { silent: true });
            window.SH_setState({ includeBaseFloor: includeBaseFloor }, { silent: true });
        } catch(e) {
            console.warn('[SHWelcome] SH_setState Fehler:', e);
        }
    }

    // SHO.konf aktualisieren falls Panel schon existiert
    if (window.SHO && window.SHO.konf) {
        var k = SHO.konf;
        k._sys      = p.sys;
        k._span     = p.span;
        k._etagen   = p.floors;
        k._nFloor   = p.nFloor;
        k._roofType = p.roof;
        k._wallH    = p.wallH;
        k._wallHArr = [p.wallH, p.wallH, p.wallH];
        k._wallHPult = p.pult || 0;
        k._gefalle  = 'vorne';
        k._withBaseFloor = includeBaseFloor;
    }

    // SHO_clearHouse() leert SHO3 beim Rebuild. Deshalb Öffnungen erst danach
    // erneut in SHO3.state schreiben und dann mit frischen Grid-Slots anwenden.
    window._SH_TEMPLATE_PENDING = tpl;
    try {
        if (window.SHO3 && SHO3.apply && SHO3.core) {
            if (SHO3.ui && SHO3.ui.setStamp) SHO3.ui.setStamp(null);
            if (SHO3.ui && SHO3.ui._restoreAllHover) SHO3.ui._restoreAllHover();
            SHO3.apply.restoreAll();
            SHO3.core.clearAll();
        }
    } catch(eClear) {}

    // Haus bauen nach kurzem Delay (damit SHK-Werte in PlayCanvas ankommen)
    // _SH_WELCOME_LOADED ZUERST löschen → Konfigurator-UI darf wieder bauen
    window._SH_WELCOME_LOADED = false;
    setTimeout(function() {
        if (window.SHO_buildHouse && window.SHO && window.SHO._self) {
            window.SHO_buildHouse(window.SHO._self, { skipOpeningConfirm:true, closePanelOnDone:true });
        }
        SH_syncTemplateAfterBuild();
    }, 250);

    // System-Badge und Info-Chip aktualisieren
    setTimeout(function() {
        var badge = document.getElementById('sho-sbadge');
        if (badge) badge.textContent = 'Skylark ' + p.sys;
        var status = document.getElementById('sho-status-txt');
        if (status) status.textContent = window.SH_formatTemplateLoaded ? window.SH_formatTemplateLoaded(tpl.name) : ('\uD83C\uDFE0 ' + tpl.name);
    }, 300);
}

// ============================================================================
// PLAYCANVAS INIT
// ============================================================================
SHWelcomeScript.prototype.initialize = function() {
    console.log('[SHWelcome] init v2.0');
    // Start mit zentraler Auswahlkarte: Musterhaus oder eigenes Haus.
    window._SH_WELCOME_LOADED = true;
    // Globale Referenzen
    window.SH_showTemplatesModal = window.SH_showTemplatesModal;
    window.SH_hideFieldLogo      = window.SH_hideFieldLogo;
    window.SH_showFieldLogo      = window.SH_showFieldLogo;
    window.SH_syncWelcomeCardLayout = window.SH_syncWelcomeCardLayout;

    // Locale sofort erkennen (Browser) + dann per IP verfeinern
    SH_detectLocale();

    // Erst zeigen, wenn UI/Szene sicher aufgebaut sind, damit die Karte ruhig mittig steht.
    setTimeout(function() {
        try { SH_showFieldLogo(); } catch(e) {}
        try { SH_syncWelcomeCardLayout(); } catch(e2) {}
    }, 650);
    setTimeout(function () { try { SH_syncWelcomeCardLayout(); } catch (e3) {} }, 1100);
};

// Jedes Update: nichts (alles event-driven)
SHWelcomeScript.prototype.update = function() {};
