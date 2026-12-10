/* Home page (also loaded by About and Consulting for the member list):
   opening chart, key figures, research tiles, the scroll story, members. */
{
  const C = window.YUSAG_CONTENT || {}, esc = window.YUSAGSite.esc, P = window.YUSAGPosts;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- opening band: the logo drawn as a full-size win-probability chart ---------- */
  const fig = document.querySelector("[data-hero-fig]");
  const svg = fig && fig.querySelector("svg");
  let drawnOnce = false;
  const PTS = [[0.00, 0.94], [0.14, 0.91], [0.28, 0.87], [0.42, 0.80], [0.54, 0.66], [0.66, 0.48], [0.80, 0.27], [0.93, 0.10]];
  const DOTS = [1, 2, 3, 6];
  function drawHero() {
    if (!svg) return;
    const r = svg.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
    if (!W || !H) return;
    const wide = W > 820;
    const x0 = wide ? W * 0.06 : 16, x1 = wide ? W * 0.94 : W - 24, y0 = H * 0.04, y1 = H * 0.9;
    const X = (f) => x0 + f * (x1 - x0), Y = (f) => y0 + f * (y1 - y0);
    const pts = PTS.map(([a, b]) => [X(a), Y(b)]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [cx, cy] = pts[i], mx = (px + cx) / 2; d += ` C${mx} ${py} ${mx} ${cy} ${cx} ${cy}`; }
    const yh = wide ? H * 0.66 : Math.min(H * 0.8, 230), yw = yh * 337 / 385, yx = X(wide ? 0.69 : 0.56) - yw / 2, yy = y1 - yh + 4;
    const grid = [0.25, 0.5, 0.75].map((f) => `<line x1="${x0}" x2="${x1}" y1="${Y(1 - f)}" y2="${Y(1 - f)}" class="hg"/>`).join("");
    const qs = wide ? ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"].map((q, i) => `<text x="${X((i + 0.5) / 4)}" y="${y1 + 28}" text-anchor="middle" class="ht">${q}</text>`).join("") : "";
    const end = pts[pts.length - 1];
    const callout = wide ? `<g class="hc"><line x1="${end[0]}" y1="${end[1] + 24}" x2="${end[0]}" y2="${end[1] + 58}"/><text x="${x1}" y="${end[1] + 82}" text-anchor="end">Win probability</text><text x="${x1}" y="${end[1] + 112}" text-anchor="end" class="big">97.3%</text></g>` : "";
    const first = !drawnOnce && !reduce;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `${grid}<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" class="hb"/>${qs}
      <path d="${d}" class="hl${first ? " anim" : ""}" pathLength="1"/>
      ${DOTS.map((i, k) => `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="${wide ? 8 : 6}" class="hd" style="animation-delay:${first ? 0.3 + k * 0.28 : 0}s"/>`).join("")}
      <image href="assets/img/y-mask.png" x="${yx}" y="${yy}" width="${yw}" height="${yh}" class="hy"/>
      <circle cx="${end[0]}" cy="${end[1]}" r="${wide ? 22 : 16}" class="hr"/><circle cx="${end[0]}" cy="${end[1]}" r="${wide ? 11 : 8}" class="hk"/>${callout}`;
    drawnOnce = true;
  }
  if (svg) { const heroRO = new ResizeObserver(drawHero); heroRO.observe(svg); }

  /* ---------- key figures ---------- */
  const sb = document.querySelector("[data-stats]");
  if (sb && C.stats) {
    sb.innerHTML = C.stats.map((s) => `<div class="fg"><b data-n="${+s.value}">${+s.value}</b><span>${esc(s.label)}</span></div>`).join("");
    if (!reduce) sb.querySelectorAll("[data-n]").forEach((el) => {
      const endN = +el.dataset.n, t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(endN * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- research tiles ---------- */
  const ICON = {
    basketball: '<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7v34M12 12c6 6 6 18 0 24M36 12c-6 6-6 18 0 24"/>',
    football: '<ellipse cx="24" cy="24" rx="19" ry="11" transform="rotate(-35 24 24)"/><path d="M18 30l12-12M20 23l3 3M23 20l3 3M26 17l3 3"/>',
    baseball: '<circle cx="24" cy="24" r="17"/><path d="M13 12c5 6 5 18 0 24M35 12c-5 6-5 18 0 24"/><path d="M12 17l3 1M11 23h3M12 29l3-1M36 17l-3 1M37 23h-3M36 29l-3-1"/>',
    chart: '<path d="M8 40V8M8 40h32"/><path d="M13 32l8-9 6 5 11-13"/><circle cx="38" cy="15" r="2.5"/>'
  };
  const iconFor = (sport) => ICON[String(sport || "").toLowerCase()] || ICON.chart;
  const tiles = document.querySelector("[data-tiles]");
  function renderTiles(posts) {
    if (!tiles) return;
    const list = (posts || []).slice(0, 4);
    const html = list.map((p) => `<a class="tile" href="${esc(p.url)}"><svg viewBox="0 0 48 48" aria-hidden="true">${iconFor(p.sport)}</svg>
        <span class="t-sport">${esc(p.sport || "Research")}</span><b>${esc(p.title)}</b><span class="t-meta">${esc(p.author || "YUSAG")} · ${esc(P.fmtDate(p.date))}</span></a>`).join("");
    const pending = posts === null ? "Published research appears here on the live site." : "More research is on the way from our analysts.";
    tiles.innerHTML = html + (list.length < 4 ? `<a class="tile soon" href="research.html"><svg viewBox="0 0 48 48" aria-hidden="true">${ICON.chart}</svg><span class="t-sport">In progress</span><b>${pending}</b><span class="t-meta">See the research page</span></a>` : "");
  }
  if (tiles && P) P.loadPosts().then(renderTiles);

  /* ---------- members ---------- */
  const tm = document.querySelector("[data-team]");
  if (tm && C.team) tm.innerHTML = C.team.map((p) => `<div class="mh-row"><b>${esc(p.name)}</b><span>${esc(p.role)}</span></div>`).join("");

  /* ---------- portal preview chart (sample numbers, consulting page) ---------- */
  const pm = document.querySelector("[data-pm-chart]");
  if (pm) {
    const games = [[58, 1], [64, 1], [49, 0], [71, 1], [55, 0], [62, 1], [66, 1], [59, 0]], max = 80;
    pm.innerHTML = games.map(([v, w]) => `<span class="${w ? "w" : "l"}" style="height:${(v / max) * 100}%" title="${v} points"></span>`).join("");
  }
}
