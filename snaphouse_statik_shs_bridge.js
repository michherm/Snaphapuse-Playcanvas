// ============================================================================
// SnapHouse — SHS Bridge for snaphouse_statik.html v1.0
//
// Zweck:
// - verbindet die bestehende HTML-Vorprüfung direkt mit SHS
// - überschreibt keine Kernlogik, sondern liefert Daten aus SHS in die UI
// - kann nach den SHS-Modulen geladen werden
//
// Einbindung (empfohlen):
// <script src="snaphouse_structural_core.js"></script>
// <script src="snaphouse_structural_walls.js"></script>
// <script src="snaphouse_structural_export.js"></script>
// <script src="snaphouse_structural_ui.js"></script>
// <script src="snaphouse_statik_shs_bridge.js"></script>
// ============================================================================
(function () {
  'use strict';

  window.SHS = window.SHS || {};
  var SHS = window.SHS;

  var Bridge = {
    version: '1.0',
    state: {
      bound: false,
      lastPayloadHash: ''
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function safe(v, fb) {
    return (typeof v === 'undefined' || v === null) ? (fb || '') : v;
  }

  function round(v, digits) {
    var n = Number(v);
    if (isNaN(n)) return 0;
    var m = Math.pow(10, typeof digits === 'number' ? digits : 2);
    return Math.round(n * m) / m;
  }

  function statusClass(status) {
    if (status === 'fail') return 'fail';
    if (status === 'warn') return 'warn';
    return 'ok';
  }

  function statusLabel(status) {
    if (status === 'fail') return 'KRITISCH';
    if (status === 'warn') return 'PRÜFEN';
    return 'OK';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getExportPackage() {
    if (SHS && SHS.state && SHS.state.exportPackage) return SHS.state.exportPackage;
    if (SHS && SHS.export && typeof SHS.export.buildPackage === 'function') {
      return SHS.export.buildPackage();
    }
    return null;
  }

  function setCard(cardId, label, status, subline) {
    var card = $(cardId);
    if (!card) return;

    card.className = 'scard ' + statusClass(status);

    var lbl = card.querySelector('.scard-label');
    var val = card.querySelector('.scard-val');
    var sub = card.querySelector('.scard-sub');

    if (lbl) lbl.textContent = label;
    if (val) {
      val.className = 'scard-val ' + statusClass(status);
      val.textContent = statusLabel(status);
    }
    if (sub) sub.textContent = subline || '—';
  }

  function fillSummaryCards(pkg) {
    var grouped = (pkg && pkg.checks && pkg.checks.grouped) ? pkg.checks.grouped : {};
    var dirs = pkg && pkg.wallDirections ? pkg.wallDirections : {};

    var walls = worstStatus(grouped.walls || []);
    var openings = worstStatus(grouped.openings || []);
    var members = worstStatus(grouped.members || []);

    var xText = dirs.x ? ('X ' + safe(dirs.x.qualifiedWalls, 0) + '/' + safe(dirs.x.minQualifiedWalls, 0)) : 'X —';
    var yText = dirs.y ? ('Y ' + safe(dirs.y.qualifiedWalls, 0) + '/' + safe(dirs.y.minQualifiedWalls, 0)) : 'Y —';

    setCard('sc_wall', 'Wände', walls, xText + ' · ' + yText);
    setCard('sc_deck', 'Öffnungen', openings, 'Stürze · Randzonen · Dichte');
    setCard('sc_dach', 'Bauteile', members, 'Boden · Dach · Standardmodule');
  }

  function worstStatus(items) {
    var result = 'ok';
    for (var i = 0; i < items.length; i++) {
      if (items[i].status === 'fail') return 'fail';
      if (items[i].status === 'warn') result = 'warn';
    }
    return result;
  }

  function fillMeta(pkg) {
    var project = pkg && pkg.project ? pkg.project : {};
    if ($('printDate')) $('printDate').textContent = new Date().toLocaleString('de-DE');
    if ($('printSubtitle')) $('printSubtitle').textContent = 'Projekt: ' + safe(project.name, 'SnapHouse Projekt');
  }

  function fillLoadCards(pkg) {
    var input = (pkg && pkg.geometry && pkg.geometry.input) ? pkg.geometry.input : {};
    var widthM = Number(input.widthM || 4.8);
    var material = input.materialStructural || 'osb3';

    var snow = widthM >= 5.0 ? 0.85 : 0.75;
    var wind = widthM >= 5.0 ? 0.65 : 0.55;
    var dead = material === 'plywood' ? 0.76 : 0.68;

    if ($('lv_snow')) $('lv_snow').textContent = round(snow, 2);
    if ($('lv_wind')) $('lv_wind').textContent = round(wind, 2);
    if ($('lv_dead')) $('lv_dead').textContent = round(dead, 2);
    if ($('lb_snowzone')) $('lb_snowzone').textContent = 'Voransatz';
    if ($('lb_windzone')) $('lb_windzone').textContent = 'Voransatz';
  }

  function buildCheckRow(check) {
    var util = (typeof check.utilization === 'number' && !isNaN(check.utilization)) ? check.utilization : null;
    var utilPercent = util !== null ? Math.max(0, Math.min(Math.round(util * 100), 100)) : 0;
    var fillColor = check.status === 'fail'
      ? 'linear-gradient(90deg,#f97316,#ef4444)'
      : (check.status === 'warn'
        ? 'linear-gradient(90deg,#facc15,#f97316)'
        : 'linear-gradient(90deg,#22c55e,#86efac)');

    return '' +
      '<tr class="result-row">' +
        '<td>' +
          '<div class="component">' + escapeHtml(check.component || check.id || '—') + '</div>' +
          '<div style="font-size:0.62rem;color:var(--muted)">' + escapeHtml(check.group || '—') + '</div>' +
        '</td>' +
        '<td class="formula">' + escapeHtml(check.message || '—') + '</td>' +
        '<td>' + (util !== null ? round(util, 2) : '—') + '</td>' +
        '<td>' + (check.status === 'ok' ? 'plausibel' : (check.status === 'warn' ? 'prüfen' : 'kritisch')) + '</td>' +
        '<td>' +
          '<span class="val-' + statusClass(check.status) + '">' + (util !== null ? round(util, 2) : '—') + '</span>' +
          '<div class="util-bar"><div class="util-fill" style="width:' + utilPercent + '%;background:' + fillColor + '"></div></div>' +
        '</td>' +
        '<td>Vorprüfung</td>' +
        '<td><span class="status-pill ' + statusClass(check.status) + '">' + escapeHtml(check.status) + '</span></td>' +
      '</tr>';
  }

  function fillNachweisTable(pkg) {
    var body = $('nachweisBody');
    if (!body) return;

    var checks = (pkg && pkg.checks && pkg.checks.topCritical) ? pkg.checks.topCritical : [];
    if (!checks.length) {
      body.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted);font-family:var(--mono)">Noch keine strukturellen Ergebnisse vorhanden</td></tr>';
      return;
    }

    var html = '';
    for (var i = 0; i < checks.length; i++) html += buildCheckRow(checks[i]);
    body.innerHTML = html;
  }

  function ensureWarningsPanel() {
    if ($('shsWarningsPanel')) return;
    var anchor = document.querySelector('.nachweis-section');
    if (!anchor || !anchor.parentNode) return;

    var wrap = document.createElement('div');
    wrap.id = 'shsWarningsPanel';
    wrap.className = 'panel';
    wrap.style.marginBottom = '24px';
    wrap.innerHTML = '' +
      '<div class="panel-head"><span class="label">⚠ Kritische Hinweise</span></div>' +
      '<div class="panel-body" id="shsWarningsBody" style="font-size:0.72rem;line-height:1.7;color:var(--text)"></div>';

    anchor.parentNode.insertBefore(wrap, anchor);
  }

  function fillWarningsPanel(pkg) {
    ensureWarningsPanel();
    var body = $('shsWarningsBody');
    if (!body) return;

    var report = pkg && pkg.report ? pkg.report : null;
    var warnings = report && report.topChecks
      ? report.topChecks.filter(function (c) { return c.status !== 'ok'; }).slice(0, 8)
      : [];

    if (!warnings.length) {
      body.innerHTML = '<div style="color:var(--green)">Keine kritischen Hinweise aus der aktuellen Vorprüfung.</div>';
      return;
    }

    var html = '<div style="display:grid;gap:10px">';
    for (var i = 0; i < warnings.length; i++) {
      var w = warnings[i];
      html += '' +
        '<div style="padding:10px 12px;border-radius:8px;background:var(--bg3);border:1px solid rgba(255,255,255,0.06)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
            '<div style="font-family:var(--mono);font-size:0.66rem;color:var(--muted)">' + escapeHtml(w.group || '—') + '</div>' +
            '<span class="status-pill ' + statusClass(w.status) + '">' + escapeHtml(w.status) + '</span>' +
          '</div>' +
          '<div style="font-weight:600;margin-top:4px">' + escapeHtml(w.component || '—') + '</div>' +
          '<div style="color:var(--muted);margin-top:2px">' + escapeHtml(w.message || '—') + '</div>' +
        '</div>';
    }
    html += '</div>';
    body.innerHTML = html;
  }

  function ensureJsonButton() {
    if ($('shsExportJsonBtn')) return;
    var bar = document.querySelector('.export-btns');
    if (!bar) return;

    var btn = document.createElement('button');
    btn.id = 'shsExportJsonBtn';
    btn.className = 'btn btn-secondary';
    btn.textContent = 'Statiker JSON';
    btn.onclick = function () {
      if (!SHS.export || typeof SHS.export.downloadJSON !== 'function') return;
      SHS.export.downloadJSON('snaphouse_statiker_export.json');
    };
    bar.insertBefore(btn, bar.firstChild);
  }

  function makeHeatMat(name, r, g, b) {
    Bridge.state.heatMats = Bridge.state.heatMats || {};
    if (Bridge.state.heatMats[name]) return Bridge.state.heatMats[name];

    var m = new pc.StandardMaterial();
    m.diffuse = new pc.Color(r, g, b);
    m.emissive = new pc.Color(r * 0.12, g * 0.12, b * 0.12);
    m.update();
    Bridge.state.heatMats[name] = m;
    return m;
  }

  function heatMatForGrade(grade) {
    if (grade === 'fail') return makeHeatMat('fail', 0.85, 0.18, 0.12);
    if (grade === 'warn') return makeHeatMat('warn', 0.92, 0.58, 0.08);
    return makeHeatMat('ok', 0.18, 0.72, 0.28);
  }

  function applyMat(entity, material) {
    if (!entity || !material) return;
    try {
      entity.findComponents('render').forEach(function (r) {
        r.meshInstances.forEach(function (mi) {
          mi.material = material;
        });
      });
    } catch (ex) {}
  }

  function restoreBase(entity) {
    if (!entity) return;
    if (window.SHM && SHM.mat) applyMat(entity, SHM.mat);
  }

  function refreshWallHeatmap() {
    if (!window._shsHeatmapActive || !window._shsHeatmapUserEnabled) return;
    var cells = (window.SHG && SHG.cells) ? SHG.cells : {};
    var walls = (SHS.state && SHS.state.walls) ? SHS.state.walls : {};

    Object.keys(cells).forEach(function (key) {
      var c = cells[key];
      if (c && c.entity) restoreBase(c.entity);
    });

    Object.keys(walls).forEach(function (key) {
      var wall = walls[key];
      if (!wall || !wall.structural) return;
      var mat = heatMatForGrade(wall.structural.grade);
      for (var i = 0; i < wall.slotCount; i++) {
        var cell = cells[wall.face + '_' + wall.floor + '_' + i];
        if (cell && cell.entity) applyMat(cell.entity, mat);
      }
    });
  }

  function ensureSvgNote() {
    if ($('shsSvgLegendNote')) return;
    var pane = $('tab_elevation');
    if (!pane) return;
    var note = document.createElement('div');
    note.id = 'shsSvgLegendNote';
    note.style.cssText = 'margin-top:10px;font-size:0.68rem;color:var(--muted);font-family:var(--mono)';
    note.textContent = 'Heatmap folgt dem Wand-Bracing-Score aus SHS.';
    pane.appendChild(note);
  }

  function makeHash(pkg) {
    if (!pkg) return 'none';
    var s = pkg.status || {};
    var x = pkg.wallDirections && pkg.wallDirections.x ? pkg.wallDirections.x.grade : '-';
    var y = pkg.wallDirections && pkg.wallDirections.y ? pkg.wallDirections.y.grade : '-';
    var wc = pkg.geometry && pkg.geometry.walls ? pkg.geometry.walls.length : 0;
    var oc = pkg.geometry && pkg.geometry.openings ? pkg.geometry.openings.length : 0;
    return [s.total || 0, s.ok || 0, s.warn || 0, s.fail || 0, x, y, wc, oc].join('|');
  }

  function refreshAll() {
    var pkg = getExportPackage();
    if (!pkg) return;

    var hash = makeHash(pkg);
    if (hash === Bridge.state.lastPayloadHash) return;
    Bridge.state.lastPayloadHash = hash;

    ensureJsonButton();
    ensureWarningsPanel();
    ensureSvgNote();
    fillSummaryCards(pkg);
    fillMeta(pkg);
    fillLoadCards(pkg);
    fillNachweisTable(pkg);
    fillWarningsPanel(pkg);
    refreshWallHeatmap();
  }

  function bindEvents() {
    if (Bridge.state.bound) return;
    Bridge.state.bound = true;

    window.addEventListener('shs:updated', refreshAll);
    window.addEventListener('shs:export-updated', refreshAll);
    window.addEventListener('load', function () {
      setTimeout(refreshAll, 200);
    });
  }

  Bridge.refresh = refreshAll;
  Bridge.bind = bindEvents;

  window.SHStaticsBridge = Bridge;

  bindEvents();
  setTimeout(refreshAll, 250);
})();

// PlayCanvas Script Component Wrapper
var SHStatikBridgeScript = pc.createScript('snaphouseStatikShsBridge');
SHStatikBridgeScript.prototype.initialize = function() {};
