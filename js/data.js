(function () {
  const UNIT = "m²";
  const source = window.json_Total2025_1;
  if (!source || !Array.isArray(source.features))
    throw new Error("Dataset QGIS belum termuat.");
  const RAW = source.features.map(({ properties: p }) => {
    const a = Number(p.Total2024),
      b = Number(p["Total 2025"]);
    if (
      typeof p.WADMKC !== "string" ||
      !/^[A-Za-z ]{1,60}$/.test(p.WADMKC) ||
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      a < 0 ||
      b < 0
    )
      throw new Error("Atribut kecamatan tidak valid.");
    return [p.WADMKC, a, b];
  });
  const nf = new Intl.NumberFormat("id-ID");
  const fmt = (n) => nf.format(n);
  const rows = RAW.map(([kecamatan, total2024, total2025]) => {
    const selisih = total2025 - total2024;
    const persen =
      total2024 === 0
        ? total2025 === 0
          ? null
          : "baru"
        : (selisih / total2024) * 100;
    const status =
      total2024 === 0 && total2025 === 0
        ? "Tidak ada data"
        : selisih > 0
          ? "Naik"
          : selisih < 0
            ? "Turun"
            : "Tetap";
    return { kecamatan, total2024, total2025, selisih, persen, status };
  });
  const T24 = rows.reduce((s, r) => s + r.total2024, 0),
    T25 = rows.reduce((s, r) => s + r.total2025, 0);
  rows.forEach((r) => {
    r.kontribusi = T25 ? (r.total2025 / T25) * 100 : 0;
  });
  const fmtPct = (p) =>
    p === null
      ? "n/a"
      : p === "baru"
        ? "baru"
        : (p > 0 ? "+" : "") + p.toFixed(1).replace(".", ",") + "%";
  const fmtSel = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + fmt(Math.abs(n));
  // Ambil token saat render agar pilihan tema langsung diterapkan.
  const css = (n) =>
    getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const TOTAL = [
    ["Tercatat 0", "--map-zero"],
    ["Rendah (1 – 1.000)", "--map-low"],
    ["Sedang (> 1.000 – 10.000)", "--map-mid"],
    ["Tinggi (> 10.000)", "--map-high"],
  ];
  const DIV = [
    ["Turun besar (≤ −10.000)", "--map-down-high"],
    ["Turun kecil (−9.999 – −1)", "--map-down-low"],
    ["Tetap (0)", "--map-zero"],
    ["Naik kecil (1 – 9.999)", "--map-up-low"],
    ["Naik besar (≥ 10.000)", "--map-up-high"],
  ];
  const getValueByKecamatan = (name, year) => {
    const r = rows.find(
      (x) => x.kecamatan.toLowerCase() === String(name).trim().toLowerCase(),
    );
    return r ? (year === "selisih" ? r.selisih : r["total" + year]) : null;
  };
  const classOf = (year, v) =>
    year === "selisih"
      ? v <= -10000
        ? 0
        : v < 0
          ? 1
          : v === 0
            ? 2
            : v < 10000
              ? 3
              : 4
      : v <= 0
        ? 0
        : v <= 1000
          ? 1
          : v <= 10000
            ? 2
            : 3;
  const classes = (year) =>
    (year === "selisih" ? DIV : TOTAL).map(([l, v]) => [l, css(v)]);
  const getColorScale = (year) => (v) =>
    v == null ? css("--map-zero") : classes(year)[classOf(year, v)][1];
  const getLegendClasses = (year) =>
    classes(year).map(([label, color]) => ({ label, color }));
  const top = (key, dir, n = 5) =>
    [...rows].sort((a, b) => dir * (b[key] - a[key])).slice(0, n);
  const insights = () => {
    const mx = top("total2025", 1, 1)[0],
      up = top("selisih", 1, 1)[0],
      dn = top("selisih", -1, 1)[0];
    const c2 = rows
      .filter((r) => ["Mijen", "Ngaliyan"].includes(r.kecamatan))
      .reduce((s, r) => s + r.total2025, 0);
    return [
      `${mx.kecamatan} menyumbang ${mx.kontribusi.toFixed(1).replace(".", ",")}% produksi kota 2025, namun ${mx.selisih < 0 ? "turun" : "naik"} ${fmt(Math.abs(mx.selisih))} ${UNIT} dari 2024.`,
      `Kenaikan terbesar: ${up.kecamatan} (${fmtSel(up.selisih)} ${UNIT}). Penurunan terbesar: ${dn.kecamatan} (${fmtSel(dn.selisih)} ${UNIT}).`,
      `Mijen dan Ngaliyan memegang ${((c2 / T25) * 100).toFixed(1).replace(".", ",")}% total 2025; ${rows.filter((r) => r.total2025 === 0).length} kecamatan tercatat 0.`,
    ];
  };
  const titles = [
    "Konsentrasi produksi",
    "Perubahan terbesar",
    "Ketimpangan angka",
  ];
  window.SIG = {
    UNIT,
    rows,
    T24,
    T25,
    fmt,
    fmtPct,
    fmtSel,
    getValueByKecamatan,
    getColorScale,
    getLegendClasses,
    top,
    insights,
    titles,
    css,
  };
})();
