(function () {
  const S = SIG, U = S.UNIT, rows = [...S.rows].sort((a, b) => b.total2025 - a.total2025);
  const css = n => S.css(n);
  const axis = t => ({ title: { display: true, text: t } });
  const charts = {};
  const bar = { maxBarThickness: 24, borderRadius: 4, borderSkipped: "start" };
  function build() {
    Object.values(charts).forEach(c => c.destroy());
    Chart.defaults.color = css("--muted");
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    const grid = { color: css("--line"), drawTicks: false }, noGrid = { display: false }, noBorder = { border: { display: false } };
    const log = document.getElementById("log").checked;
    charts.c1 = new Chart("c1", { type: "bar", data: { labels: rows.map(r => r.kecamatan), datasets: [{ label: "2024", data: rows.map(r => r.total2024), backgroundColor: css("--map-mid"), ...bar }, { label: "2025", data: rows.map(r => r.total2025), backgroundColor: css("--map-high"), ...bar }] },
      options: { maintainAspectRatio: false, plugins: { legend: { labels: { usePointStyle: true, pointStyle: "rectRounded", boxHeight: 8 } }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${S.fmt(c.parsed.y)} ${U}` } } }, scales: { y: { type: log ? "logarithmic" : "linear", grid, ...noBorder, ...axis("Produksi (" + U + ")") }, x: { grid: noGrid, ...noBorder, ticks: { maxRotation: 60, minRotation: 45 } } } } });
    // Selisih: skala simetrik-logaritmik (symlog) agar nilai kecil dan besar sama-sama terbaca
    const C = 2, T = v => Math.sign(v) * Math.log10(1 + Math.abs(v) / C), TICKS = [-10000, -1000, -100, 0, 100, 1000, 10000];
    const d = [...S.rows].sort((a, b) => b.selisih - a.selisih);
    const colorOf = v => v <= -10000 ? css("--map-down-high") : v < 0 ? css("--map-down-low") : v === 0 ? "transparent" : v < 10000 ? css("--map-up-low") : css("--map-up-high");
    const valueLabels = { id: "valueLabels", afterDatasetsDraw(ch) {
      const { ctx, scales: { x } } = ch, meta = ch.getDatasetMeta(0);
      ctx.save(); ctx.fillStyle = css("--ink"); ctx.font = "600 11px " + Chart.defaults.font.family; ctx.textBaseline = "middle";
      meta.data.forEach((b, i) => { const v = d[i].selisih; ctx.textAlign = v < 0 ? "right" : "left"; ctx.fillText(v === 0 ? "0" : S.fmtSel(v), v < 0 ? b.x - 6 : Math.max(b.x, x.getPixelForValue(0)) + 6, b.y); });
      ctx.restore(); } };
    const zeroLine = { id: "zeroLine", beforeDatasetsDraw(ch) {
      const { ctx, chartArea: a, scales: { x } } = ch, z = x.getPixelForValue(0);
      ctx.save(); ctx.strokeStyle = css("--ink"); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(z, a.top); ctx.lineTo(z, a.bottom); ctx.stroke(); ctx.restore(); } };
    charts.c2 = new Chart("c2", { type: "bar", plugins: [valueLabels, zeroLine],
      data: { labels: d.map(r => r.kecamatan), datasets: [{ label: "Selisih", data: d.map(r => T(r.selisih)), backgroundColor: d.map(r => colorOf(r.selisih)), borderColor: d.map(r => r.selisih === 0 ? "transparent" : "#00000055"), borderWidth: 1, borderRadius: 0, borderSkipped: false, maxBarThickness: 20 }] },
      options: { maintainAspectRatio: false, indexAxis: "y", layout: { padding: { right: 16 } },
        plugins: { legend: { display: false }, tooltip: { callbacks: { title: c => c[0].label, label: c => "Selisih: " + S.fmtSel(d[c.dataIndex].selisih) + " " + U } } },
        scales: {
          x: { min: -4.7, max: 4.7, grid: { color: css("--line"), drawTicks: true }, border: { display: false },
            afterBuildTicks: sc => { sc.ticks = TICKS.map(v => ({ value: T(v) })); },
            ticks: { callback: v => { const r = Math.round(C * (Math.pow(10, Math.abs(v)) - 1)); return v === 0 ? "0" : (v < 0 ? "−" : "+") + S.fmt(Math.round(r / 10) * 10 || r); } },
            title: { display: true, text: "Selisih 2025 − 2024 (" + U + ", skala simetrik-logaritmik)" } },
          y: { grid: { display: false }, border: { color: css("--ink") }, ticks: { padding: 8 } } } } });
  }
  document.addEventListener("DOMContentLoaded", () => {
    const v = rows.map(r => r.total2025).sort((a, b) => a - b), med = (v[7] + v[8]) / 2;
    const c2 = S.rows.filter(r => ["Mijen", "Ngaliyan"].includes(r.kecamatan)).reduce((s, r) => s + r.total2025, 0);
    const k = [["Total kota 2025 (" + U + ")", S.fmt(S.T25)], ["Rata-rata", S.fmt(Math.round(S.T25 / v.length))], ["Median", S.fmt(med)], ["Kecamatan bernilai 0", S.rows.filter(r => !r.total2025).length], ["Konsentrasi Mijen + Ngaliyan", (c2 / S.T25 * 100).toFixed(1).replace(".", ",") + "%"]];
    document.getElementById("ind").innerHTML = k.map(([l, x]) => `<div class="kpi"><span>${l}</span><b>${x}</b></div>`).join("");
    const i = S.insights(); document.getElementById("n1").textContent = i[0]; document.getElementById("n2").textContent = i[1];
    document.getElementById("log").onchange = build; document.addEventListener("themechange", build);
    document.querySelectorAll("[data-png]").forEach(b => b.onclick = () => { const a = document.createElement("a"); a.href = document.getElementById(b.dataset.png).toDataURL("image/png"); a.download = b.dataset.png + ".png"; a.click(); });
    build();
  });
})();
