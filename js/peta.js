(function () {
  const S = SIG, $ = id => document.getElementById(id), U = " " + S.UNIT;
  const LAYERS = [["2024", "Produksi 2024"], ["2025", "Produksi 2025"], ["selisih", "Selisih 2025 − 2024"]];
  const src = window.json_Total2025_1;
  let year = "2025", geo, selected = null;

  const renderLegend = () => {
    $("legend-panel").innerHTML = "<h2>Legenda</h2>" + S.getLegendClasses(year).map(c => `<div class="legend-row"><span class="sw" style="background:${c.color}"></span>${c.label}</div>`).join("") + `<p class="note" style="margin-top:14px">Satuan: ${S.UNIT}</p>`;
  };
  const renderLayers = () => {
    $("layer-panel").innerHTML = "<h2>Layer</h2>" + LAYERS.map(([v, l]) => `<label class="layer-opt"><input type="radio" name="lyr" value="${v}"${v === year ? " checked" : ""}> ${l}</label>`).join("");
  };
  function showInfo(name) {
    const r = S.rows.find(x => x.kecamatan.toLowerCase() === String(name).toLowerCase());
    $("info-panel").innerHTML = r ? `<h2>${r.kecamatan}</h2>
      <dl class="detail-values"><div><dt>Produksi 2024</dt><dd>${S.fmt(r.total2024)}${U}</dd></div>
      <div><dt>Produksi 2025</dt><dd>${S.fmt(r.total2025)}${U}</dd></div>
      <div><dt>Selisih</dt><dd class="${r.selisih > 0 ? "up" : r.selisih < 0 ? "down" : ""}">${S.fmtSel(r.selisih)}${U}</dd></div>
      <div><dt>Perubahan</dt><dd class="${r.selisih > 0 ? "up" : r.selisih < 0 ? "down" : ""}">${S.fmtPct(r.persen)}</dd></div>
      <div><dt>Kontribusi 2025</dt><dd>${r.kontribusi.toFixed(1).replace(".", ",")}%</dd></div></dl>
      <span class="detail-status">${r.status}</span>` : "<h2>Info</h2><p class='note'>Klik kecamatan untuk melihat detail.</p>";
  }
  const styleOf = f => ({ color: S.css("--map-line"), weight: 1, opacity: 1, fillOpacity: 1, fillColor: S.getColorScale(year)(S.getValueByKecamatan(f.properties.WADMKC, year)) });
  const stroke = l => l.setStyle({ weight: selected && l.feature.properties.WADMKC === selected ? 3 : 1, color: selected && l.feature.properties.WADMKC === selected ? S.css("--kunyit") : S.css("--map-line") });
  function refresh() { renderLayers(); renderLegend(); geo && geo.eachLayer(l => { l.setStyle(styleOf(l.feature)); stroke(l); }); }
  const select = name => { selected = name; geo.eachLayer(stroke); showInfo(name); };

  function onTheme() {
    renderLegend();
    if (geo) geo.eachLayer(l => { l.setStyle(styleOf(l.feature)); stroke(l); });
  }
  const tileUrl = () => "https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png";
  const tileOpts = () => ({ maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
  let base, mapRef;

  function mount() {
    $("kec").innerHTML = S.rows.map(r => `<option value="${r.kecamatan}">`).join("");
    renderLayers(); renderLegend();
    if (!src || typeof L === "undefined") {
      $("map").innerHTML = '<div class="map-error"><h2>Peta belum termuat</h2><p class="note">File <b>data/Total2025_1.js</b> tidak ditemukan atau Leaflet gagal dimuat. Periksa folder <b>data/</b> dan koneksi internet.</p></div>';
      return;
    }
    const map = L.map("map", { zoomControl: false, minZoom: 8, maxZoom: 17 });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    mapRef = map; base = L.tileLayer(tileUrl(), tileOpts()).addTo(map);
    geo = L.geoJSON(src, {
      style: styleOf,
      onEachFeature: (f, layer) => {
        layer.bindTooltip(String(f.properties.WADMKC), { permanent: true, direction: "center", className: "lbl" });
        layer.bindPopup(`<b>${f.properties.WADMKC}</b><br>2024: ${S.fmt(+f.properties.Total2024)} ${U}<br>2025: ${S.fmt(+(f.properties["Total 2025"] ?? f.properties.Total2025))} ${U}<br>Selisih: ${S.fmtSel(+f.properties.Selisih)} ${U}`);
        layer.on({
          mouseover: e => e.target.setStyle({ weight: 3, color: S.css("--kunyit") }),
          mouseout: e => { e.target.setStyle(styleOf(e.target.feature)); stroke(e.target); },
          click: () => select(f.properties.WADMKC)
        });
      }
    }).addTo(map);
    const home = () => map.fitBounds(geo.getBounds(), { padding: [12, 12] });
    home();
    $("year").value = year;
    $("year").onchange = e => { year = e.target.value; refresh(); };
    $("layer-panel").onchange = e => { year = e.target.value; $("year").value = year; refresh(); };
    $("reset").onclick = home;
    $("fs").onclick = () => { const w = document.querySelector(".map-wrap"); w.requestFullscreen ? w.requestFullscreen() : w.webkitRequestFullscreen?.(); };
    document.addEventListener("fullscreenchange", () => map.invalidateSize());
    $("q").onchange = e => {
      const l = geo.getLayers().find(x => String(x.feature.properties.WADMKC).toLowerCase() === e.target.value.trim().toLowerCase());
      if (l) { map.fitBounds(l.getBounds(), { padding: [24, 24] }); select(l.feature.properties.WADMKC); }
    };
    document.addEventListener("themechange", onTheme);
    setTimeout(() => map.invalidateSize(), 150);
  }
  document.addEventListener("DOMContentLoaded", mount);
})();
