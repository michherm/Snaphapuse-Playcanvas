// ============================================================================
// SnapHouse — STRUCTURAL UI v1.0
// PlayCanvas Script Name: "snapHouseStructuralUi"
//
// Ziel:
// - bindet SHS-Daten an bestehende HTML/UI-Elemente an
// - aktualisiert Summary-Cards, Nachweistabelle, Warnlisten
// - färbt Wand-Heatmap im 3D-Modell / Grid
// - verbindet Export-Buttons mit SHS.export
// ============================================================================
var SHStructuralUi = pc.createScript('snapHouseStructuralUi');

window.SHS = window.SHS || {};
var SHS = window.SHS;

SHS.ui = SHS.ui || {};
SHS.ui.version = '1.0';
SHS.uiState = SHS.uiState || {
    bound: false,
    lastHash: '',
    originalMats: {},
    toastTimer: null
};

// ─────────────────────────────────────────────────────────────────────────────
// Hilfsfunktionen
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.$ = function (id) {
    return document.getElementById(id);
};

SHS.ui.text = function (id, value) {
    var el = this.$(id);
    if (el) el.textContent = value;
};

SHS.ui.html = function (id, value) {
    var el = this.$(id);
    if (el) el.innerHTML = value;
};

SHS.ui.safe = function (v, fb) {
    return typeof v === 'undefined' || v === null ? (fb || '') : v;
};

SHS.ui.round = function (v, d) {
    var n = Number(v);
    if (isNaN(n)) return 0;
    var m = Math.pow(10, typeof d === 'number' ? d : 2);
    return Math.round(n * m) / m;
};

SHS.ui.getWorstStatus = function (items) {
    var worst = 'ok';
    if (!items || !items.length) return worst;
    for (var i = 0; i < items.length; i++) {
        var s = items[i].status || 'ok';
        if (s === 'fail') return 'fail';
        if (s === 'warn') worst = 'warn';
    }
    return worst;
};

SHS.ui.statusClass = function (status) {
    if (status === 'fail') return 'fail';
    if (status === 'warn') return 'warn';
    return 'ok';
};

SHS.ui.statusLabel = function (status) {
    if (status === 'fail') return 'kritisch';
    if (status === 'warn') return 'prüfen';
    return 'ok';
};

SHS.ui.utilColor = function (status) {
    if (status === 'fail') return 'linear-gradient(90deg,#f97316,#ef4444)';
    if (status === 'warn') return 'linear-gradient(90deg,#facc15,#f97316)';
    return 'linear-gradient(90deg,#22c55e,#86efac)';
};

SHS.ui.escapeHtml = function (str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

SHS.ui.showToast = function (msg, isErr) {
    var el = this.$('toast');
    if (!el) return;
    el.className = 'toast ' + (isErr ? 'err' : 'ok');
    el.textContent = msg;
    clearTimeout(SHS.uiState.toastTimer);
    SHS.uiState.toastTimer = setTimeout(function () {
        el.className = 'toast hidden';
    }, 1800);
};

// ─────────────────────────────────────────────────────────────────────────────
// Summary Cards
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.setSummaryCard = function (cardId, label, status, sub) {
    var card = this.$(cardId);
    if (!card) return;

    card.className = 'scard ' + this.statusClass(status);
    var val = card.querySelector('.scard-val');
    var subEl = card.querySelector('.scard-sub');
    var lbl = card.querySelector('.scard-label');

    if (lbl) lbl.textContent = label;
    if (val) {
        val.className = 'scard-val ' + this.statusClass(status);
        val.textContent = this.statusLabel(status).toUpperCase();
    }
    if (subEl) subEl.textContent = sub || '—';
};

SHS.ui.refreshSummaryCards = function () {
    var grouped = (SHS.state.exportPackage && SHS.state.exportPackage.checks && SHS.state.exportPackage.checks.grouped)
        ? SHS.state.exportPackage.checks.grouped
        : { walls: [], openings: [], members: [] };

    var wallsStatus = this.getWorstStatus(grouped.walls || []);
    var openingsStatus = this.getWorstStatus(grouped.openings || []);
    var membersStatus = this.getWorstStatus(grouped.members || []);

    var dirs = SHS.state.wallDirections || {};
    var xTxt = dirs.x ? ('X: ' + (dirs.x.qualifiedWalls || 0) + '/' + (dirs.x.minQualifiedWalls || 0)) : 'X: —';
    var yTxt = dirs.y ? ('Y: ' + (dirs.y.qualifiedWalls || 0) + '/' + (dirs.y.minQualifiedWalls || 0)) : 'Y: —';

    this.setSummaryCard('sc_wall', 'Wände', wallsStatus, xTxt + ' · ' + yTxt);
    this.setSummaryCard('sc_deck', 'Öffnungen', openingsStatus, 'Stürze / Randzonen / Bracing');
    this.setSummaryCard('sc_dach', 'Bauteile', membersStatus, 'Boden / Dach / Standardmodule');
};

// ─────────────────────────────────────────────────────────────────────────────
// Nachweistabelle
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.formatUtil = function (u, status) {
    if (typeof u !== 'number' || isNaN(u)) return '<span class="val-' + this.statusClass(status) + '">—</span>';
    return '<span class="val-' + this.statusClass(status) + '">' + this.round(u, 2) + '</span>';
};

SHS.ui.buildCheckRow = function (check) {
    var status = check.status || 'ok';
    var util = (typeof check.utilization === 'number') ? Math.max(0, Math.min(check.utilization, 1.25)) : null;
    var utilPercent = (typeof util === 'number') ? Math.round(util * 100) : 0;
    var utilFill = (typeof util === 'number') ? Math.min(utilPercent, 100) : 0;

    return '' +
        '<tr class="result-row">' +
            '<td>' +
                '<div class="component">' + this.escapeHtml(check.component || check.id || '—') + '</div>' +
                '<div style="font-size:0.62rem;color:var(--muted)">' + this.escapeHtml(check.group || '—') + '</div>' +
            '</td>' +
            '<td class="formula">' + this.escapeHtml(check.message || '—') + '</td>' +
            '<td>' + (typeof check.utilization === 'number' ? this.round(check.utilization, 2) : '—') + '</td>' +
            '<td>' + (status === 'ok' ? 'plausibel' : (status === 'warn' ? 'prüfen' : 'kritisch')) + '</td>' +
            '<td>' +
                this.formatUtil(check.utilization, status) +
                '<div class="util-bar"><div class="util-fill" style="width:' + utilFill + '%;background:' + this.utilColor(status) + '"></div></div>' +
            '</td>' +
            '<td>Vorprüfung</td>' +
            '<td><span class="status-pill ' + this.statusClass(status) + '">' + this.escapeHtml(this.statusLabel(status)) + '</span></td>' +
        '</tr>';
};

SHS.ui.refreshNachweisTable = function () {
    var body = this.$('nachweisBody');
    if (!body) return;

    var checks = (SHS.state.exportPackage && SHS.state.exportPackage.checks && SHS.state.exportPackage.checks.topCritical)
        ? SHS.state.exportPackage.checks.topCritical
        : [];

    if (!checks.length) {
        body.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted);font-family:var(--mono)">Noch keine strukturellen Ergebnisse vorhanden</td></tr>';
        return;
    }

    var html = '';
    for (var i = 0; i < checks.length; i++) html += this.buildCheckRow(checks[i]);
    body.innerHTML = html;
};

// ─────────────────────────────────────────────────────────────────────────────
// Warnlisten / Top Checks
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.ensureWarningsPanel = function () {
    if (this.$('shsWarningsPanel')) return;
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
};

SHS.ui.refreshWarningsPanel = function () {
    this.ensureWarningsPanel();
    var body = this.$('shsWarningsBody');
    if (!body) return;

    var warnings = (SHS.state.exportPackage && SHS.state.exportPackage.report && SHS.state.exportPackage.report.topChecks)
        ? SHS.state.exportPackage.report.topChecks.filter(function (c) { return c.status !== 'ok'; }).slice(0, 8)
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
                    '<div style="font-family:var(--mono);font-size:0.66rem;color:var(--muted)">' + this.escapeHtml(w.group || '—') + '</div>' +
                    '<span class="status-pill ' + this.statusClass(w.status) + '">' + this.escapeHtml(this.statusLabel(w.status)) + '</span>' +
                '</div>' +
                '<div style="font-weight:600;margin-top:4px">' + this.escapeHtml(w.component || '—') + '</div>' +
                '<div style="color:var(--muted);margin-top:2px">' + this.escapeHtml(w.message || '—') + '</div>' +
            '</div>';
    }
    html += '</div>';
    body.innerHTML = html;
};

// ─────────────────────────────────────────────────────────────────────────────
// Load Cards / Header / Print
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.refreshHeaderAndMeta = function () {
    var pkg = SHS.state.exportPackage || {};
    var proj = pkg.project || {};
    this.text('printDate', new Date().toLocaleString('de-DE'));
    this.text('printSubtitle', 'Projekt: ' + (proj.name || 'SnapHouse Projekt'));
};

SHS.ui.refreshLoadCards = function () {
    var input = SHS.state.input || {};
    var widthM = Number(input.widthM || 4.8);
    var material = input.materialStructural || 'osb3';

    // vorläufige Defaultwerte für UI, bis echtes Loads-Modul da ist
    var snow = widthM >= 5.0 ? 0.85 : 0.75;
    var wind = widthM >= 5.0 ? 0.65 : 0.55;
    var dead = material === 'plywood' ? 0.76 : 0.68;

    this.text('lv_snow', this.round(snow, 2));
    this.text('lv_wind', this.round(wind, 2));
    this.text('lv_dead', this.round(dead, 2));
    this.text('lb_snowzone', 'Voransatz');
    this.text('lb_windzone', 'Voransatz');
};

// ─────────────────────────────────────────────────────────────────────────────
// Heatmap / 3D Highlight
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.makeHeatMat = function (name, r, g, b, a) {
    SHS.uiState.heatMats = SHS.uiState.heatMats || {};
    if (SHS.uiState.heatMats[name]) return SHS.uiState.heatMats[name];

    var m = new pc.StandardMaterial();
    m.diffuse = new pc.Color(r, g, b);
    m.emissive = new pc.Color(r * 0.12, g * 0.12, b * 0.12);
    if (typeof a === 'number' && a < 1) {
        m.opacity = a;
        m.blendType = pc.BLEND_NORMAL;
    }
    m.update();
    SHS.uiState.heatMats[name] = m;
    return m;
};

SHS.ui.getHeatMaterial = function (grade) {
    if (grade === 'fail') return this.makeHeatMat('fail', 0.85, 0.18, 0.12, 1);
    if (grade === 'warn') return this.makeHeatMat('warn', 0.92, 0.58, 0.08, 1);
    return this.makeHeatMat('ok', 0.18, 0.72, 0.28, 1);
};

SHS.ui.applyMaterialToEntity = function (entity, material) {
    if (!entity || !material) return;
    try {
        entity.findComponents('render').forEach(function (r) {
            r.meshInstances.forEach(function (mi) {
                mi.material = material;
            });
        });
    } catch (ex) {}
};

SHS.ui.restoreBaseMaterial = function (entity) {
    if (!entity) return;
    if (window.SHM && SHM.mat) {
        this.applyMaterialToEntity(entity, SHM.mat);
    }
};

SHS.ui.refreshWallHeatmap = function () {
    // Nur ausführen wenn Heatmap-Toggle aktiv
    if (!window._shsHeatmapActive || !window._shsHeatmapUserEnabled) return;
    var cells = (window.SHG && SHG.cells) ? SHG.cells : {};
    var walls = SHS.state.walls || {};
    var self = this;

    Object.keys(cells).forEach(function (key) {
        var c = cells[key];
        if (!c || !c.entity) return;
        self.restoreBaseMaterial(c.entity);
    });

    Object.keys(walls).forEach(function (wKey) {
        var wall = walls[wKey];
        if (!wall || !wall.structural) return;
        var mat = self.getHeatMaterial(wall.structural.grade);

        for (var i = 0; i < wall.slotCount; i++) {
            var cellKey = wall.face + '_' + wall.floor + '_' + i;
            var cell = cells[cellKey];
            if (!cell || !cell.entity) continue;
            self.applyMaterialToEntity(cell.entity, mat);
        }
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// Export Buttons
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.bindExportButtons = function () {
    if (SHS.uiState.boundExport) return;
    SHS.uiState.boundExport = true;

    var btns = document.querySelectorAll('[onclick="exportSVG()"], [onclick="printReport()"]');
    for (var i = 0; i < btns.length; i++) {
        // bestehende Buttons bleiben, wir ergänzen nur globalen JSON-Shortcut unten
    }

    if (!this.$('shsExportJsonBtn')) {
        var bar = document.querySelector('.export-btns');
        if (bar) {
            var btn = document.createElement('button');
            btn.id = 'shsExportJsonBtn';
            btn.className = 'btn btn-secondary';
            btn.textContent = 'Statiker JSON';
            btn.onclick = function () {
                if (!SHS.export || !SHS.export.downloadJSON) return;
                SHS.export.downloadJSON('snaphouse_statiker_export.json');
                SHS.ui.showToast('Statiker-Export als JSON erstellt');
            };
            bar.insertBefore(btn, bar.firstChild);
        }
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// SVG / Heatmap-Ansicht im HTML
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.ensureSvgNote = function () {
    if (this.$('shsSvgLegendNote')) return;
    var pane = this.$('tab_elevation');
    if (!pane) return;
    var note = document.createElement('div');
    note.id = 'shsSvgLegendNote';
    note.style.cssText = 'margin-top:10px;font-size:0.68rem;color:var(--muted);font-family:var(--mono)';
    note.textContent = 'Heatmap folgt dem Wand-Bracing-Score aus SHS.walls.';
    pane.appendChild(note);
};

// ─────────────────────────────────────────────────────────────────────────────
// Report Refresh komplett
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.makeHash = function () {
    var pkg = SHS.state.exportPackage || {};
    var status = pkg.status || {};
    var dirs = pkg.wallDirections || {};
    var parts = [
        status.total || 0,
        status.ok || 0,
        status.warn || 0,
        status.fail || 0,
        dirs.x ? dirs.x.grade : '-',
        dirs.y ? dirs.y.grade : '-',
        (pkg.geometry && pkg.geometry.walls ? pkg.geometry.walls.length : 0),
        (pkg.geometry && pkg.geometry.openings ? pkg.geometry.openings.length : 0)
    ];
    return parts.join('|');
};

SHS.ui.refresh = function () {
    var pkg = SHS.state.exportPackage;
    if (!pkg) return;

    var hash = this.makeHash();
    if (hash === SHS.uiState.lastHash) return;
    SHS.uiState.lastHash = hash;

    this.bindExportButtons();
    this.refreshSummaryCards();
    this.refreshNachweisTable();
    this.refreshWarningsPanel();
    this.refreshHeaderAndMeta();
    this.refreshLoadCards();
    this.refreshWallHeatmap();
    this.ensureSvgNote();
};

// ─────────────────────────────────────────────────────────────────────────────
// Event Binding
// ─────────────────────────────────────────────────────────────────────────────
SHS.ui.bindEvents = function () {
    if (SHS.uiState.bound) return;
    SHS.uiState.bound = true;

    window.addEventListener('shs:updated', function (ev) {
        // Wichtig: Kein erneutes refresh() hier, sonst Rekursion:
        // runAll() -> SHS.ui.refresh() -> dispatch('shs:updated') -> refresh() -> ...
        // Für externe Listener bleibt das Event bestehen.
    });

    window.addEventListener('shs:export-updated', function (ev) {
        SHS.ui.refresh();
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// PlayCanvas Lifecycle
// ─────────────────────────────────────────────────────────────────────────────
SHStructuralUi.prototype.initialize = function () {
    console.log('[SHS.ui] init v' + SHS.ui.version);
    SHS.ui.bindEvents();

    var self = this;
    setTimeout(function () {
        SHS.ui.bindExportButtons();
        SHS.ui.ensureWarningsPanel();
        SHS.ui.ensureSvgNote();
        SHS.ui.refresh();
    }, 150);
};

SHStructuralUi.prototype.update = function (dt) {
    // UI reagiert eventbasiert; kein permanenter Rebuild notwendig
};
