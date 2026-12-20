(function () {
  const S = SIG, $ = (id) => document.getElementById(id), U = " " + S.UNIT;
  const MAPS = { "2024": "peta/peta2024/index.html", "2025": "peta/peta2025/index.html", selisih: "peta/petaselisih/index.html" };
  const LAYERS = [["2024", "Luas Panen 2024"], ["2025", "Luas Panen 2025"], ["selisih", "Selisih 2025 − 2024"]];
  const frame = $("mapframe"), shell = $("shell");
  let year = "2025";

  const renderLegend = () => {
    $("legend-panel").innerHTML = "<h2>Legenda</h2>" + S.getLegendClasses(year)
      .map((c) => `<div class="legend-row"><span class="sw" style="background:${c.color}"></span>${c.label}</div>`).join("") +
      `<p class="note" style="margin-top:14px">Satuan: ${S.UNIT}</p>`;
  };
  const renderLayers = () => {
    $("layer-panel").innerHTML = "<h2>Layer</h2>" + LAYERS.map(([v, l]) =>
      `<label class="layer-opt"><input type="radio" name="lyr" value="${v}"${v === year ? " checked" : ""}> ${l}</label>`).join("");
    document.querySelectorAll('input[name=lyr]').forEach((r) => (r.onchange = () => show(r.value)));
  };
  function showInfo(name) {
    const r = S.rows.find((x) => x.kecamatan.toLowerCase() === String(name).toLowerCase());
    $("info-panel").innerHTML = r
      ? `<h2>${r.kecamatan}</h2>
      <dl class="detail-values"><div><dt>Luas Panen 2024</dt><dd>${S.fmt(r.total2024)}${U}</dd></div>
      <div><dt>Luas Panen 2025</dt><dd>${S.fmt(r.total2025)}${U}</dd></div>
      <div><dt>Selisih</dt><dd class="${r.selisih > 0 ? "up" : r.selisih < 0 ? "down" : ""}">${S.fmtSel(r.selisih)}${U}</dd></div>
      <div><dt>Perubahan</dt><dd class="${r.selisih > 0 ? "up" : r.selisih < 0 ? "down" : ""}">${S.fmtPct(r.persen)}</dd></div>
      <div><dt>Kontribusi 2025</dt><dd>${r.kontribusi.toFixed(1).replace(".", ",")}%</dd></div></dl>
      <span class="detail-status">${r.status}</span>`
      : "<h2>Info</h2><p class='note'>Klik kecamatan untuk melihat detail.</p>";
  }
  function show(k) {
    if (!MAPS[k]) k = "2025";
    year = k;
    document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
    if (!frame.src.endsWith(MAPS[k])) frame.src = MAPS[k];
    renderLayers(); renderLegend(); showInfo("");
    try { history.replaceState(null, "", "#" + k); } catch (e) {}
  }
  document.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => show(b.dataset.k)));
  $("reset").onclick = () => { frame.src = MAPS[year]; showInfo(""); };
  $("fs").onclick = () => { document.fullscreenElement ? document.exitFullscreen() : shell.requestFullscreen && shell.requestFullscreen(); };
  // klik kecamatan di dalam peta QGIS -> isi panel Info
  window.addEventListener("message", (e) => { if (e.data && e.data.sig === "kec") showInfo(e.data.name); });
  show(location.hash.slice(1) || "2025");
})();
