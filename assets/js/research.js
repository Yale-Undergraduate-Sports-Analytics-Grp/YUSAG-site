/* Research page: live figure, readout, feature, sortable index with filters, breakdown by sport. */
{
  const CFG = window.YUSAG_CONFIG || {}, esc = window.YUSAGSite.esc, P = window.YUSAGPosts;
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let posts = [], ready = false, previewOnly = false, sport = "All", sortKey = "date", sortDir = -1;
  const q = $("#research-search");

  /* ---------- Fig. 1: shot-density heat map (illustrative) ---------- */
  const heat = $("[data-heat]");
  if (heat) {
    // half court, 50 ft wide × 43 ft deep → 500 × 430 units; basket at (250, 52)
    const U = 10, BX = 250, BY = 52, R = 13;
    const g = (x, y, cx, cy, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
    const dens = (x, y) => {
      const d = Math.hypot(x - BX, y - BY), three = Math.abs(d - 245) < 22 ? 0.45 : 0;
      return 1.0 * g(x, y, BX, BY, 30) + 0.5 * g(x, y, BX, 120, 45) + 0.55 * g(x, y, 30, 40, 22) + 0.55 * g(x, y, 470, 40, 22)
        + three * (0.6 + 0.4 * Math.cos((Math.atan2(y - BY, x - BX) - Math.PI / 2) * 2)) + 0.08 * g(x, y, 250, 180, 90);
    };
    const hexes = [];
    const w = Math.sqrt(3) * R;
    for (let row = 0, y = R; y < 430; row++, y += R * 1.5) for (let x = row % 2 ? w : w / 2; x < 500; x += w) hexes.push([x, y, dens(x, y)]);
    const max = Math.max(...hexes.map((h) => h[2]));
    const path = (x, y) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return `${i ? "L" : "M"}${(x + (R - 1) * Math.cos(a)).toFixed(1)} ${(y + (R - 1) * Math.sin(a)).toFixed(1)}`; }).join("") + "Z";
    const shade = (v) => { const t = Math.pow(v / max, 0.7); return `rgb(${Math.round(234 - t * 234)},${Math.round(241 - t * 188)},${Math.round(250 - t * 143)})`; };
    const top = hexes.reduce((a, b) => (b[2] > a[2] ? b : a));
    heat.innerHTML = `<g class="hx">${hexes.filter((h) => h[2] > 0.03 * max).map(([x, y, v], i) => `<path d="${path(x, y)}" fill="${shade(v)}" style="animation-delay:${reduce ? 0 : (Math.hypot(x - BX, y - BY) / 600).toFixed(2)}s"/>`).join("")}</g>
      <g class="crt"><path d="M0 0H500V430H0Z"/><path d="M170 0V190H330V0"/><circle cx="250" cy="190" r="60"/><path d="M30 0V140M470 0V140"/><path d="M30 140A237.5 237.5 0 0 0 470 140"/><circle cx="${BX}" cy="${BY}" r="7.5"/><path d="M220 40H280"/></g>
      <path d="${path(top[0], top[1])}" class="hx-top"/>
      <text x="${top[0] + 24}" y="${top[1] + 54}" class="hx-t">Most shots: at the rim</text>`;
  }

  /* ---------- filters ---------- */
  function sports() {
    const c = {}; posts.forEach((p) => { if (p.sport) c[p.sport] = (c[p.sport] || 0) + 1; });
    return [["All", posts.length], ...Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))];
  }
  function drawTabs() {
    $("[data-sport-tabs]").innerHTML = sports().map(([s, n]) => `<button type="button" aria-pressed="${s === sport}" data-s="${esc(s)}">${esc(s)} <span class="ct">${n}</span></button>`).join("");
  }
  $("[data-sport-tabs]").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; sport = b.dataset.s; drawTabs(); draw(); });
  q.addEventListener("input", draw);
  document.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.sort; if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = k === "date" ? -1 : 1; } draw();
  }));

  function filtered() {
    const term = q.value.trim().toLowerCase();
    return posts.filter((p) => (sport === "All" || p.sport === sport) && (!term || [p.title, p.summary, p.author, p.sport, (p.tags || []).join(" ")].join(" ").toLowerCase().includes(term)));
  }

  function draw() {
    const feat = $("[data-feature]"), body = $("[data-index] tbody");
    document.querySelectorAll("[data-sort]").forEach((b) => b.closest("th").setAttribute("aria-sort", b.dataset.sort === sortKey ? (sortDir > 0 ? "ascending" : "descending") : "none"));
    if (!ready) { body.innerHTML = `<tr><td colspan="4" class="muted">Loading…</td></tr>`; return; }
    if (previewOnly) { feat.innerHTML = ""; body.innerHTML = `<tr><td colspan="4" class="muted">Preview mode: published posts appear here on the live site (GitHub builds them from the _posts folder).</td></tr>`; return; }
    const list = filtered();
    $("[data-post-count]").textContent = `${list.length} of ${posts.length} ${posts.length === 1 ? "article" : "articles"}`;
    // the latest matching piece leads
    const latest = list.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    feat.innerHTML = latest ? `<a class="feature" href="${esc(latest.url)}">
        <div class="lead-cover">${latest.image ? `<img src="${esc(latest.image)}" alt="">` : P.cover(latest)}</div>
        <div class="lead-text"><p class="kicker">Latest · ${esc(latest.sport || "Research")}${latest.type ? " · " + esc(latest.type) : ""}</p><h3>${esc(latest.title)}</h3>${latest.summary ? `<p class="muted">${esc(latest.summary)}</p>` : ""}<p class="byline-s">${esc(latest.author || "YUSAG")} · ${esc(P.fmtDate(latest.date))}</p></div></a>` : "";
    const sorted = list.slice().sort((a, b) => String(a[sortKey] || "").localeCompare(String(b[sortKey] || "")) * sortDir);
    body.innerHTML = sorted.length ? sorted.map((p) => `<tr>
        <td class="d">${esc(P.fmtDate(p.date))}</td>
        <td><a href="${esc(p.url)}">${esc(p.title)}</a>${p.summary ? `<span>${esc(p.summary)}</span>` : ""}</td>
        <td>${esc(p.sport || "")}</td><td>${esc(p.author || "")}</td></tr>`).join("")
      : `<tr><td colspan="4" class="muted">${posts.length ? "No published research matches. Try another sport or search." : "Our first projects are underway. Published research will appear here."}</td></tr>`;
  }

  function readouts() {
    const sp = new Set(posts.map((p) => p.sport).filter(Boolean)), au = new Set();
    posts.forEach((p) => String(p.author || "").split(/\s*(?:&|,| and )\s*/).filter(Boolean).forEach((a) => au.add(a)));
    const latest = posts.map((p) => p.date).sort().pop();
    const set = (k, v) => ($(`[data-r="${k}"]`).textContent = v);
    set("articles", posts.length); set("sports", sp.size); set("authors", au.size);
    set("latest", latest ? new Date(latest + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "–");
    const counts = sports().slice(1), m = Math.max(1, ...counts.map((c) => c[1]));
    $("[data-breakdown]").innerHTML = counts.length ? counts.map(([s, n]) => `<div class="bd-row"><span>${esc(s)}</span><i><b style="width:${(n / m) * 100}%"></b></i><em>${n}</em></div>`).join("") : `<p class="muted">Appears once research is published.</p>`;
  }

  drawTabs(); draw();
  P.loadPosts().then((list) => {
    ready = true;
    if (list === null) previewOnly = true; else posts = list;
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(), m = sports().find(([x]) => x.toLowerCase() === h);
    if (m) sport = m[0];
    drawTabs(); draw(); readouts();
  });

  /* ---------- members: write-a-post shortcut ---------- */
  if (CFG.githubRepo) {
    $("[data-members]").hidden = false;
    const t = new Date(), day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    const tpl = `---\ntitle: "Your title"\nauthor: Your Name\nsport: Basketball\nkind: Article\nsummary: "One or two sentences on what you found."\ntags: []\n---\n\nWrite your post here. Use ## for section headings.\n`;
    $("[data-new-post]").href = `https://github.com/${CFG.githubRepo}/new/main/_posts?filename=${day}-your-title.md&value=${encodeURIComponent(tpl)}`;
    $("[data-how-to]").href = `https://github.com/${CFG.githubRepo}/blob/main/POSTING-RESEARCH.md`;
  }
}
