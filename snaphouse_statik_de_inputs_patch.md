# DE-Eingabeblock für `snaphouse_statik.html`

Diesen Block **im linken Input-Panel** unterhalb von **„Standort“** und oberhalb von **„Bausystem“** einfügen.

```html
<div class="section-divider">Deutschland · Lastannahmen</div>
<div class="field-row">
  <div class="field">
    <label>Schneezone</label>
    <select id="inSnowZone" onchange="onInputChange()">
      <option value="1">Zone 1</option>
      <option value="2" selected>Zone 2</option>
      <option value="3">Zone 3</option>
    </select>
  </div>
  <div class="field">
    <label>Windzone</label>
    <select id="inWindZone" onchange="onInputChange()">
      <option value="1">Zone 1</option>
      <option value="2" selected>Zone 2</option>
      <option value="3">Zone 3</option>
      <option value="4">Zone 4</option>
    </select>
  </div>
</div>

<div class="field-row">
  <div class="field">
    <label>Nutzungskategorie</label>
    <select id="inBuildingCat" onchange="onInputChange()">
      <option value="A" selected>A – Wohnen</option>
      <option value="B">B – Büro</option>
      <option value="C">C – Versammlung / Nutzung erhöht</option>
    </select>
  </div>
  <div class="field">
    <label>Expositionsfaktor Ce</label>
    <input type="number" id="inExposure" value="1.00" min="0.80" max="1.50" step="0.05" onchange="onInputChange()">
  </div>
</div>

<div class="field-row">
  <div class="field">
    <label>Temperaturfaktor Ct</label>
    <input type="number" id="inThermal" value="1.00" min="0.80" max="1.20" step="0.05" onchange="onInputChange()">
  </div>
  <div class="field">
    <label>Terrain</label>
    <select id="inTerrain" onchange="onInputChange()">
      <option value="II">II – Offenes Gelände</option>
      <option value="III" selected>III – Vorort / Mischgebiet</option>
      <option value="IV">IV – Stadt / dicht bebaut</option>
    </select>
  </div>
</div>

<div class="field">
  <label>Lastmodus</label>
  <select id="inLoadMode" onchange="onInputChange()" style="border-color:var(--cyan)">
    <option value="DE-V2" selected>Deutschland V2 – standortbezogene Voransätze</option>
    <option value="basic">Basic – einfache Voransätze</option>
  </select>
</div>

<div id="deLoadInfo" style="font-family:var(--mono);font-size:0.62rem;color:var(--muted);padding:6px 10px;background:var(--bg3);border-radius:5px;margin-top:-8px;margin-bottom:8px;line-height:1.6;">
  DE-V2 aktiv: Schnee/Wind werden aus Zone, Höhenlage, Rauigkeit und Dachform als Voransatz abgeleitet.
</div>
```

---

# JavaScript-Patch für `snaphouse_statik.html`

Diesen Block **unterhalb der bestehenden Script-Logik** ergänzen oder in die zentrale `onInputChange()`/Initialisierung einhängen.

```javascript
function SHS_readDeInputsFromHtml() {
  if (!window.SHS || !SHS.state) return;
  SHS.state.input = SHS.state.input || {};
  SHS.state.input.de = SHS.state.input.de || {};

  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  SHS.state.input.country = val('inLand', 'DE');
  SHS.state.input.de.postcode = val('inPLZ', '');
  SHS.state.input.de.city = val('inOrt', '');
  SHS.state.input.de.altitudeM = Number(val('inAlt', 0)) || 0;
  SHS.state.input.de.roughnessClass = parseInt(val('inRough', 3), 10) || 3;
  SHS.state.input.de.snowZone = parseInt(val('inSnowZone', 2), 10) || 2;
  SHS.state.input.de.windZone = parseInt(val('inWindZone', 2), 10) || 2;
  SHS.state.input.de.buildingCategory = val('inBuildingCat', 'A');
  SHS.state.input.de.exposureFactor = Number(val('inExposure', 1.0)) || 1.0;
  SHS.state.input.de.thermalFactor = Number(val('inThermal', 1.0)) || 1.0;
  SHS.state.input.de.terrainCategory = val('inTerrain', 'III');
  SHS.state.input.loadMode = val('inLoadMode', 'DE-V2');
}

(function patchOnInputChangeForSHS() {
  var oldOnInputChange = window.onInputChange;
  window.onInputChange = function () {
    if (typeof oldOnInputChange === 'function') oldOnInputChange();
    SHS_readDeInputsFromHtml();
    if (window.SHS && SHS.core && typeof SHS.core.runAll === 'function') {
      try { SHS.core.runAll(); } catch (e) { console.warn('SHS runAll failed', e); }
    }
  };
})();

window.addEventListener('load', function () {
  SHS_readDeInputsFromHtml();
  if (window.SHS && SHS.core && typeof SHS.core.runAll === 'function') {
    try { SHS.core.runAll(); } catch (e) { console.warn('Initial SHS runAll failed', e); }
  }
});
```

---

# Ergänzung für die Load-Cards

Wenn du die Badges dynamisch zeigen willst, kannst du in deiner UI/Bridge zusätzlich setzen:

```javascript
function SHS_fillZoneBadges() {
  if (!window.SHS || !SHS.state || !SHS.state.loads) return;
  var de = SHS.state.loads.de || {};
  var snow = document.getElementById('lb_snowzone');
  var wind = document.getElementById('lb_windzone');
  if (snow) snow.textContent = 'Schneezone ' + (de.snowZone || '—');
  if (wind) wind.textContent = 'Windzone ' + (de.windZone || '—');
}
```

Und nach jedem `SHS.core.runAll()` aufrufen.

---

# Empfohlene Script-Reihenfolge

```html
<script src="snaphouse_structural_core.js"></script>
<script src="snaphouse_structural_walls.js"></script>
<script src="snaphouse_structural_export.js"></script>
<script src="snaphouse_structural_ui.js"></script>
<script src="snaphouse_structural_members.js"></script>
<script src="snaphouse_structural_de_loads.js"></script>
<script src="snaphouse_statik_shs_bridge.js"></script>
```

---

# Nächster sinnvoller Schritt

Danach solltest du als Nächstes den **Vorstatik-Bericht als PDF-Ansicht** strukturieren, damit dein Statiker nicht nur JSON, sondern direkt ein lesbares Dokument bekommt.

