/* ============================================================
 *  snaphouse_houseState.js  –  Zentraler Hauszustand (Phase 1)
 * ============================================================
 *
 *  ZWECK:
 *  Einzige Wahrheitsquelle ("single source of truth") für alle
 *  Konfigurationsparameter des Hauses. Ersetzt die verteilten
 *  this._sys / this._span / ... Werte im Konfigurator.
 *
 *  PRINZIPIEN:
 *  1. State wird nur über SH_setState / SH_setNested geändert
 *  2. Jede Änderung erzeugt einen Listener-Aufruf (opt-in)
 *  3. Alte Module lesen weiter über SHK._sys etc. (Brücke)
 *  4. Kein Framework, kein Build-Tool, pures JavaScript
 *
 *  EINBINDUNG:
 *  Muss VOR snaphouse_konfigurator.js geladen werden.
 *  In PlayCanvas: als separates Script-Asset, Ladereihenfolge beachten.
 *
 *  MIGRATION:
 *  Phase 1: houseState existiert parallel, Brücke synchronisiert
 *  Phase 2: UI schreibt nur noch auf houseState
 *  Phase 3: Konfigurator liest nur noch aus houseState
 *  Phase 4: Brücke entfernen, alte _-Variablen löschen
 * ============================================================ */

(function () {
  'use strict';

  // ── Versionierung ──────────────────────────────────────────
  var VERSION = '1.0.0';

  // ── Default-Zustand ────────────────────────────────────────
  // Exakte Entsprechung zu WHKonf.prototype.initialize() Z.202-222
  var DEFAULTS = {
    system:         '250',            // _sys:       '250' | '200'
    span:           'M',              // _span:      'XXS'|'XS'|'S'|'M'|'L'
    floors:         1,                // _etagen:    max 2 (250), max 1 (200)
    wallHeights:    ['XL','XL','XL'], // _wallHArr:  pro Geschoss
    roofType:       'saddle',         // _roofType:  'saddle'|'flat'|'flat10'|'flat1'
    slopeDirection: 'vorne',          // _gefalle:   'vorne'|'hinten'
    wallHPult:      0,                // _wallHPult: 0 | 1
    lengthModules:  8,                // _nFloor:    Anzahl 600mm-Module
    includeBaseFloor: true,           // _withBaseFloor: true|false (EG-Boden + END_0)
    materialMode:   'osb',            // SHM-Kontext (aktuell UI-gesteuert)
    language:       'de',             // Sprachcode

    // Öffnungen – Referenz auf SHO3.state (wird NICHT hier dupliziert,
    // sondern als Lesezugriff bereitgestellt)
    // openings: → SHO3.state.openings (readonly Verweis)

    // Grundstück / Satellitendaten
    site: {
      lat:      48.1351,
      lng:      11.5820,
      rotation: 0
    }
  };

  // ── Interner State ─────────────────────────────────────────
  var _state = deepClone(DEFAULTS);

  // ── Listener-System ────────────────────────────────────────
  // Listener bekommen (newState, changedKeys[]) übergeben.
  // So kann z.B. die UI gezielt nur bei 'roofType'-Änderung reagieren.
  var _listeners = [];

  // ── Dirty-Tracking ─────────────────────────────────────────
  // Sammelt Keys, die sich seit letztem Apply geändert haben.
  // Ermöglicht dem Konfigurator, nur betroffene Teile neu zu bauen.
  var _dirtyKeys = {};

  // ══════════════════════════════════════════════════════════
  //  HILFSFUNKTIONEN
  // ══════════════════════════════════════════════════════════

  /** Tiefe Kopie (JSON-safe, reicht für unsere Datentypen) */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /** Max. Geschosse je System (Konfigurator-Limit). */
  function shMaxFloorsForSystem(sys) {
    return sys === '200' ? 1 : 2;
  }

  /** Passt _state.floors an System-Limit an; true wenn gekürzt. */
  function shEnforceFloorsCap() {
    var cap = shMaxFloorsForSystem(_state.system || '250');
    if ((_state.floors | 0) > cap) {
      _state.floors = cap;
      _dirtyKeys.floors = true;
      return true;
    }
    return false;
  }

  /** Flacher Vergleich zweier Werte (reicht für Primitives + Arrays) */
  function valuesEqual(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
      }
      return true;
    }
    if (typeof a === 'object' && a !== null &&
        typeof b === 'object' && b !== null) {
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      for (var j = 0; j < ka.length; j++) {
        if (a[ka[j]] !== b[ka[j]]) return false;
      }
      return true;
    }
    return false;
  }

  // ══════════════════════════════════════════════════════════
  //  ÖFFENTLICHE API
  // ══════════════════════════════════════════════════════════

  /**
   * SH_getState()  –  Gibt eine tiefe Kopie des gesamten Zustands zurück.
   * Sicher: Aufrufer kann das Objekt nicht versehentlich mutieren.
   */
  function SH_getState() {
    return deepClone(_state);
  }

  /**
   * SH_get(key)  –  Gibt den Wert eines einzelnen Top-Level-Keys zurück.
   * Für Arrays/Objekte wird eine Kopie zurückgegeben.
   *
   * @param {string} key  z.B. 'system', 'span', 'wallHeights'
   * @returns {*} Wert oder undefined
   */
  function SH_get(key) {
    var val = _state[key];
    if (val === undefined) return undefined;
    if (typeof val === 'object') return deepClone(val);
    return val;
  }

  /**
   * SH_setState(patch, options)  –  Aktualisiert einen oder mehrere Werte.
   *
   * @param {Object} patch        z.B. { system: '200', floors: 2 }
   * @param {Object} [options]
   * @param {boolean} [options.silent=false]  Keine Listener feuern
   * @returns {string[]}  Liste der tatsächlich geänderten Keys
   *
   * BEISPIEL:
   *   SH_setState({ system: '200', span: 'S' });
   *   → Ändert system und span, feuert Listener mit changedKeys
   */
  function SH_setState(patch, options) {
    options = options || {};
    var changed = [];

    for (var key in patch) {
      if (!patch.hasOwnProperty(key)) continue;
      if (!DEFAULTS.hasOwnProperty(key)) {
        console.warn('[SH_STATE] Unbekannter Key: "' + key + '" – ignoriert.');
        continue;
      }

      var newVal = patch[key];
      var oldVal = _state[key];

      if (!valuesEqual(oldVal, newVal)) {
        _state[key] = (typeof newVal === 'object') ? deepClone(newVal) : newVal;
        changed.push(key);
        _dirtyKeys[key] = true;
      }
    }

    if (shEnforceFloorsCap() && changed.indexOf('floors') < 0) {
      changed.push('floors');
    }

    if (changed.length > 0 && !options.silent) {
      _notifyListeners(changed);
    }

    return changed;
  }

  /**
   * SH_setNested(path, value, options)  –  Setzt einen verschachtelten Wert.
   *
   * @param {string} path      z.B. 'site.lat' oder 'wallHeights.0'
   * @param {*}      value     Neuer Wert
   * @param {Object} [options]
   * @returns {string[]}  Geänderte Top-Level-Keys (z.B. ['site'])
   *
   * BEISPIEL:
   *   SH_setNested('site.lat', 52.52);
   *   SH_setNested('wallHeights.1', 'L');   // 1.OG auf L setzen
   */
  function SH_setNested(path, value, options) {
    options = options || {};
    var parts = path.split('.');
    var topKey = parts[0];

    if (!DEFAULTS.hasOwnProperty(topKey)) {
      console.warn('[SH_STATE] Unbekannter Top-Key: "' + topKey + '" – ignoriert.');
      return [];
    }

    // Zum verschachtelten Ziel navigieren
    var target = _state;
    for (var i = 0; i < parts.length - 1; i++) {
      var segment = parts[i];
      if (target[segment] === undefined) {
        console.warn('[SH_STATE] Pfad nicht gefunden: "' + path + '"');
        return [];
      }
      target = target[segment];
    }

    var lastKey = parts[parts.length - 1];
    var oldVal = target[lastKey];

    if (valuesEqual(oldVal, value)) return [];

    target[lastKey] = (typeof value === 'object') ? deepClone(value) : value;
    _dirtyKeys[topKey] = true;

    if (!options.silent) {
      _notifyListeners([topKey]);
    }

    return [topKey];
  }

  /**
   * SH_resetState()  –  Setzt den gesamten Zustand auf Defaults zurück.
   */
  function SH_resetState() {
    _state = deepClone(DEFAULTS);
    _dirtyKeys = {};
    _notifyListeners(Object.keys(DEFAULTS));
  }

  // ══════════════════════════════════════════════════════════
  //  BRÜCKE: Konfigurator ↔ houseState
  // ══════════════════════════════════════════════════════════

  /**
   * SH_syncFromKonf(konf)  –  Liest den aktuellen Zustand aus dem
   * Konfigurator-Objekt (WHKonf-Instanz) und schreibt ihn in houseState.
   *
   * VERWENDUNG: Beim Initialisieren, bevor houseState die Führung übernimmt.
   * Danach sollte der Datenfluss umgekehrt sein (State → Konf).
   *
   * @param {Object} konf  WHKonf-Instanz (window.SHK)
   */
  function SH_syncFromKonf(konf) {
    if (!konf) {
      console.warn('[SH_STATE] syncFromKonf: kein Konfigurator übergeben.');
      return;
    }

    SH_setState({
      system:         konf._sys        || '250',
      span:           konf._span       || 'M',
      floors:         konf._etagen     || 1,
      wallHeights:    konf._wallHArr   ? konf._wallHArr.slice() : ['XL','XL','XL'],
      roofType:       konf._roofType   || 'saddle',
      slopeDirection: konf._gefalle    || 'vorne',
      wallHPult:      konf._wallHPult  || 0,
      lengthModules:  konf._nFloor     || 8,
      includeBaseFloor: (konf._withBaseFloor !== false)
    }, { silent: true });  // silent: Initialisierung, kein Rebuild auslösen
    konf._etagen = _state.floors;
  }

  /**
   * SH_applyToKonf(konf)  –  Schreibt den houseState zurück auf den
   * Konfigurator. Das ist die Brücke, solange _rebuild() noch die
   * alten this._xxx Variablen liest.
   *
   * @param {Object} konf  WHKonf-Instanz (window.SHK)
   */
  function SH_applyToKonf(konf) {
    if (!konf) {
      console.warn('[SH_STATE] applyToKonf: kein Konfigurator übergeben.');
      return;
    }

    konf._sys       = _state.system;
    konf._span      = _state.span;
    konf._etagen    = _state.floors;
    konf._wallHArr  = _state.wallHeights.slice();  // Kopie!
    konf._wallH     = _state.wallHeights[0];       // Legacy-Kompatibilität
    konf._roofType  = _state.roofType;
    konf._gefalle   = _state.slopeDirection;
    konf._wallHPult = _state.wallHPult;
    konf._nFloor    = _state.lengthModules;
    konf._withBaseFloor = (_state.includeBaseFloor !== false);
  }

  /**
   * SH_applyStateToKonfAndRebuild()  –  Zentrale Funktion für den UI-Flow:
   *   1. State auf Konfigurator schreiben
   *   2. Rebuild auslösen
   *   3. Optional: Callback nach Rebuild
   *
   * @param {Object}   [options]
   * @param {Function} [options.onComplete]  Callback nach _rebuild()
   */
  function SH_applyStateToKonfAndRebuild(options) {
    options = options || {};
    var konf = window.SHK;
    if (!konf) {
      console.error('[SH_STATE] applyAndRebuild: window.SHK nicht verfügbar.');
      return;
    }

    // 1. State → Konfigurator-Variablen schreiben
    SH_applyToKonf(konf);

    // 2. Rebuild auslösen
    if (typeof konf._rebuild === 'function') {
      konf._rebuild();
    } else {
      console.error('[SH_STATE] applyAndRebuild: _rebuild() nicht gefunden.');
      return;
    }

    // 3. Auf Rebuild-Ende warten (Polling auf _building-Flag)
    //    HINWEIS: In Phase 2 ersetzen wir das durch ein Event/Promise.
    if (options.onComplete) {
      var poll = setInterval(function () {
        if (!konf._building) {
          clearInterval(poll);
          options.onComplete();
        }
      }, 80);
    }

    // 4. Dirty-Keys zurücksetzen
    _dirtyKeys = {};
  }

  // ══════════════════════════════════════════════════════════
  //  LISTENER-SYSTEM
  // ══════════════════════════════════════════════════════════

  /**
   * SH_onChange(callback)  –  Registriert einen Listener.
   *
   * @param {Function} callback  Signatur: function(newState, changedKeys)
   * @returns {Function}  Unsubscribe-Funktion
   *
   * BEISPIEL:
   *   var unsub = SH_onChange(function(state, keys) {
   *     if (keys.indexOf('roofType') !== -1) {
   *       updateRoofUI(state.roofType);
   *     }
   *   });
   *   // Später: unsub();
   */
  function SH_onChange(callback) {
    if (typeof callback !== 'function') return function () {};
    _listeners.push(callback);
    return function () {
      var idx = _listeners.indexOf(callback);
      if (idx !== -1) _listeners.splice(idx, 1);
    };
  }

  /** Interne Benachrichtigung */
  function _notifyListeners(changedKeys) {
    var snapshot = deepClone(_state);
    for (var i = 0; i < _listeners.length; i++) {
      try {
        _listeners[i](snapshot, changedKeys);
      } catch (err) {
        console.error('[SH_STATE] Listener-Fehler:', err);
      }
    }
  }

  // ══════════════════════════════════════════════════════════
  //  DIRTY-TRACKING
  // ══════════════════════════════════════════════════════════

  /**
   * SH_getDirtyKeys()  –  Gibt alle seit letztem Apply geänderten Keys zurück.
   * @returns {string[]}
   */
  function SH_getDirtyKeys() {
    return Object.keys(_dirtyKeys);
  }

  /**
   * SH_isDirty(key)  –  Prüft ob ein bestimmter Key geändert wurde.
   * @param {string} [key]  Ohne key: irgendwas dirty?
   * @returns {boolean}
   */
  function SH_isDirty(key) {
    if (!key) return Object.keys(_dirtyKeys).length > 0;
    return !!_dirtyKeys[key];
  }

  /**
   * SH_clearDirty()  –  Setzt Dirty-Flags zurück.
   * Wird nach erfolgreichem Rebuild aufgerufen.
   */
  function SH_clearDirty() {
    _dirtyKeys = {};
  }

  // ══════════════════════════════════════════════════════════
  //  SERIALISIERUNG (Save/Load)
  // ══════════════════════════════════════════════════════════

  /**
   * SH_serialize()  –  Gibt den State als JSON-String zurück.
   * Für Speichern, URL-Sharing, Export.
   */
  function SH_serialize() {
    return JSON.stringify(_state);
  }

  /**
   * SH_deserialize(json)  –  Lädt einen gespeicherten State.
   *
   * @param {string} json  JSON-String
   * @returns {boolean}  true wenn erfolgreich
   */
  function SH_deserialize(json) {
    try {
      var loaded = JSON.parse(json);
      // Validierung: nur bekannte Keys übernehmen
      var patch = {};
      for (var key in DEFAULTS) {
        if (loaded.hasOwnProperty(key)) {
          patch[key] = loaded[key];
        }
      }
      SH_setState(patch);
      return true;
    } catch (err) {
      console.error('[SH_STATE] deserialize fehlgeschlagen:', err);
      return false;
    }
  }

  // ══════════════════════════════════════════════════════════
  //  DEBUG-TOOLS
  // ══════════════════════════════════════════════════════════

  /**
   * SH_debug()  –  Gibt den aktuellen State formatiert in die Konsole aus.
   */
  function SH_debug() {
    console.group('[SH_STATE] Aktueller Hauszustand (v' + VERSION + ')');
    console.log('System:        ', _state.system);
    console.log('Span:          ', _state.span);
    console.log('Geschosse:     ', _state.floors);
    console.log('Wandhöhen:     ', _state.wallHeights.join(', '));
    console.log('Dachtyp:       ', _state.roofType);
    console.log('Gefälle:       ', _state.slopeDirection);
    console.log('WallH-Pult:    ', _state.wallHPult);
    console.log('Längenmodule:  ', _state.lengthModules);
    console.log('Material:      ', _state.materialMode);
    console.log('Sprache:       ', _state.language);
    console.log('Site:          ', JSON.stringify(_state.site));
    console.log('Dirty-Keys:    ', Object.keys(_dirtyKeys).join(', ') || '(keine)');
    console.log('Listener:      ', _listeners.length);
    console.groupEnd();
  }

  // ══════════════════════════════════════════════════════════
  //  GLOBALE REGISTRIERUNG
  // ══════════════════════════════════════════════════════════

  // State-Objekt (readonly Zugriff für Debug, NICHT direkt mutieren!)
  window.SH_STATE = _state;

  // Öffentliche API
  window.SH_getState     = SH_getState;
  window.SH_get          = SH_get;
  window.SH_setState     = SH_setState;
  window.SH_setNested    = SH_setNested;
  window.SH_resetState   = SH_resetState;

  // Brücke
  window.SH_syncFromKonf              = SH_syncFromKonf;
  window.SH_applyToKonf               = SH_applyToKonf;
  window.SH_applyStateToKonfAndRebuild = SH_applyStateToKonfAndRebuild;

  // Listener
  window.SH_onChange     = SH_onChange;

  // Dirty-Tracking
  window.SH_getDirtyKeys = SH_getDirtyKeys;
  window.SH_isDirty      = SH_isDirty;
  window.SH_clearDirty   = SH_clearDirty;

  // Serialisierung
  window.SH_serialize    = SH_serialize;
  window.SH_deserialize  = SH_deserialize;

  // Debug
  window.SH_debug        = SH_debug;

  // Versions-Info
  window.SH_STATE_VERSION = VERSION;

  console.log('[SH_STATE] v' + VERSION + ' geladen – zentraler Hauszustand bereit.');

})();

// PlayCanvas Script Component Wrapper
var SHHouseStateScript = pc.createScript('snaphouseHouseState');
SHHouseStateScript.prototype.initialize = function() {};
