/* ============================================================
 *  snaphouse_events.js  –  Zentraler Event-Bus
 * ============================================================
 *
 *  ZWECK:
 *  Entkoppelt Module voneinander. Statt direkter Referenzen
 *  (UI → Konf → Openings → Materials) feuern Module Events,
 *  auf die andere Module reagieren.
 *
 *  EVENTS (Phase 1):
 *  - 'state:changed'      (changedKeys[])     → nach SH_setState
 *  - 'rebuild:start'      ()                   → _rebuild() beginnt
 *  - 'rebuild:done'       ()                   → _rebuild() fertig
 *  - 'validate:result'    (result)             → nach Validierung
 *  - 'ui:panel:open'      (panelId)            → Panel geöffnet
 *  - 'ui:panel:close'     (panelId)            → Panel geschlossen
 *  - 'openings:added'     (opening)            → Öffnung eingefügt
 *  - 'openings:removed'   (openingId)          → Öffnung entfernt
 *  - 'material:changed'   (materialMode)       → Material gewechselt
 *
 *  EINBINDUNG:
 *  Muss als eines der ersten Scripts geladen werden.
 *  Kann unabhängig von allen anderen Modulen existieren.
 *
 *  MIGRATION:
 *  Phase 1: Events existieren parallel zum direkten Code
 *  Phase 2: Module nutzen Events statt direkter Aufrufe
 *  Phase 3: Polling-Code entfernen
 * ============================================================ */

(function () {
    'use strict';

    var VERSION = '1.0.0';

    // ── Interner Speicher ────────────────────────────────────
    var _handlers = {};   // { eventName: [ {fn, once, id} ] }
    var _idCounter = 0;

    // ══════════════════════════════════════════════════════════
    //  KERN-API
    // ══════════════════════════════════════════════════════════

    /**
     * SH_on(event, handler)  –  Registriert einen Event-Listener.
     *
     * @param {string}   event    Event-Name, z.B. 'rebuild:done'
     * @param {Function} handler  Callback, bekommt Event-Daten als Parameter
     * @returns {number}  Listener-ID (zum Entfernen)
     *
     * BEISPIEL:
     *   var id = SH_on('rebuild:done', function() {
     *       console.log('Haus wurde neu gebaut!');
     *       SH_ampelRefresh();
     *   });
     */
    function SH_on(event, handler) {
        if (typeof handler !== 'function') return -1;
        if (!_handlers[event]) _handlers[event] = [];
        var id = ++_idCounter;
        _handlers[event].push({ fn: handler, once: false, id: id });
        return id;
    }

    /**
     * SH_once(event, handler)  –  Wie SH_on, aber feuert nur einmal.
     */
    function SH_once(event, handler) {
        if (typeof handler !== 'function') return -1;
        if (!_handlers[event]) _handlers[event] = [];
        var id = ++_idCounter;
        _handlers[event].push({ fn: handler, once: true, id: id });
        return id;
    }

    /**
     * SH_off(event, idOrHandler)  –  Entfernt einen Listener.
     *
     * @param {string}          event        Event-Name
     * @param {number|Function} idOrHandler  Listener-ID oder Funktion
     */
    function SH_off(event, idOrHandler) {
        var list = _handlers[event];
        if (!list) return;

        for (var i = list.length - 1; i >= 0; i--) {
            if (typeof idOrHandler === 'number') {
                if (list[i].id === idOrHandler) { list.splice(i, 1); return; }
            } else {
                if (list[i].fn === idOrHandler) { list.splice(i, 1); return; }
            }
        }
    }

    /**
     * SH_emit(event, data)  –  Feuert ein Event.
     *
     * @param {string} event  Event-Name
     * @param {*}      [data] Beliebige Daten
     *
     * BEISPIEL:
     *   SH_emit('rebuild:done');
     *   SH_emit('state:changed', ['system', 'span']);
     */
    function SH_emit(event, data) {
        var list = _handlers[event];
        if (!list || list.length === 0) return;

        // Kopie iterieren (falls Handler sich selbst entfernen)
        var snapshot = list.slice();
        var toRemove = [];

        for (var i = 0; i < snapshot.length; i++) {
            try {
                snapshot[i].fn(data);
            } catch (err) {
                console.error('[SH_EVENT] Fehler in Handler für "' + event + '":', err);
            }
            if (snapshot[i].once) toRemove.push(snapshot[i].id);
        }

        // Once-Handler aufräumen
        for (var j = 0; j < toRemove.length; j++) {
            SH_off(event, toRemove[j]);
        }
    }

    /**
     * SH_offAll(event)  –  Entfernt alle Listener eines Events.
     * Ohne event: Entfernt ALLE Listener (Vorsicht!).
     */
    function SH_offAll(event) {
        if (event) {
            delete _handlers[event];
        } else {
            _handlers = {};
        }
    }

    // ══════════════════════════════════════════════════════════
    //  AUTO-INTEGRATION MIT HOUSESTATE
    // ══════════════════════════════════════════════════════════

    // Wenn houseState existiert, automatisch 'state:changed' feuern
    function _hookIntoHouseState() {
        if (window.SH_onChange) {
            window.SH_onChange(function (newState, changedKeys) {
                SH_emit('state:changed', changedKeys);
            });
            console.log('[SH_EVENT] Automatisch an SH_onChange angebunden.');
        }
    }

    // ══════════════════════════════════════════════════════════
    //  DEBUG
    // ══════════════════════════════════════════════════════════

    function SH_eventDebug() {
        console.group('[SH_EVENT] Registrierte Listener (v' + VERSION + ')');
        var total = 0;
        for (var event in _handlers) {
            if (_handlers.hasOwnProperty(event)) {
                console.log('  "' + event + '": ' + _handlers[event].length + ' Listener');
                total += _handlers[event].length;
            }
        }
        if (total === 0) console.log('  (keine Listener registriert)');
        console.log('  Gesamt: ' + total + ' Listener');
        console.groupEnd();
    }

    // ══════════════════════════════════════════════════════════
    //  GLOBALE REGISTRIERUNG
    // ══════════════════════════════════════════════════════════

    window.SH_on         = SH_on;
    window.SH_once       = SH_once;
    window.SH_off        = SH_off;
    window.SH_emit       = SH_emit;
    window.SH_offAll     = SH_offAll;
    window.SH_eventDebug = SH_eventDebug;

    window.SH_EVENT_VERSION = VERSION;

    // Auto-Hook (verzögert, damit houseState zuerst laden kann)
    setTimeout(_hookIntoHouseState, 100);

    console.log('[SH_EVENT] v' + VERSION + ' geladen – Event-Bus bereit.');

})();

// PlayCanvas Script Component Wrapper
var SHEventsScript = pc.createScript('snaphouseEvents');
SHEventsScript.prototype.initialize = function() {};
