// ============================================================================
// SnapHouse — MATERIAL SYSTEM v5.8 (ID-only + Holz-Schärfe / Sperrholz-Overlay)
// PlayCanvas Script Name: "snapHouseMat"
//
// Nur vorhandene Editor-Materialien per Asset-ID:
//   - mat_osb
//   - mat_plywood
// Keine Runtime-Materialerzeugung, keine Textur-Bindung.
// ============================================================================
var SHMat = pc.createScript('snapHouseMat');
window.SHM = window.SHM || { mode: 'osb', mat: null, cache: {}, app: null, konf: null, _frame: 0 };
var SHM = window.SHM;

var _shmRebuildHooked = false;
var _DEFAULT_MATERIAL_ASSET_IDS = {
    osb: null,
    plywood: null
};
var _depLoadOnce = {};

function _SHM_tryAutoResolveMaterialId(app, mode) {
    if (!app || !app.assets || typeof app.assets.list !== 'function') return null;
    var primary = mode === 'plywood' ? 'mat_plywood' : 'mat_osb';
    var partials = mode === 'plywood'
        ? ['mat_plywood', 'plywood', 'sperrholz']
        : ['mat_osb', 'osb'];
    var i, a, n;
    try {
        var all = app.assets.list();
        for (i = 0; i < all.length; i++) {
            a = all[i];
            if (!a || a.type !== 'material') continue;
            n = String(a.name || '').toLowerCase();
            if (n === primary) return a.id;
        }
        for (var p = 0; p < partials.length; p++) {
            for (i = 0; i < all.length; i++) {
                a = all[i];
                if (!a || a.type !== 'material') continue;
                n = String(a.name || '').toLowerCase();
                if (n.indexOf(partials[p]) >= 0) return a.id;
            }
        }
    } catch (e0) {}
    return null;
}

function _resolveMaterialMode() {
    if (window.SH_USE_PLYWOOD === true) return 'plywood';
    if (window.SH_USE_PLYWOOD === false) return 'osb';
    if (window.SH_STATE && window.SH_STATE.materialMode) {
        return String(window.SH_STATE.materialMode).toLowerCase() === 'plywood' ? 'plywood' : 'osb';
    }
    return String(SHM.mode || 'osb').toLowerCase() === 'plywood' ? 'plywood' : 'osb';
}

function _getMaterialIdsFromConfig() {
    var fromCfg = (window.SH_CONFIG && typeof window.SH_CONFIG.get === 'function')
        ? window.SH_CONFIG.get('SCENE.woodMaterialAssetIds', null)
        : null;
    var fromWin = window.SHM_MATERIAL_ASSET_IDS || null;
    return {
        osb: (fromWin && fromWin.osb != null) ? fromWin.osb : ((fromCfg && fromCfg.osb != null) ? fromCfg.osb : _DEFAULT_MATERIAL_ASSET_IDS.osb),
        plywood: (fromWin && fromWin.plywood != null) ? fromWin.plywood : ((fromCfg && fromCfg.plywood != null) ? fromCfg.plywood : _DEFAULT_MATERIAL_ASSET_IDS.plywood)
    };
}

function _SHM_findTextureAllPartials(app, partials) {
    if (!app || !app.assets || !app.assets.list || !partials || !partials.length) return null;
    var pl = [];
    for (var p = 0; p < partials.length; p++) pl.push(String(partials[p] || '').toLowerCase());
    try {
        var all = app.assets.list();
        for (var i = 0; i < all.length; i++) {
            var it = all[i];
            if (!it || it.type !== 'texture') continue;
            var n = String(it.name || '').toLowerCase();
            var u = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
            var ok = true;
            for (var j = 0; j < pl.length; j++) {
                if (n.indexOf(pl[j]) < 0 && u.indexOf(pl[j]) < 0) { ok = false; break; }
            }
            if (ok) return it;
        }
    } catch (e) {}
    return null;
}
function _SHM_findTextureAllPartialsNoExr(app, partials) {
    if (!app || !app.assets || !app.assets.list || !partials || !partials.length) return null;
    var pl = [];
    for (var p = 0; p < partials.length; p++) pl.push(String(partials[p] || '').toLowerCase());
    var hits = [];
    try {
        var all = app.assets.list();
        for (var i = 0; i < all.length; i++) {
            var it = all[i];
            if (!it || it.type !== 'texture') continue;
            var n = String(it.name || '').toLowerCase();
            var u = (it.file && it.file.url) ? String(it.file.url).toLowerCase() : '';
            var ok = true;
            for (var j = 0; j < pl.length; j++) {
                if (n.indexOf(pl[j]) < 0 && u.indexOf(pl[j]) < 0) { ok = false; break; }
            }
            if (ok) hits.push(it);
        }
    } catch (e0) {}
    for (var h = 0; h < hits.length; h++) {
        var url = (hits[h].file && hits[h].file.url) ? String(hits[h].file.url).toLowerCase() : '';
        if (url.indexOf('.exr') < 0) return hits[h];
    }
    return hits.length ? hits[0] : null;
}
function _SHM_applyTextureAnisotropy(mat, app, wcfg) {
    if (!mat || !app || !app.graphicsDevice) return;
    var maxDev = 8;
    try {
        if (app.graphicsDevice.maxAnisotropy) maxDev = Math.min(16, app.graphicsDevice.maxAnisotropy);
    } catch (e0) {}
    var req = 12;
    try {
        if (wcfg && wcfg.textureAnisotropy != null) req = Number(wcfg.textureAnisotropy);
    } catch (e1) {}
    if (!isFinite(req)) req = 12;
    req = Math.max(1, Math.min(maxDev, req));
    var keys = ['diffuseMap', 'normalMap', 'glossMap', 'metalnessMap', 'specularMap', 'aoMap', 'emissiveMap'];
    for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (!Object.prototype.hasOwnProperty.call(mat, k) || !mat[k]) continue;
        try {
            var tex = mat[k];
            if (tex && typeof tex === 'object' && 'anisotropy' in tex) tex.anisotropy = req;
        } catch (eT) {}
    }
}

function _SHM_applyAlbedoVibrance(mat, wcfg) {
    if (!mat || !wcfg || !mat.diffuse || typeof pc === 'undefined' || !pc.Color || !pc.math) return;
    var v = Number(wcfg.albedoVibrance);
    if (!isFinite(v) || v <= 1.001) return;
    try {
        var c = mat.diffuse;
        mat.diffuse = new pc.Color(
            pc.math.clamp(c.r * v, 0, 1),
            pc.math.clamp(c.g * v, 0, 1),
            pc.math.clamp(c.b * v, 0, 1)
        );
    } catch (eA) {}
}

function _SHM_applyWoodSpecularEdgeRead(mat, wcfg) {
    if (!mat || !wcfg || wcfg.specularEdgeRead === false) return;
    try {
        var s = wcfg.woodSpecularRgb || [0.08, 0.075, 0.07];
        if (typeof pc !== 'undefined' && pc.Color) {
            mat.specular = new pc.Color(Number(s[0]), Number(s[1]), Number(s[2]));
        }
        if (mat.shininess !== undefined) mat.shininess = Math.max(Number(mat.shininess) || 12, 18);
    } catch (eS) {}
}

/** OSB + Sperrholz: Diffuse/Normal/Rough aus Projekt-Texturen + schärfere Filterung (Anisotropie). */
function _tryEnhanceWoodPbrOverlay(app, mat, mode) {
    if (!app || !mat || !mode) return;
    var wcfg = (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') ? window.SH_CONFIG.get('SCENE.woodPbr', null) : null;
    if (!wcfg) return;
    var m = String(mode).toLowerCase();
    if (m === 'osb' && wcfg.enableOsbTextureOverlay === false) return;
    if (m === 'plywood' && wcfg.enablePlywoodTextureOverlay === false) return;
    if (m !== 'osb' && m !== 'plywood') return;

    app.__shmWoodPbrDone = app.__shmWoodPbrDone || {};
    if (app.__shmWoodPbrDone[m]) return;

    var dPart = m === 'osb'
        ? (wcfg.osbDiffusePartials || ['oriented_strand_board', 'diff'])
        : (wcfg.plywoodDiffusePartials || ['plywood', 'diff']);
    var nPart = m === 'osb' ? wcfg.osbNormalPartials : wcfg.plywoodNormalPartials;
    var rPart = m === 'osb' ? wcfg.osbRoughPartials : wcfg.plywoodRoughPartials;
    if (m === 'plywood') {
        if (!nPart || !nPart.length) nPart = ['plywood', 'nor'];
        if (!rPart || !rPart.length) rPart = ['plywood', 'rough'];
    }

    var diff = _SHM_findTextureAllPartials(app, dPart);
    if (!diff) return;

    var nor = nPart ? _SHM_findTextureAllPartialsNoExr(app, nPart) : null;
    if (!nor && nPart) nor = _SHM_findTextureAllPartials(app, nPart);
    var rou = rPart ? _SHM_findTextureAllPartialsNoExr(app, rPart) : null;
    if (!rou && rPart) rou = _SHM_findTextureAllPartials(app, rPart);

    var til = m === 'osb'
        ? (Number(wcfg.osbDiffuseTiling) > 0 ? Number(wcfg.osbDiffuseTiling) : 1.2)
        : (Number(wcfg.plywoodDiffuseTiling) > 0 ? Number(wcfg.plywoodDiffuseTiling) : 1.0);

    function _awaitTex(t, next) {
        if (!t) { next(); return; }
        if (t.resource) { next(); return; }
        try {
            if (!t.loading) app.assets.load(t);
            if (typeof t.ready === 'function') t.ready(next);
            else next();
        } catch (e) { next(); }
    }

    var nStr = Number(m === 'osb' ? wcfg.osbNormalStrength : wcfg.plywoodNormalStrength);
    if (!isFinite(nStr) || nStr <= 0) nStr = m === 'osb' ? 0.55 : 0.48;
    var oShi = Number(m === 'osb' ? wcfg.osbShininess : wcfg.plywoodShininess);
    if (!isFinite(oShi) || oShi < 0) oShi = m === 'osb' ? 20 : 16;
    var oGloss = Number(m === 'osb' ? wcfg.osbGloss : wcfg.plywoodGloss);
    if (!isFinite(oGloss) || oGloss < 0) oGloss = m === 'osb' ? 0.22 : 0.16;
    var applyRough = m === 'osb' ? (wcfg.osbApplyRoughMap !== false) : (wcfg.plywoodApplyRoughMap !== false);

    function commitWoodPbr() {
        if (!mat || !diff || !diff.resource) return;
        try {
            mat.diffuseMap = diff.resource;
            if (mat.diffuse && typeof pc !== 'undefined' && pc.Color && pc.math) {
                var vib = Number(wcfg.albedoVibrance);
                if (!isFinite(vib) || vib < 1) vib = 1;
                vib = Math.min(vib, 1.18);
                mat.diffuse = new pc.Color(
                    pc.math.clamp(0.97 * vib, 0, 1),
                    pc.math.clamp(0.945 * vib, 0, 1),
                    pc.math.clamp(0.88 * vib, 0, 1)
                );
            }
            if (mat.diffuseMapTiling) mat.diffuseMapTiling = new pc.Vec2(til, til);
        } catch (e0) {}
        if (nor && nor.resource) {
            try {
                mat.normalMap = nor.resource;
                if (mat.bumpiness !== undefined) mat.bumpiness = nStr;
                if (mat.normalMapTiling) mat.normalMapTiling = new pc.Vec2(til, til);
            } catch (e1) {}
        }
        if (applyRough && rou && rou.resource) {
            try { if ('glossMap' in mat) mat.glossMap = rou.resource; } catch (e2) {}
        } else {
            try { if ('glossMap' in mat) mat.glossMap = null; } catch (e2b) {}
        }
        try {
            mat.shininess = oShi;
            if ('gloss' in mat) mat.gloss = oGloss;
        } catch (e3) {}
        _SHM_applyTextureAnisotropy(mat, app, wcfg);
        _SHM_applyWoodSpecularEdgeRead(mat, wcfg);
        try { if (mat.update) mat.update(); } catch (e4) {}
        app.__shmWoodPbrDone[m] = true;
        console.log('[SHM] Holz-PBR-Overlay (' + m + '): Maps + Anisotropie (wenn Texturen im Projekt)');
    }
    _awaitTex(diff, function () {
        _awaitTex(nor, function () {
            _awaitTex(rou, commitWoodPbr);
        });
    });
}
function _setMaterialOpaqueIfPossible(mat, mode) {
    if (!mat) return;
    try {
        if (typeof pc !== 'undefined' && pc.BLEND_NONE !== undefined) mat.blendType = pc.BLEND_NONE;
    } catch (e0) {}
    try { if ('opacity' in mat) mat.opacity = 1; } catch (e1) {}
    try { if ('alphaTest' in mat) mat.alphaTest = 0; } catch (e2) {}
    try { if ('depthWrite' in mat) mat.depthWrite = true; } catch (e3) {}
    try { if ('depthTest' in mat) mat.depthTest = true; } catch (e4) {}
    // Importierte GLB-Materialflags können Holztexturen verfälschen (z.B. VertexColor-Tint).
    // Hier explizit neutralisieren, damit mat_osb/mat_plywood wie im Editor aussehen.
    try { if ('diffuseVertexColor' in mat) mat.diffuseVertexColor = false; } catch (e5) {}
    try { if ('emissiveVertexColor' in mat) mat.emissiveVertexColor = false; } catch (e6) {}
    try { if ('aoVertexColor' in mat) mat.aoVertexColor = false; } catch (e7) {}
    try { if ('metalness' in mat) mat.metalness = 0; } catch (e8) {}
    try { if ('useMetalness' in mat) mat.useMetalness = false; } catch (e9) {}
    try {
        if ('emissive' in mat && typeof pc !== 'undefined' && pc.Color) {
            mat.emissive = new pc.Color(0, 0, 0);
        }
    } catch (e10) {}
    try { if (typeof mat.update === 'function') mat.update(); } catch (e11) {}
    var appSh = SHM.app || (window.SHK && window.SHK.app);
    if (appSh) {
        var wcfg0 = (window.SH_CONFIG && typeof SH_CONFIG.get === 'function') ? SH_CONFIG.get('SCENE.woodPbr', null) : null;
        if (wcfg0) {
            _SHM_applyTextureAnisotropy(mat, appSh, wcfg0);
            _SHM_applyAlbedoVibrance(mat, wcfg0);
            _SHM_applyWoodSpecularEdgeRead(mat, wcfg0);
            try { if (typeof mat.update === 'function') mat.update(); } catch (e12) {}
        }
    }
    console.log('[SHM] Material validiert als Opaque:', mode);
}

function _loadAssetById(app, id, label, onLoaded) {
    if (!app || !app.assets || typeof app.assets.get !== 'function') return false;
    if (id === null || id === undefined || id === '') return false;
    var a = app.assets.get(id);
    if (!a) {
        console.warn('[SHM] Asset-ID nicht gefunden:', id, label || '');
        return false;
    }
    if (a.resource) {
        if (onLoaded) onLoaded(a);
        return true;
    }
    try {
        if (typeof a.ready === 'function' && onLoaded) {
            a.ready(function () { onLoaded(a); });
        } else if (onLoaded) {
            a.once('load', function () { onLoaded(a); });
        }
    } catch (eR) {}
    try {
        app.assets.load(a);
        return true;
    } catch (eL) {
        console.warn('[SHM] Asset-Laden fehlgeschlagen:', id, label || '', eL && eL.message);
        return false;
    }
}

function _ensureMaterialDependencyTextures(app, materialAsset, mode) {
    if (!materialAsset || !materialAsset.data) return;
    var texId = materialAsset.data.diffuseMap;
    if (texId === null || texId === undefined || texId === '') return;
    var depKey = String(materialAsset.id) + ':' + String(texId);
    if (_depLoadOnce[depKey]) return;
    _depLoadOnce[depKey] = true;
    _loadAssetById(app, texId, mode + ':diffuseMap', function () {
        try {
            if (materialAsset.resource && typeof materialAsset.resource.update === 'function') {
                materialAsset.resource.update();
            }
        } catch (eU) {}
        SHM.cache[mode] = materialAsset.resource || SHM.cache[mode] || null;
        SHM.mat = SHM.cache[mode] || SHM.mat;
        if (SHM.mat) {
            _setMaterialOpaqueIfPossible(SHM.mat, mode);
            try {
                if (app && app.__shmWoodPbrDone) app.__shmWoodPbrDone[mode] = false;
            } catch (eFl) {}
            _tryEnhanceWoodPbrOverlay(app, SHM.mat, mode);
            walk_apply('dep-ready');
            console.log('[SHM] diffuseMap-Dependency bereit -> Re-Apply:', mode, 'texId=' + texId);
        }
    });
}

function _getMaterialResource(mode) {
    SHM.app = SHM.app || (window.SHK && window.SHK.app) || null;
    if (!SHM.app || !SHM.app.assets || typeof SHM.app.assets.get !== 'function') return null;
    if (SHM.cache[mode]) return SHM.cache[mode];

    var ids = _getMaterialIdsFromConfig();
    var id = mode === 'plywood' ? ids.plywood : ids.osb;
    if (id === null || id === undefined || id === '') {
        id = _SHM_tryAutoResolveMaterialId(SHM.app, mode);
    }
    if (id === null || id === undefined || id === '') {
        console.error('[SHM] Keine Asset-ID für Modus (weder config noch Auto-Match):', mode);
        return null;
    }
    var asset = SHM.app.assets.get(id);
    if (!asset) {
        var idAuto = _SHM_tryAutoResolveMaterialId(SHM.app, mode);
        if (idAuto != null && idAuto !== id) {
            id = idAuto;
            asset = SHM.app.assets.get(id);
        }
    }
    if (!asset) {
        console.error('[SHM] Material-Asset-ID nicht gefunden:', id, 'mode=' + mode);
        return null;
    }
    console.log('[SHM] Material-Asset gefunden:', mode, '| id=' + id + ' | name=' + (asset.name || '?'));
    _ensureMaterialDependencyTextures(SHM.app, asset, mode);
    if (!asset.resource) {
        try {
            _loadAssetById(SHM.app, id, mode + ':material', function (loadedAsset) {
                try {
                    if (!loadedAsset || !loadedAsset.resource) return;
                    _setMaterialOpaqueIfPossible(loadedAsset.resource, mode);
                    _tryEnhanceWoodPbrOverlay(SHM.app || (window.SHK && window.SHK.app), loadedAsset.resource, mode);
                    SHM.cache[mode] = loadedAsset.resource;
                    SHM.mat = SHM.cache[mode] || SHM.mat;
                    if (SHM.mode === mode) walk_apply();
                    console.log('[SHM] Material-Asset async bereit -> Re-Apply:', mode);
                } catch (eA) {}
            });
            console.log('[SHM] Material-Asset wird geladen:', id);
        } catch (e0) {
            console.error('[SHM] Laden Material-Asset fehlgeschlagen:', id, e0 && e0.message);
            return null;
        }
    }
    if (!asset.resource) {
        console.warn('[SHM] Material-Resource noch nicht bereit:', id);
        return null;
    }
    _setMaterialOpaqueIfPossible(asset.resource, mode);
    _tryEnhanceWoodPbrOverlay(SHM.app || (window.SHK && window.SHK.app), asset.resource, mode);
    SHM.cache[mode] = asset.resource;
    return SHM.cache[mode];
}

function _hashStringToUnit(s) {
    var h = 0;
    s = String(s || '');
    for (var i = 0; i < s.length; i++) {
        h = ((h << 5) - h) + s.charCodeAt(i);
        h |= 0;
    }
    return (h >>> 0) / 4294967296;
}

function _triNoiseFromString(s) {
    return [
        _hashStringToUnit(s + ':a') * 2 - 1,
        _hashStringToUnit(s + ':b') * 2 - 1,
        _hashStringToUnit(s + ':c') * 2 - 1
    ];
}

/** Nach material.clone(): Maps vom Asset-Original übernehmen (Clone verliert sie oft → „unsichtbare“ Wände). */
function _syncClonedMaterialFromBase(base, clone) {
    if (!base || !clone) return;
    var keys = [
        'diffuseMap', 'normalMap', 'heightMap', 'opacityMap', 'specularMap',
        'metalnessMap', 'glossMap', 'aoMap', 'emissiveMap', 'lightMap'
    ];
    var i, key;
    try {
        for (i = 0; i < keys.length; i++) {
            key = keys[i];
            if (Object.prototype.hasOwnProperty.call(base, key) && base[key])
                clone[key] = base[key];
        }
        if (base.diffuseMapTiling && clone.diffuseMapTiling && typeof clone.diffuseMapTiling.copy === 'function')
            clone.diffuseMapTiling.copy(base.diffuseMapTiling);
        if (base.diffuseMapOffset && clone.diffuseMapOffset && typeof clone.diffuseMapOffset.copy === 'function')
            clone.diffuseMapOffset.copy(base.diffuseMapOffset);
        if (base.normalMapTiling && clone.normalMapTiling && typeof clone.normalMapTiling.copy === 'function')
            clone.normalMapTiling.copy(base.normalMapTiling);
        if (base.normalMapOffset && clone.normalMapOffset && typeof clone.normalMapOffset.copy === 'function')
            clone.normalMapOffset.copy(base.normalMapOffset);
    } catch (e0) {}
    try { if (typeof clone.update === 'function') clone.update(); } catch (e1) {}
}

/**
 * Pro Root-Modul geklontes Holzmaterial: minimale Albedo-/Shininess-Streuung
 * (wirkt wie natürliche Brettschicht-Variation, bricht „eine Fläche“).
 */
function _materialForRootInstance(baseMat, entity, indexKey) {
    if (!baseMat || !entity) return baseMat;
    var mc = (window.SH_CONFIG && typeof SH_CONFIG.get === 'function')
        ? SH_CONFIG.get('SCENE.moduleContour', null)
        : null;
    var aj = mc && mc.perModuleAlbedoJitter != null ? Number(mc.perModuleAlbedoJitter) : 0;
    var sj = mc && mc.perModuleShininessJitter != null ? Number(mc.perModuleShininessJitter) : 0;
    if (aj <= 0 && sj <= 0) return baseMat;

    var key = String(entity.name || 'n') + '#' + String(indexKey);
    if (entity._shmJitterMat && entity._shmJitterBase === baseMat && entity._shmJitterKey === key)
        return entity._shmJitterMat;

    entity._shmJitterMat = null;
    entity._shmJitterBase = baseMat;
    entity._shmJitterKey = key;

    var clone = null;
    try {
        if (typeof baseMat.clone !== 'function') {
            console.warn('[SHM] Material.clone fehlt — Modul-Streuung übersprungen');
            return baseMat;
        }
        clone = baseMat.clone();
    } catch (eC) {
        console.warn('[SHM] Material.clone fehlgeschlagen — nutze Basis-Material', eC && eC.message);
        return baseMat;
    }
    if (!clone) return baseMat;
    entity._shmJitterMat = clone;
    _syncClonedMaterialFromBase(baseMat, clone);

    var n = _triNoiseFromString(key);
    try {
        if (aj > 0 && 'diffuse' in clone && clone.diffuse && typeof pc !== 'undefined' && pc.Color) {
            var d = clone.diffuse;
            var f0 = 1 + n[0] * aj;
            var f1 = 1 + n[1] * aj * 0.85;
            var f2 = 1 + n[2] * aj * 0.7;
            clone.diffuse = new pc.Color(
                pc.math.clamp(d.r * f0, 0.04, 1),
                pc.math.clamp(d.g * f1, 0.04, 1),
                pc.math.clamp(d.b * f2, 0.04, 1)
            );
        }
        if (sj > 0 && 'shininess' in clone) {
            var baseSh = clone.shininess != null ? clone.shininess : (mc && mc.materialShininess != null ? mc.materialShininess : 22);
            var nz = _hashStringToUnit(key + ':sh') * 2 - 1;
            clone.shininess = pc.math.clamp(baseSh + nz * sj, 4, 90);
        }
    } catch (eJ) {}
    try { if (typeof clone.update === 'function') clone.update(); } catch (eU) {}
    return clone;
}

function _applyModuleShadowMeshFlags(mi) {
    if (!mi) return;
    var mc = (window.SH_CONFIG && typeof SH_CONFIG.get === 'function')
        ? SH_CONFIG.get('SCENE.moduleContour', null)
        : null;
    if (!mc || mc.castShadows !== true) return;
    if (mc.moduleCastReceiveShadows === false) return;
    try { if ('receiveShadows' in mi) mi.receiveShadows = true; } catch (e0) {}
    try { if ('castShadows' in mi) mi.castShadows = true; } catch (e1) {}
}

function _applyToMeshInstances(meshInstances, mat, entityName) {
    if (!meshInstances || !meshInstances.length || !mat) return 0;
    var changed = 0;
    for (var i = 0; i < meshInstances.length; i++) {
        if (!meshInstances[i]) continue;
        meshInstances[i].material = mat;
        // WICHTIG: Opening-UI stellt teils über _shgOrigMat wieder her.
        // Damit kein altes GLB-Material (weiß/grau) zurückkommt, hier aktualisieren.
        meshInstances[i]._shgOrigMat = mat;
        _applyModuleShadowMeshFlags(meshInstances[i]);
        changed++;
    }
    if (changed > 0 && window.DEBUG_MODE) {
        console.log('[SHM]', SHM.mode, '→', entityName || '(unnamed)', '| MeshInstances:', changed);
    }
    return changed;
}

function _applyMaterialRecursive(entity, mat) {
    if (!entity || !mat) return 0;
    var total = 0;
    var name = entity.name || '(unnamed)';

    try {
        if (entity.render && entity.render.meshInstances) {
            total += _applyToMeshInstances(entity.render.meshInstances, mat, name + ' [render]');
        }
    } catch (e0) {}

    try {
        if (entity.model && entity.model.meshInstances) {
            total += _applyToMeshInstances(entity.model.meshInstances, mat, name + ' [model]');
        }
    } catch (e1) {}

    try {
        var renders = entity.findComponents ? entity.findComponents('render') : [];
        for (var r = 0; r < renders.length; r++) {
            total += _applyToMeshInstances(renders[r].meshInstances, mat, name + ' [render:child]');
        }
    } catch (e2) {}

    try {
        var models = entity.findComponents ? entity.findComponents('model') : [];
        for (var m = 0; m < models.length; m++) {
            total += _applyToMeshInstances(models[m].meshInstances, mat, name + ' [model:child]');
        }
    } catch (e3) {}

    if (total === 0) {
        console.warn('[SHM] Keine MeshInstances gefunden für Entity:', name);
    }
    return total;
}

window.SHM_applyEntity = function (entity, materialOverride) {
    var base = materialOverride || SHM.mat || window.SHM_lazyEnsureMat();
    var idx = (entity && entity._shmEntityIndex != null) ? entity._shmEntityIndex : 0;
    var inst = _materialForRootInstance(base, entity, 'single:' + idx);
    if (entity) entity._shmExpectedMat = inst;
    return _applyMaterialRecursive(entity, inst);
};

function walk_apply(reason) {
    var mat = SHM.mat;
    var k = SHM.konf;
    if (!mat || !k || !k._entities) return 0;
    var entitiesTouched = 0;
    var meshTouched = 0;

    for (var i = 0; i < k._entities.length; i++) {
        var e = k._entities[i];
        if (!e) continue;
        if (e.name && e.name.substring(0, 4) === 'SHP_') continue;
        e._shmEntityIndex = i;
        var inst = _materialForRootInstance(mat, e, i);
        e._shmExpectedMat = inst;
        meshTouched += _applyMaterialRecursive(e, inst);
        entitiesTouched++;
    }
    if (k._pL) {
        k._pL._shmEntityIndex = -1;
        var mL = _materialForRootInstance(mat, k._pL, 'roofL');
        k._pL._shmExpectedMat = mL;
        meshTouched += _applyMaterialRecursive(k._pL, mL);
    }
    if (k._pR) {
        k._pR._shmEntityIndex = -2;
        var mR = _materialForRootInstance(mat, k._pR, 'roofR');
        k._pR._shmExpectedMat = mR;
        meshTouched += _applyMaterialRecursive(k._pR, mR);
    }

    if (window.DEBUG_MODE || (reason && reason !== 'guard-scan')) {
        console.log('[SHM] applyAll done | mode=' + SHM.mode + ' | entities=' + entitiesTouched + ' | meshes=' + meshTouched + (reason ? ' | reason=' + reason : ''));
    }
    return meshTouched;
}
window.SHM_applyAll = walk_apply;

function _hasMaterialMismatch(entity, baseMat) {
    if (!entity || !baseMat) return false;
    var exp = entity._shmExpectedMat != null ? entity._shmExpectedMat : baseMat;
    var mismatch = false;
    function checkMeshInstances(meshInstances) {
        if (!meshInstances || !meshInstances.length || mismatch) return;
        for (var i = 0; i < meshInstances.length; i++) {
            var mi = meshInstances[i];
            if (!mi) continue;
            if (mi.material !== exp || mi._shgOrigMat !== exp) {
                mismatch = true;
                return;
            }
        }
    }
    try {
        if (entity.render && entity.render.meshInstances) checkMeshInstances(entity.render.meshInstances);
        if (!mismatch && entity.model && entity.model.meshInstances) checkMeshInstances(entity.model.meshInstances);
        if (!mismatch && entity.findComponents) {
            var renders = entity.findComponents('render') || [];
            for (var r = 0; r < renders.length && !mismatch; r++) checkMeshInstances(renders[r].meshInstances);
            var models = entity.findComponents('model') || [];
            for (var m = 0; m < models.length && !mismatch; m++) checkMeshInstances(models[m].meshInstances);
        }
    } catch (e0) {}
    return mismatch;
}

function _sceneHasMaterialMismatch(konf, mat) {
    if (!konf || !konf._entities || !mat) return false;
    for (var i = 0; i < konf._entities.length; i++) {
        var e = konf._entities[i];
        if (!e) continue;
        if (e.name && e.name.substring(0, 4) === 'SHP_') continue;
        if (_hasMaterialMismatch(e, mat)) return true;
    }
    if (konf._pL && _hasMaterialMismatch(konf._pL, mat)) return true;
    if (konf._pR && _hasMaterialMismatch(konf._pR, mat)) return true;
    return false;
}

function _syncModeToState(mode) {
    if (window.SH_setState && window.SH_STATE) {
        try { window.SH_setState({ materialMode: mode }, { silent: true }); } catch (e0) {}
    } else if (window.SH_STATE) {
        try { window.SH_STATE.materialMode = mode; } catch (e1) {}
    }
}

window.SHM_setMode = function (mode) {
    var normalized = String(mode || '').toLowerCase() === 'plywood' ? 'plywood' : 'osb';
    SHM.mode = normalized;
    SHM.mat = _getMaterialResource(normalized);
    _syncModeToState(normalized);
    walk_apply();
    try {
        if (window.SH_emit) window.SH_emit('material:changed', normalized);
    } catch (eE) {}
    console.log('[SHM] Mode aktiv:', normalized);
};

window.SHM_refreshWoodMaterials = function () {
    SHM.cache.osb = null;
    SHM.cache.plywood = null;
    if (SHM.app) SHM.app.__shmWoodPbrDone = null;
    var mode = _resolveMaterialMode();
    SHM.mode = mode;
    SHM.mat = _getMaterialResource(mode);
    walk_apply();
    console.log('[SHM] Holzmaterialien aus Asset-Registry neu geladen');
};

window.SHM_bindOptionalWoodTextures = function () {
    // Legacy-API bleibt erhalten, führt aber bewusst nur den neuen Asset-Weg aus.
    window.SHM_refreshWoodMaterials();
};

window.SHM_lazyEnsureMat = function () {
    var mode = _resolveMaterialMode();
    SHM.mode = mode;
    SHM.mat = _getMaterialResource(mode);
    return SHM.mat;
};

function _hookRebuildDone() {
    if (_shmRebuildHooked) return;
    if (typeof SH_on !== 'function') return;
    _shmRebuildHooked = true;
    SH_on('rebuild:done', function () {
        try {
            SHM.konf = window.SHK || SHM.konf;
            SHM.mode = _resolveMaterialMode();
            SHM.mat = _getMaterialResource(SHM.mode);
            walk_apply('init-delay');
            console.log('[SHM] rebuild:done -> Holzmaterial neu zugewiesen');
        } catch (e) {
            console.warn('[SHM] rebuild:done Fehler', e);
        }
    });
}

function _hideLegacyKonfPanel() {
    try {
        if (!document.getElementById('shm-hide-kf-css')) {
            var s = document.createElement('style');
            s.id = 'shm-hide-kf-css';
            s.textContent = '#kf-build{display:none!important;}';
        document.head.appendChild(s);
    }
        var btn = document.getElementById('kf-build');
        if (!btn) return;
        var el = btn;
        while (el && el !== document.body) {
            var st = window.getComputedStyle ? window.getComputedStyle(el) : null;
            if (st && st.position === 'fixed') {
                el.style.display = 'none';
                return;
            }
            el = el.parentElement;
        }
    } catch (e0) {}
}

SHMat.prototype.initialize = function () {
    SHM.app = this.app;
    SHM.konf = window.SHK || SHM.konf;
    SHM.mode = _resolveMaterialMode();
    SHM.mat = _getMaterialResource(SHM.mode);
    _hookRebuildDone();

    var self = this;
    [150, 700, 1800].forEach(function (ms) {
        setTimeout(function () {
            if (!self.app || SHM.app !== self.app) return;
            SHM.konf = window.SHK || SHM.konf;
            SHM.mode = _resolveMaterialMode();
            SHM.mat = _getMaterialResource(SHM.mode);
            walk_apply();
            _hideLegacyKonfPanel();
        }, ms);
    });
    _hideLegacyKonfPanel();
    setTimeout(_hideLegacyKonfPanel, 2500);
    setTimeout(_hideLegacyKonfPanel, 5000);
    console.log('[SHM v5.8] init (Holz Anisotropie + OSB/Sperrholz PBR-Overlay)');
};

SHMat.prototype.update = function () {
    SHM._frame++;
    if (!SHM.konf) {
        if (window.SHK) SHM.konf = window.SHK;
        else if (window.SHO && window.SHO.konf) SHM.konf = window.SHO.konf;
    }
    if (!SHM.konf || !SHM.konf._entities || SHM.konf._entities.length <= 0) return;

    var wanted = _resolveMaterialMode();
    if (wanted !== SHM.mode || !SHM.mat) {
        SHM.mode = wanted;
        SHM.mat = _getMaterialResource(wanted);
    }

    // Material-Guard: nur bei Abweichungen re-apply (kein Dauer-Spam).
    var hovering = !!(window.SHO3 && SHO3.uiState && SHO3.uiState.hoveredCells && SHO3.uiState.hoveredCells.length > 0);
    if (!hovering && SHM._frame % 20 === 0) {
        if (_sceneHasMaterialMismatch(SHM.konf, SHM.mat)) {
            walk_apply('guard-fix');
        }
    }
};
