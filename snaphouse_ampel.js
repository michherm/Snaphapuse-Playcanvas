/* ============================================================
 *  snaphouse_ampel.js  –  Visuelles Validierungs-Widget
 * ============================================================
 *
 *  ZWECK:
 *  Zeigt den Validierungsstatus des Hauszustands als Ampel in der
 *  Topbar an. Reagiert automatisch auf State-Änderungen.
 *
 *  ABHÄNGIGKEITEN:
 *  - snaphouse_houseState.js     (SH_onChange, SH_getState)
 *  - snaphouse_rules_structure.js (SH_validateState)
 *
 *  EINBINDUNG:
 *  Nach rules_structure.js und konfigurator_ui.js laden.
 *  Das Widget klinkt sich automatisch in die Topbar ein.
 * ============================================================ */

(function () {
    'use strict';

    var VERSION = '1.0.0';

    // ── Konfiguration ────────────────────────────────────────
    var AMPEL_COLORS = {
        green:  { bg: '#EAF5EC', border: '#2C5F2E', text: '#24552A', icon: 'OK' },
        yellow: { bg: '#FFF7DF', border: '#D89614', text: '#8A5B00', icon: '!' },
        red:    { bg: '#FEECEC', border: '#D03A2F', text: '#8D1F18', icon: '!' }
    };

    var DEBOUNCE_MS = 200;  // Validierung nicht bei jedem Keystroke
    var _debounceTimer = null;
    var _ampelEl = null;
    var _tooltipEl = null;
    var _lastStatus = null;
    var _isExpanded = false;

    // ══════════════════════════════════════════════════════════
    //  CSS
    // ══════════════════════════════════════════════════════════

    function _injectCSS() {
        if (document.getElementById('sh-ampel-css')) return;
        var style = document.createElement('style');
        style.id = 'sh-ampel-css';
        style.textContent =
            '#sh-ampel{' +
                'display:inline-flex;align-items:center;gap:6px;' +
                'padding:7px 11px;border-radius:999px;cursor:pointer;' +
                'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;' +
                'font-size:0.65rem;font-weight:600;letter-spacing:0.02em;' +
                'transition:all 0.3s ease;position:relative;' +
                'user-select:none;-webkit-user-select:none;' +
                'border:1px solid rgba(44,95,46,0.22);box-shadow:inset 0 1px 0 rgba(255,255,255,0.86),0 6px 16px rgba(33,76,51,0.10);' +
            '}' +
            '#sh-ampel:hover{transform:translateY(-1px);box-shadow:0 9px 24px rgba(33,76,51,0.16);}' +
            '#sh-ampel .sh-ampel-dot{' +
                'width:8px;height:8px;border-radius:50%;background:#2C5F2E;' +
                'transition:background 0.3s ease;' +
                'box-shadow:0 0 4px rgba(0,0,0,0.2);' +
            '}' +
            '#sh-ampel .sh-ampel-icon{' +
                'font-size:0.58rem;line-height:1;font-weight:900;' +
            '}' +
            '#sh-ampel .sh-ampel-label{' +
                'max-width:0;overflow:hidden;white-space:nowrap;' +
                'transition:max-width 0.3s ease,opacity 0.3s ease;opacity:0;' +
            '}' +
            '#sh-ampel.expanded .sh-ampel-label{' +
                'max-width:200px;opacity:1;' +
            '}' +
            '#sh-ampel-tooltip{' +
                'position:absolute;top:calc(100% + 8px);right:0;' +
                'background:rgba(255,255,255,0.98);color:#1D1D1F;' +
                'padding:12px 16px;border-radius:12px;' +
                'font-size:0.62rem;line-height:1.5;' +
                'min-width:240px;max-width:320px;' +
                'border:1px solid rgba(44,95,46,0.16);box-shadow:0 18px 45px rgba(15,23,42,0.18);' +
                'backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);' +
                'z-index:9200;pointer-events:auto;' +
                'opacity:0;transform:translateY(-4px);' +
                'transition:opacity 0.2s ease,transform 0.2s ease;' +
                'display:none;' +
            '}' +
            '#sh-ampel-tooltip.visible{' +
                'display:block;opacity:1;transform:translateY(0);' +
            '}' +
            '#sh-ampel-tooltip .sh-tip-row{' +
                'display:flex;align-items:flex-start;gap:6px;padding:3px 0;' +
            '}' +
            '#sh-ampel-tooltip .sh-tip-dot{' +
                'width:6px;height:6px;border-radius:50%;flex-shrink:0;margin-top:4px;' +
            '}' +
            '#sh-ampel-tooltip .sh-tip-code{' +
                'color:#aaa;font-family:monospace;font-size:0.55rem;' +
            '}' +
            '#sh-ampel-tooltip .sh-tip-header{' +
                'font-weight:700;font-size:0.68rem;margin-bottom:6px;' +
                'border-bottom:1px solid rgba(44,95,46,0.14);padding-bottom:6px;' +
            '}';
        document.head.appendChild(style);
    }

    // ══════════════════════════════════════════════════════════
    //  DOM
    // ══════════════════════════════════════════════════════════

    function _createAmpelElement() {
        var el = document.createElement('div');
        el.id = 'sh-ampel';
        el.title = 'Konfigurationsstatus';
        el.innerHTML =
            '<span class="sh-ampel-dot"></span>' +
            '<span class="sh-ampel-icon"></span>' +
            '<span class="sh-ampel-label"></span>';

        // Tooltip
        var tip = document.createElement('div');
        tip.id = 'sh-ampel-tooltip';
        el.appendChild(tip);
        _tooltipEl = tip;

        // Click: Toggle Tooltip
        el.addEventListener('click', function (e) {
            e.stopPropagation();
            _isExpanded = !_isExpanded;
            el.classList.toggle('expanded', _isExpanded);
            tip.classList.toggle('visible', _isExpanded);
        });

        // Außerhalb klicken → schließen
        document.addEventListener('click', function () {
            if (_isExpanded) {
                _isExpanded = false;
                el.classList.remove('expanded');
                tip.classList.remove('visible');
            }
        });

        return el;
    }

    function _insertIntoTopbar() {
        // In die rechte Seite der Topbar einfügen, vor dem Info-Badge
        var tr = document.getElementById('sho-tr');
        if (!tr) return false;

        var inf = document.getElementById('sho-inf');
        if (inf && inf.parentNode === tr) {
            tr.insertBefore(_ampelEl, inf);
        } else {
            // Fallback: am Anfang der rechten Seite
            tr.insertBefore(_ampelEl, tr.firstChild);
        }
        return true;
    }

    // ══════════════════════════════════════════════════════════
    //  UPDATE-LOGIK
    // ══════════════════════════════════════════════════════════

    function _updateAmpel(result) {
        if (!_ampelEl) return;
        if (!result) return;

        var status = result.overall;
        var colors = AMPEL_COLORS[status] || AMPEL_COLORS.green;

        // Nur bei tatsächlicher Änderung DOM updaten
        if (_lastStatus === status && !_isExpanded) return;
        _lastStatus = status;

        // Ampel-Chip stylen
        _ampelEl.style.background = colors.bg;
        _ampelEl.style.borderColor = colors.border;
        _ampelEl.style.color = colors.text;

        // Dot
        var dot = _ampelEl.querySelector('.sh-ampel-dot');
        if (dot) dot.style.background = colors.border;

        // Icon
        var icon = _ampelEl.querySelector('.sh-ampel-icon');
        if (icon) icon.textContent = colors.icon;

        // Label
        var label = _ampelEl.querySelector('.sh-ampel-label');
        if (label) {
            if (status === 'green') {
                label.textContent = 'Alles OK';
            } else if (status === 'yellow') {
                label.textContent = 'Bitte prüfen';
            } else {
                label.textContent = 'Hilfe nötig';
            }
        }

        // Tooltip aktualisieren
        _updateTooltip(result);
    }

    function _updateTooltip(result) {
        if (!_tooltipEl) return;

        var html = '';
        var statusLabels = { green: 'Alles OK', yellow: 'Bitte prüfen', red: 'Hilfe nötig' };
        var statusColors = { green: '#34C759', yellow: '#FF9F0A', red: '#FF3B30' };

        html += '<div class="sh-tip-header" style="color:' + statusColors[result.overall] + '">' +
                statusLabels[result.overall] +
                '</div>';

        if (result.overall === 'green') {
            html += '<div style="margin-bottom:8px;color:#334155;">Die aktuelle Konfiguration hat keine kritischen Hinweise. Für eine verbindliche Freigabe prüft HERRMANN SARL das Projekt separat.</div>';
        } else {
            html += '<div style="margin-bottom:8px;color:#334155;">Bitte prüfen Sie die folgenden Punkte. Bei Unsicherheit öffnen Sie links die Hilfe oder senden die Bestellanfrage zur Prüfung.</div>';
        }

        for (var i = 0; i < result.checks.length; i++) {
            var c = result.checks[i];
            var dotColor = statusColors[c.status];
            html += '<div class="sh-tip-row">' +
                    '<span class="sh-tip-dot" style="background:' + dotColor + '"></span>' +
                    '<span>' + _escHtml(c.msg) + ' <span class="sh-tip-code">' + c.code + '</span></span>' +
                    '</div>';
        }

        // State-Zusammenfassung
        if (window.SH_getState) {
            var s = window.SH_getState();
            html += '<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(44,95,46,0.14);color:#64748b;font-size:0.55rem;font-family:monospace;">' +
                    s.system + ' · ' + s.span + ' · ' + s.floors + 'G · ' +
                    s.roofType + ' · ' + s.lengthModules + '×600mm' +
                    '</div>';
        }

        _tooltipEl.innerHTML = html;
    }

    function _escHtml(str) {
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ══════════════════════════════════════════════════════════
    //  DEBOUNCED VALIDIERUNG
    // ══════════════════════════════════════════════════════════

    function _scheduleValidation() {
        clearTimeout(_debounceTimer);
        _debounceTimer = setTimeout(function () {
            if (window.SH_validateState) {
                var result = window.SH_validateState();
                _updateAmpel(result);
            } else {
                _updateAmpel({ overall:'green', warnings:[], errors:[], checks:[
                    { status:'green', msg:'Grundsystem geladen. Detaillierte Prüfung ist verfügbar, sobald alle Regeln bereit sind.', code:'START' }
                ]});
            }
        }, DEBOUNCE_MS);
    }

    // ══════════════════════════════════════════════════════════
    //  INIT
    // ══════════════════════════════════════════════════════════

    function _init() {
        _injectCSS();
        _ampelEl = _createAmpelElement();

        // Versuche die Ampel in die Topbar einzufügen
        // (Topbar existiert evtl. noch nicht → Retry)
        var attempts = 0;
        var tryInsert = function () {
            if (_insertIntoTopbar()) {
                console.log('[SH_AMPEL] v' + VERSION + ' in Topbar eingefügt.');

                // Initiale Validierung
                _scheduleValidation();

                // Auf State-Änderungen reagieren
                if (window.SH_onChange) {
                    window.SH_onChange(function () {
                        _scheduleValidation();
                    });
                }

                // Auch nach Rebuild validieren (für den Fall dass
                // _building-Flag ohne SH_setState geändert wird)
                var origUpdateInf = window.SHO_updateInf;
                if (typeof origUpdateInf === 'function') {
                    window.SHO_updateInf = function () {
                        origUpdateInf.apply(this, arguments);
                        _scheduleValidation();
                    };
                }
            } else {
                attempts++;
                if (attempts < 30) {
                    setTimeout(tryInsert, 300);
                } else {
                    console.warn('[SH_AMPEL] Topbar nicht gefunden nach 30 Versuchen.');
                }
            }
        };

        // Warte kurz bis UI aufgebaut ist
        setTimeout(tryInsert, 500);
    }

    // ══════════════════════════════════════════════════════════
    //  GLOBALE API
    // ══════════════════════════════════════════════════════════

    /** Manuelles Update auslösen (z.B. nach externem State-Change) */
    window.SH_ampelRefresh = function () {
        _scheduleValidation();
    };

    /** Ampel programmatisch öffnen/schließen */
    window.SH_ampelToggle = function (show) {
        if (!_ampelEl) return;
        _isExpanded = (show !== undefined) ? show : !_isExpanded;
        _ampelEl.classList.toggle('expanded', _isExpanded);
        if (_tooltipEl) _tooltipEl.classList.toggle('visible', _isExpanded);
    };

    window.SH_AMPEL_VERSION = VERSION;

    // Auto-Init wenn DOM bereit
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', _init);
    } else {
        // DOM ist schon fertig, aber PlayCanvas UI braucht noch Zeit
        setTimeout(_init, 800);
    }

    console.log('[SH_AMPEL] v' + VERSION + ' geladen – wartet auf Topbar.');

})();

// PlayCanvas Script Component Wrapper (dup-safe)
if (!window.__SH_AMPEL_PC_WRAPPER__) {
    window.__SH_AMPEL_PC_WRAPPER__ = true;
    try {
        var SHAmpelScript = pc.createScript('snaphouseAmpel');
        SHAmpelScript.prototype.initialize = function() {};
    } catch (e) {
        // Falls bereits registriert (z.B. doppelt geladen), nicht erneut crashen
        console.warn('[SH_AMPEL] Wrapper bereits registriert oder nicht verfügbar:', e && e.message ? e.message : e);
    }
}
