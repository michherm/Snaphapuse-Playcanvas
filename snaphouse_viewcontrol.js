// ============================================================================
//  snaphouse_viewcontrol.js  –  Kamera-Ausrichtungs-Widget
//  PlayCanvas Script: "snaphouse_viewcontrol"
// ============================================================================
var SHViewControl = pc.createScript('snaphouse_viewcontrol');

// Kamera-Presets — dynamisch aus Haus-Bounding-Box berechnet
var _VIEWS = {
    '3d':   { yaw: 42,  pitch: 5, dist: 8.5 },
    'top':  { yaw: 0,   pitch: 88, dist: 20 },
    'n':    { yaw: 180, pitch: 12, dist: 12 },
    's':    { yaw: 0,   pitch: 12, dist: 12 },
    'o':    { yaw: 270, pitch: 12, dist: 12 },
    'w':    { yaw: 90,  pitch: 12, dist: 12 }
};

var _animTimer = null;

function _getFloorCount(konf) {
    var et = parseInt(konf && konf._etagen, 10) || 1;
    try {
        if (window.SHO && SHO.konf && SHO.konf._etagen != null) {
            et = parseInt(SHO.konf._etagen, 10) || et;
        }
    } catch(e) {}
    return et;
}

function _getStartPresetView(konf) {
    var et = _getFloorCount(konf);
    var p = et >= 2
        ? { yaw:23.20, pitch:-0.20, dist:23.50, fov:45.25, target:{ x:2.50, y:4.75, z:2.25 } }
        : { yaw:18.96, pitch:-3.80, dist:19.36, fov:44.00, target:{ x:2.40, y:5.05, z:3.02 } };
    return {
        yaw: p.yaw,
        pitch: p.pitch,
        dist: p.dist,
        fov: p.fov,
        target: new pc.Vec3(p.target.x, p.target.y, p.target.z),
        key: '3d'
    };
}

function _getLowUpView(key, konf) {
    var _vcMob = !!(document.body && document.body.classList && document.body.classList.contains('sho-mobile'));
    var bounds = (konf && typeof konf._computeHouseBounds === 'function') ? konf._computeHouseBounds() : null;
    var center = new pc.Vec3(0, 0, 0);
    var size = new pc.Vec3(6, 5, 8);
    if (bounds && bounds.center && bounds.size) {
        center = bounds.center.clone();
        size = bounds.size.clone();
    }
    var camCfg = (konf && typeof konf.getCameraProfile === 'function') ? konf.getCameraProfile() : { targetFactor: 0.62, lowYFactor: 0.20, minLowY: 1.55, fov: 36 };
    var target = new pc.Vec3(center.x, center.y + size.y * camCfg.targetFactor, center.z);
    var distance = Math.max(camCfg.minViewDist || 15, Math.max(size.x, size.z) * (camCfg.distMul || 2.35));
    if (konf && typeof konf.getCameraHeightDistanceMul === 'function') {
        var bForMul = (bounds && bounds.center && bounds.size) ? bounds : null;
        distance *= konf.getCameraHeightDistanceMul(bForMul);
    }
    distance *= 1.15;
    if (key === 'n' || key === 's' || key === 'o' || key === 'w') distance *= 1.55;
    if (key === '3d') {
        distance *= 1.52;
        if (_vcMob) distance *= 1.14;
    }
    if (key === 'top') {
        distance *= 1.92;
        if (_vcMob) distance *= 1.22;
    }
    var lowY = Math.max(camCfg.minLowY, center.y + size.y * camCfg.lowYFactor);
    var yOff = lowY - target.y;
    var pos = new pc.Vec3(target.x, target.y + yOff, target.z + distance);
    if (key === 'n') pos.set(target.x, target.y + yOff, target.z - distance);
    else if (key === 's') pos.set(target.x, target.y + yOff, target.z + distance);
    else if (key === 'o') pos.set(target.x + distance, target.y + yOff, target.z);
    else if (key === 'w') pos.set(target.x - distance, target.y + yOff, target.z);
    else if (key === '3d') pos.set(target.x + distance * 0.65, target.y + yOff, target.z + distance * 0.85);
    else if (key === 'top') {
        var yawR = 0;
        var pitchR = 88 * Math.PI / 180;
        pos.set(
            target.x + distance * Math.cos(pitchR) * Math.sin(yawR),
            target.y + yOff + distance * Math.sin(pitchR),
            target.z + distance * Math.cos(pitchR) * Math.cos(yawR)
        );
    }

    if (key !== 'top' && camCfg.allowTopDown !== true && pos.y >= target.y) pos.y = target.y - 1.2;

    var offset = pos.clone().sub(target);
    var yaw = Math.atan2(offset.x, offset.z) * 180 / Math.PI;
    var pitch = Math.asin(offset.y / Math.max(1e-6, offset.length())) * 180 / Math.PI;
    return {
        yaw: yaw,
        pitch: pitch,
        dist: offset.length(),
        target: target,
        key: key,
        fov: (konf && typeof konf.getEffectiveCameraFov === 'function') ? konf.getEffectiveCameraFov() : (camCfg.fov || 36)
    };
}

function _animateTo(view, key) {
    var konf = window.SHK;
    if (!konf || !konf.orbit) return;

    var to = view || _getLowUpView(key, konf);
    if (!to) return;

    var fromYaw = konf.orbit.yaw;
    var fromPitch = konf.orbit.pitch;
    var fromDist = konf.orbit.dist;
    var fromTarget = konf.orbit.target.clone();
    var toYaw = to.yaw;
    var toPitch = to.pitch;
    var toDist = to.dist;
    var toTarget = to.target ? to.target.clone() : fromTarget.clone();
    var toFov = to.fov || 36;
    if (typeof konf.setCameraFovOverride === 'function') konf.setCameraFovOverride(toFov);
    else konf._cameraFovOverride = toFov;

    var dy = toYaw - fromYaw;
    while (dy > 180) dy -= 360;
    while (dy < -180) dy += 360;

    var steps = 62; // ~1.0s @16ms
    var step = 0;
    if (_animTimer) clearInterval(_animTimer);
    _animTimer = setInterval(function() {
        step++;
        var t = step / steps;
        t = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        konf.orbit.yaw = fromYaw + dy * t;
        konf.orbit.pitch = fromPitch + (toPitch - fromPitch) * t;
        konf.orbit.dist = fromDist + (toDist - fromDist) * t;
        konf.orbit.target.lerp(fromTarget, toTarget, t);
        if (konf._zoomSafe) konf._zoomSafe.minDist = Math.min(konf._zoomSafe.minDist || toDist, toDist);
        if (konf.orbit.minDist != null) konf.orbit.minDist = Math.min(konf.orbit.minDist, toDist);
        if (konf.entity && konf.entity.camera) {
            konf.entity.camera.fov = toFov;
        }
        if (step >= steps) {
            clearInterval(_animTimer);
            _animTimer = null;
            konf.orbit.yaw = toYaw;
            konf.orbit.pitch = toPitch;
            konf.orbit.dist = toDist;
            konf.orbit.target.copy(toTarget);
            if (konf._camNow && konf._camNow.target && konf._camNow.target.copy) {
                konf._camNow.yaw = toYaw;
                konf._camNow.pitch = toPitch;
                konf._camNow.dist = toDist;
                konf._camNow.target.copy(toTarget);
            } else {
                konf._camNow = { yaw: toYaw, pitch: toPitch, dist: toDist, target: toTarget.clone() };
            }
            var p = to.key || key;
            if (p === 'n' || p === 's' || p === 'o' || p === 'w') {
                console.log('[SH_CAMERA] Compass view ' + p.toUpperCase() + ' low-up active');
                console.log('[SH_CAMERA] position =', (toTarget.x + toDist * Math.sin(toYaw * Math.PI / 180) * Math.cos(toPitch * Math.PI / 180)).toFixed(2), (toTarget.y + toDist * Math.sin(toPitch * Math.PI / 180)).toFixed(2), (toTarget.z + toDist * Math.cos(toYaw * Math.PI / 180) * Math.cos(toPitch * Math.PI / 180)).toFixed(2));
                console.log('[SH_CAMERA] target =', toTarget.x.toFixed(2), toTarget.y.toFixed(2), toTarget.z.toFixed(2));
            }
        }
    }, 16);
}

SHViewControl.prototype.initialize = function() {
    if (!document.getElementById('shvc-css')) {
        var s = document.createElement('style');
        s.id = 'shvc-css';
        s.textContent = [
            '#shvc{position:fixed;bottom:24px;right:24px;z-index:9100;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:auto;user-select:none;}',
            '#shvc-toggle{display:none;height:36px;padding:0 13px;border-radius:20px;border:1.5px solid rgba(0,0,0,0.10);background:rgba(255,255,255,0.96);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 2px 10px rgba(0,0,0,0.14);cursor:pointer;align-items:center;gap:7px;font-size:11px;font-weight:800;color:#1D1D1F;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:0.05em;text-transform:uppercase;}',
            '#shvc-toggle:hover{background:#2C5F2E;color:#fff;border-color:#2C5F2E;}',
            '#shvc-toggle .shvc-tri{font-size:12px;line-height:1;transition:transform .16s ease;}',
            '#shvc.shvc-collapsed #shvc-toggle .shvc-tri{transform:rotate(-90deg);}',
            '#shvc-body{display:flex;flex-direction:column;align-items:center;gap:6px;}',
            '#shvc.shvc-collapsed #shvc-body{display:none;}',
            '#shvc-compass{position:relative;width:130px;height:130px;}',
            '#shvc-light{display:flex;gap:6px;}',
            '.shvc-light-btn{height:26px;padding:0 10px;border-radius:14px;border:1px solid rgba(0,0,0,0.14);background:rgba(255,255,255,0.92);font-size:10px;font-weight:700;cursor:pointer;color:#1D1D1F;letter-spacing:0.04em;text-transform:uppercase;}',
            '.shvc-light-btn.active{background:#2C5F2E;color:#fff;border-color:#2C5F2E;}',
            '.shvc-btn{position:absolute;width:43px;height:43px;border-radius:50%;border:1.5px solid rgba(0,0,0,0.10);background:rgba(255,255,255,0.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 2px 10px rgba(0,0,0,0.14);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#1D1D1F;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;transition:all 0.15s ease;line-height:1;}',
            '.shvc-btn:hover{background:#2C5F2E;color:#fff;border-color:#2C5F2E;transform:scale(1.10);box-shadow:0 4px 14px rgba(44,95,46,0.35);}',
            '.shvc-btn:active{transform:scale(0.96);}',
            '#shvc-n{top:0;left:44px;}',
            '#shvc-s{bottom:0;left:44px;}',
            '#shvc-o{right:0;top:44px;}',
            '#shvc-w{left:0;top:44px;}',
            '#shvc-center{top:44px;left:44px;background:rgba(44,95,46,0.10);border-color:rgba(44,95,46,0.25);color:#2C5F2E;font-size:14px;padding:0;}',
            '#shvc-center svg{width:20px;height:20px;display:block;}',
            '#shvc-center:hover{background:#2C5F2E;color:#fff;border-color:#2C5F2E;}',
            '#shvc-center:hover svg{color:#fff;}',
            '#shvc-extras{display:flex;gap:6px;flex-wrap:nowrap;justify-content:flex-end;}',
            '.shvc-extra-btn{height:30px;padding:0 12px;border-radius:20px;border:1.5px solid rgba(0,0,0,0.10);background:rgba(255,255,255,0.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 2px 8px rgba(0,0,0,0.12);cursor:pointer;font-size:11px;font-weight:700;color:#1D1D1F;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:0.06em;text-transform:uppercase;display:flex;align-items:center;justify-content:center;gap:4px;transition:all 0.15s ease;}',
            '.shvc-extra-btn:hover{background:#2C5F2E;color:#fff;border-color:#2C5F2E;box-shadow:0 4px 12px rgba(44,95,46,0.30);transform:translateY(-1px);}',
            '.shvc-extra-btn:active{transform:translateY(0);}',
            '.shvc-extra-btn.active{background:#111827;color:#fff;border-color:#111827;box-shadow:0 6px 18px rgba(17,24,39,0.26);}',
            '#shvc-explode{width:34px;padding:0;font-size:16px;}',
            '.shvc-btn[data-tip]:hover::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);white-space:nowrap;background:rgba(29,29,31,0.92);color:#fff;font-size:10px;font-weight:600;padding:3px 8px;border-radius:6px;pointer-events:none;}',
            'body.sho-tablet #shvc{top:82px;right:12px;bottom:auto;}',
            'body.sho-mobile #shvc{top:max(62px,env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));bottom:auto;}',
            'body.sho-mobile #shvc-toggle{display:flex;height:40px;padding:0 14px;font-size:10px;min-height:44px;}',
            'body.sho-mobile #shvc-compass{width:96px;height:96px;}',
            'body.sho-mobile .shvc-btn{width:32px;height:32px;font-size:11px;}',
            'body.sho-mobile #shvc-n{left:32px;}',
            'body.sho-mobile #shvc-s{left:32px;}',
            'body.sho-mobile #shvc-o{top:32px;}',
            'body.sho-mobile #shvc-w{top:32px;}',
            'body.sho-mobile #shvc-center{top:32px;left:32px;}',
            'body.sho-mobile .shvc-extra-btn{min-height:40px;padding:0 14px;font-size:11px;}'
        ].join('\n');
        document.head.appendChild(s);
    }

    if (document.getElementById('shvc')) return;
    var wrap = document.createElement('div');
    wrap.id = 'shvc';
    wrap.innerHTML =
        '<button id="shvc-toggle" type="button" aria-expanded="true">' +
        '<span class="shvc-tri">▾</span><span>View</span>' +
        '</button>' +
        '<div id="shvc-body">' +
        '<div id="shvc-compass">' +
        '<button class="shvc-btn" id="shvc-n" data-view="n">N</button>' +
        '<button class="shvc-btn" id="shvc-s" data-view="s">S</button>' +
        '<button class="shvc-btn" id="shvc-o" data-view="o">E</button>' +
        '<button class="shvc-btn" id="shvc-w" data-view="w">W</button>' +
        '<button class="shvc-btn" id="shvc-center" data-view="3d">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="3" y="11" width="18" height="10" rx="2"/>' +
        '<path d="M2 12L12 4l10 8"/>' +
        '<rect x="9" y="15" width="6" height="6" rx="1" stroke="none" fill="currentColor" opacity="0.45"/>' +
        '</svg>' +
        '</button>' +
        '</div>' +
        '<div id="shvc-extras">' +
        '<button class="shvc-extra-btn" data-view="top">⊕ Top</button>' +
        '<button class="shvc-extra-btn" data-view="3d">↻ 3D</button>' +
        '<button class="shvc-extra-btn" id="shvc-explode" type="button" aria-label="Aufbauansicht">⧉</button>' +
        '</div>' +
        '</div>';
    document.body.appendChild(wrap);

    function applyVcLabels() {
        var tr = (typeof window.SHL_t === 'function' && window.SHL_t) || function(k) { return k; };
        var tg = document.getElementById('shvc-toggle');
        if (tg) {
            tg.setAttribute('title', tr('vc.tip_toggle'));
            var sp = tg.querySelector('span:not(.shvc-tri)');
            if (sp) sp.textContent = tr('vc.view');
        }
        var btnN = document.getElementById('shvc-n');
        var btnS = document.getElementById('shvc-s');
        var btnO = document.getElementById('shvc-o');
        var btnW = document.getElementById('shvc-w');
        if (btnN) { btnN.textContent = tr('vc.c_n'); btnN.setAttribute('data-tip', tr('vc.tip_n')); }
        if (btnS) { btnS.textContent = tr('vc.c_s'); btnS.setAttribute('data-tip', tr('vc.tip_s')); }
        if (btnO) { btnO.textContent = tr('vc.c_e'); btnO.setAttribute('data-tip', tr('vc.tip_e')); }
        if (btnW) { btnW.textContent = tr('vc.c_w'); btnW.setAttribute('data-tip', tr('vc.tip_w')); }
        var c3 = document.getElementById('shvc-center');
        if (c3) c3.setAttribute('data-tip', tr('vc.tip_3d'));
        var ex = wrap.querySelectorAll('#shvc-extras .shvc-extra-btn');
        if (ex[0]) { ex[0].textContent = '⊕ ' + tr('vc.lbl_top'); ex[0].setAttribute('title', tr('vc.tip_top')); }
        if (ex[1]) { ex[1].textContent = '↻ ' + tr('vc.lbl_3d'); ex[1].setAttribute('title', tr('vc.tip_3d')); }
        if (ex[2]) { ex[2].textContent = '⧉'; ex[2].setAttribute('title', 'Aufbauansicht: Dach, Wände, Ecken und Bodenmodule auffächern'); }
    }
    applyVcLabels();
    try { document.addEventListener('sho-lang-changed', applyVcLabels); } catch (e0) {}

    function _isMobileLayout() {
        return !!(document.body && document.body.classList.contains('sho-mobile'));
    }
    function _setCollapsed(collapsed, remember) {
        wrap.classList.toggle('shvc-collapsed', !!collapsed);
        var tgl = document.getElementById('shvc-toggle');
        if (tgl) tgl.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        if (remember && window.localStorage) {
            try { localStorage.setItem('shvcCollapsed', collapsed ? '1' : '0'); } catch(e) {}
        }
    }
    function _applyDefaultCollapsed() {
        if (!_isMobileLayout()) {
            _setCollapsed(false, false);
            return;
        }
        var stored = null;
        if (window.localStorage) {
            try { stored = localStorage.getItem('shvcCollapsed'); } catch(e) {}
        }
        if (stored === '1' || stored === '0') {
            _setCollapsed(stored === '1', false);
            return;
        }
        _setCollapsed(true, false);
    }

    var toggle = document.getElementById('shvc-toggle');
    if (toggle) toggle.addEventListener('click', function(e) {
        e.stopPropagation();
        _setCollapsed(!wrap.classList.contains('shvc-collapsed'), true);
    });
    _applyDefaultCollapsed();
    window.addEventListener('sho:viewport', _applyDefaultCollapsed);

    wrap.querySelectorAll('[data-view]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            var key = this.getAttribute('data-view');
            if (!key) return;
            if (key === 'n' || key === 's' || key === 'o' || key === 'w' || key === '3d' || key === 'top') {
                _animateTo(null, key);
                return;
            }
            if (_VIEWS[key]) _animateTo(_VIEWS[key], key);
        });
    });

    window.SH_updateExplodedButton = function(active) {
        var b = document.getElementById('shvc-explode');
        if (b) b.classList.toggle('active', !!active);
    };
    var bExplode = document.getElementById('shvc-explode');
    if (bExplode) bExplode.addEventListener('click', function(e) {
        e.stopPropagation();
        if (window.SH_toggleExplodedView) window.SH_toggleExplodedView();
    });
    if (window.SHK && window.SHK._explodedView) window.SH_updateExplodedButton(!!window.SHK._explodedView.active);

    function _refreshLightButtons() {
        var isEven = !!window.SH_LIGHT_EVEN_ACTIVE;
        var bEven = document.getElementById('shvc-light-mode');
        if (bEven) bEven.classList.toggle('active', isEven);
    }
    var bSun = document.getElementById('shvc-sun-angle');
    if (bSun) bSun.addEventListener('click', function (e) {
        e.stopPropagation();
        if (window.SH_cycleSunAngle) window.SH_cycleSunAngle();
    });
    var bLight = document.getElementById('shvc-light-mode');
    if (bLight) bLight.addEventListener('click', function (e) {
        e.stopPropagation();
        if (window.SH_toggleLightMode) window.SH_toggleLightMode();
        _refreshLightButtons();
    });
    _refreshLightButtons();

    function _shvcApplyCompassLayout(px, bw, o) {
        var comp = document.getElementById('shvc-compass');
        if (!comp) return;
        comp.style.width = px + 'px';
        comp.style.height = px + 'px';
        var fs = Math.max(11, Math.round(13 * px / 108));
        var layout = [
            ['shvc-n', { top: 0, left: o }],
            ['shvc-s', { bottom: 0, left: o }],
            ['shvc-o', { right: 0, top: o }],
            ['shvc-w', { left: 0, top: o }],
            ['shvc-center', { top: o, left: o }]
        ];
        for (var ii = 0; ii < layout.length; ii++) {
            var id = layout[ii][0];
            var pos = layout[ii][1];
            var el = document.getElementById(id);
            if (!el) continue;
            el.style.width = bw + 'px';
            el.style.height = bw + 'px';
            el.style.top = '';
            el.style.left = '';
            el.style.right = '';
            el.style.bottom = '';
            if (pos.top != null) el.style.top = pos.top + 'px';
            if (pos.left != null) el.style.left = pos.left + 'px';
            if (pos.right != null) el.style.right = pos.right + 'px';
            if (pos.bottom != null) el.style.bottom = pos.bottom + 'px';
            if (id !== 'shvc-center') el.style.fontSize = fs + 'px';
        }
        var c3 = document.getElementById('shvc-center');
        if (c3) {
            var svg = c3.querySelector('svg');
            if (svg) {
                var sv = Math.max(18, Math.round(20 * px / 108));
                svg.style.width = sv + 'px';
                svg.style.height = sv + 'px';
            }
            c3.style.fontSize = Math.max(12, Math.round(14 * px / 108)) + 'px';
        }
    }
    window.SH_syncCompassToHouse = function () {
        var isMobile = !!(document.body && document.body.classList.contains('sho-mobile'));
        var isTablet = !!(document.body && document.body.classList.contains('sho-tablet'));
        var cfgRing = 108;
        var cfgBtn = 36;
        try {
            if (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') {
                cfgRing = Number(SH_CONFIG.get('UI.compassSize', 108)) || 108;
                cfgBtn = Number(SH_CONFIG.get('UI.compassBtnSize', 36)) || 36;
            }
        } catch (eCfg) {}
        var base = cfgRing;
        var layoutMul = 1.2;
        if (isMobile) {
            base = Math.round(cfgRing * 0.68);
            layoutMul = 0.92;
        } else if (isTablet) {
            layoutMul *= 1.12;
        }
        var px = Math.round(base * layoutMul);
        px = Math.max(isMobile ? 86 : (isTablet ? 118 : 118), px);
        if (isMobile) px = Math.min(px, 102);
        var bw = Math.max(30, Math.round((px * cfgBtn) / cfgRing));
        var o = Math.round((px - bw) / 2);
        _shvcApplyCompassLayout(px, bw, o);
    };
    try {
        document.addEventListener('sho:viewport', function () {
            if (typeof window.SH_syncCompassToHouse === 'function') window.SH_syncCompassToHouse();
        });
    } catch (eVp) {}
    window.SH_syncCompassToHouse();
};
