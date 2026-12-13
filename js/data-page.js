(function () {
  const S = SIG, U = " " + S.UNIT;
  const COLS = [["kecamatan", "Kecamatan"], ["total2024", "2024"], ["total2025", "2025"], ["selisih", "Selisih"], ["persen", "Perubahan"], ["kontribusi", "Kontribusi"], ["status", "Status"]];
  let sortKey = "total2025", dir = -1;
  const $ = id => document.getElementById(id), max = Math.max(...S.rows.map(r => r.total2025), 1);
  const val = (r, k) => k === "persen" ? (typeof r.persen === "number" ? r.persen : r.persen === "baru" ? Infinity : -Infinity) : r[k];
  function view() {
    const q = $("q").value.toLowerCase(), st = $("st").value;
    return S.rows.filter(r => r.kecamatan.toLowerCase().includes(q) && (st === "Semua" || r.status === st))
      .sort((a, b) => { const x = val(a, sortKey), y = val(b, sortKey); return (typeof x === "string" ? x.localeCompare(y) : x - y) * dir; });
  }
  const arrow = r => r.selisih > 0 ? '<span class="up">▲ ' : r.selisih < 0 ? '<span class="down">▼ ' : "<span>■ ";
  function render() {
    $("head").innerHTML = COLS.map(([k, l]) => `<th scope="col" data-k="${k}" aria-sort="${k === sortKey ? (dir > 0 ? "ascending" : "descending") : "none"}"><button type="button" data-k="${k}">${l}${k === sortKey ? (dir > 0 ? " ↑" : " ↓") : ""}</button></th>`).join("");
    const rs = view();
    $("body").innerHTML = rs.length ? rs.map(r => `<tr data-n="${r.kecamatan}"><td><button class="row-detail" type="button" data-n="${r.kecamatan}">${r.kecamatan}</button></td><td class="num">${S.fmt(r.total2024)}</td><td class="num"><span class="bar" style="width:${r.total2025 / max * 60}px" aria-hidden="true"></span>${S.fmt(r.total2025)}</td><td class="num">${arrow(r)}${S.fmtSel(r.selisih)}</span></td><td class="num">${S.fmtPct(r.persen)}</td><td class="num">${r.kontribusi.toFixed(1).replace(".", ",")}%</td><td>${r.status}</td></tr>`).join("") : '<tr><td colspan="7">Tidak ada kecamatan yang cocok. Ubah kata kunci atau filter.</td></tr>';
    $("foot").innerHTML = `<tr><td>Total kota${U}</td><td class="num">${S.fmt(S.T24)}</td><td class="num">${S.fmt(S.T25)}</td><td class="num">${S.fmtSel(S.T25 - S.T24)}</td><td></td><td class="num">100%</td><td></td></tr>`;
  }
  function download(name, type, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
  document.addEventListener("DOMContentLoaded", () => {
    $("head").addEventListener("click", e => { const k = e.target.closest("button")?.dataset.k; if (!k) return; dir = k === sortKey ? -dir : 1; sortKey = k; render(); });
    $("body").addEventListener("click", e => {
      const r = S.rows.find(x => x.kecamatan === e.target.closest("tr")?.dataset.n); if (!r) return;
      $("dlg-body").innerHTML = `<h2>${r.kecamatan}</h2><p class="num">2024: ${S.fmt(r.total2024)}${U}<br>2025: ${S.fmt(r.total2025)}${U}<br>Selisih: ${S.fmtSel(r.selisih)} (${S.fmtPct(r.persen)})<br>Status: ${r.status}</p>`; $("dlg").showModal();
    });
    $("q").oninput = $("st").onchange = render;
    $("csv").onclick = () => download("biofarmaka.csv", "text/csv", ["kecamatan,total2024,total2025,selisih"].concat(S.rows.map(r => [r.kecamatan, r.total2024, r.total2025, r.selisih].join(","))).join("\n"));
    $("json").onclick = () => download("biofarmaka.json", "application/json", JSON.stringify(S.rows, null, 2));
    render();
  });
})();
