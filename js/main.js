(function () {
  const PAGES = [["index.html", "Beranda"], ["peta.html", "Peta"], ["data.html", "Data"], ["statistik.html", "Statistik"], ["tentang.html", "Tentang"]];
  const root = document.documentElement, KEY = "sig-tema";
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const cur = location.pathname.split("/").pop() || "index.html";
  const icon = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${d}</svg>`;
  const LEAF = '<path d="M5 19c0-8 5-13 14-14 1 9-4 14-12 14"/><path d="M5 19c2-5 5-8 9-10"/>';
  function mount() {
    const nav = document.getElementById("site-nav");
    if (nav) {
      nav.className = "nav";
      nav.innerHTML = `<div class="wrap"><a class="brand" href="index.html"><span class="brand-mark">${icon(LEAF)}</span><span>SIG Biofarmaka<small>Kota Semarang</small></span></a>
      <ul id="menu">${PAGES.map(([h, t]) => `<li><a class="link" href="${h}"${h === cur ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul>
      <div class="nav-actions"><button id="theme-btn" class="icon-btn" aria-label="Ganti tema terang/gelap">${icon('<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>')}</button>
      <button id="menu-btn" class="icon-btn" aria-label="Menu" aria-expanded="false">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button></div></div>`;
      const menu = nav.querySelector("#menu"), mb = nav.querySelector("#menu-btn");
      mb.onclick = () => mb.setAttribute("aria-expanded", menu.classList.toggle("open"));
      nav.querySelector("#theme-btn").onclick = () => {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem(KEY, root.dataset.theme); } catch (e) {}
        document.dispatchEvent(new Event("themechange"));
      };
    }
    const f = document.getElementById("site-footer");
    if (f) f.innerHTML = `<div class="wrap footer-inner"><div><div class="footer-brand">SIG Tanaman Biofarmaka Kota Semarang</div><p>16 kecamatan · 2024–2025. Sumber: atribut layer KotaSemarangBiofarmaka2024. Satuan: ${SIG.UNIT}.</p></div><nav class="footer-links" aria-label="Navigasi footer">${PAGES.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav></div>`;
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))));
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  }
  SIG.countUp = el => {
    const to = +el.dataset.count;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void (el.textContent = SIG.fmt(to));
    const t0 = performance.now();
    (function step(t) { const p = Math.min((t - t0) / 900, 1); el.textContent = SIG.fmt(Math.round(to * p)); if (p < 1) requestAnimationFrame(step); })(t0);
  };
  document.addEventListener("DOMContentLoaded", mount);
})();
