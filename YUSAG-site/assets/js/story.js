/* =========================================================================
   Home page scroll story, full screen: the game → the data → the model → the report.
   One SVG fills the screen; 24 example shots travel through all four scenes
   while the camera glides between them. Captions fade in over the picture.
   All numbers are illustrative.
   ========================================================================= */
{
  const story = document.querySelector("[data-story]");
  if (story) {
    const S = story.querySelector("[data-story-svg]");
    const caps = [...story.querySelectorAll("[data-cap]")];
    const steps = [...story.querySelectorAll(".story-steps li")];
    const bar = story.querySelector("[data-progress]");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const smooth = (t) => t * t * (3 - 2 * t);
    const f1 = (v) => v.toFixed(1);
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    /* ---------- court in perspective (feet → screen) ---------- */
    const ZV = 63, K = 832, G = 13082, HY = 42;
    const P = (X, Y, H = 0) => { const z = ZV - Y, sc = K / z; return [800 + X * sc, HY + G / z - H * sc, sc]; };
    const poly = (pts) => pts.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join(" ");
    const arc = (cx, cy, r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return P(cx + r * Math.cos(a), cy + r * Math.sin(a)); });
    const HOOP = [0, 5.25];
    const t3 = Math.acos(22 / 23.75);
    const courtLines = [
      poly([P(-25, 0), P(25, 0), P(25, 47), P(-25, 47), P(-25, 0)]),
      poly([P(-8, 0), P(-8, 19), P(8, 19), P(8, 0)]),
      poly(arc(0, 19, 6, 0, Math.PI * 2, 48)),
      poly([P(-22, 0), P(-22, 14.2)]), poly([P(22, 0), P(22, 14.2)]),
      poly(arc(HOOP[0], HOOP[1], 23.75, t3, Math.PI - t3, 60)),
      poly(arc(0, 47, 6, Math.PI, Math.PI * 2, 30))
    ];
    const floor = poly([P(-25, 0), P(25, 0), P(25, 47), P(-25, 47)]) + "Z";
    const rim = poly(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return P(0.75 * Math.cos(a), 5.25 + 0.75 * Math.sin(a), 10); }));
    const board = poly([P(-3, 4, 9.5), P(3, 4, 9.5), P(3, 4, 13), P(-3, 4, 13), P(-3, 4, 9.5)]);

    /* ---------- 24 example shots ---------- */
    const ZONES = [["At the rim", 7, 5], ["In the paint", 6, 3], ["Mid-range", 5, 2], ["Three", 6, 2]];
    const pexp = (d) => 0.68 * Math.exp(-0.034 * d);
    const shots = [];
    ZONES.forEach(([zone, n, makes], zi) => { for (let i = 0; i < n; i++) shots.push({ zi, zone, made: i < makes }); });
    shots.forEach((s, i) => {
      let X, Y;
      if (s.zi === 0) { const a = rnd() * Math.PI, r = 1.5 + rnd() * 3; X = r * Math.cos(a); Y = 5.25 + r * Math.sin(a); }
      else if (s.zi === 1) { X = -7 + rnd() * 14; Y = 7 + rnd() * 11; }
      else if (s.zi === 2) { const a = 0.35 + rnd() * (Math.PI - 0.7), r = 11 + rnd() * 9; X = r * Math.cos(a); Y = 5.25 + r * Math.sin(a); }
      else { const a = 0.3 + rnd() * (Math.PI - 0.6), r = 24.2 + rnd() * 2.2; X = r * Math.cos(a); Y = 5.25 + r * Math.sin(a); }
      s.d = Math.hypot(X - HOOP[0], Y - HOOP[1]);
      const p = P(X, Y); s.court = [p[0], p[1], Math.max(5, p[2] * 0.55)];
      const col = i < 12 ? 0 : 1, row = i % 12;
      s.table = [330 + col * 500, 214 + row * 46, 8];
      s.model = [790 + (s.d / 28) * 500, 618 - pexp(s.d) * 640 + (rnd() - 0.5) * 50, 9];
      s.n = i + 1;
    });
    shots.forEach((s) => { const within = shots.filter((t) => t.zi === s.zi).indexOf(s); s.report = [748 + within * 32, 352 + s.zi * 84, 12]; });
    // the highlighted shot: a contested three from the right wing
    const hl = shots.find((s) => s.zi === 3 && s.made);
    { const p = P(17, 22.4); hl.court = [p[0], p[1], p[2] * 0.6]; hl.d = 23.7; }

    /* ---------- players (offense filled, defense rings) ---------- */
    const OFF = [[17, 22.4], [-3, 30], [-19, 17], [-21, 3], [5, 9]], DEF = [[15.5, 19.5], [-2, 26.5], [-17, 15], [-19, 4.5], [3.5, 7.5]];

    /* ---------- the model's code, typed line by line ---------- */
    const CODE = [
      ["#", " Shot quality model"], ["", "shots <- read_csv(\"shot_log.csv\")"], ["", ""],
      ["", "fit <- glm(make ~ distance + contested,"], ["", "           family = binomial,"], ["", "           data = shots)"], ["", ""],
      ["", "zone_value <- shots |>"], ["", "  group_by(zone) |>"], ["", "  summarise(fg = mean(make))"]
    ];
    const curve = Array.from({ length: 29 }, (_, d) => `${d ? "L" : "M"}${f1(790 + (d / 28) * 500)} ${f1(618 - pexp(d) * 640)}`).join(" ");
    const digits = Array.from({ length: 26 }, (_, c) => Array.from({ length: 30 }, () => (rnd() < 0.5 ? (rnd() * 100).toFixed(0) : (rnd()).toFixed(2))).join("  "));
    const makes = ZONES.map(([, n, m]) => `${m} of ${n}`);

    S.innerHTML = `
      <defs>
        <radialGradient id="sg-light" cx="50%" cy="20%" r="75%"><stop offset="0" stop-color="#1C5AA8" stop-opacity=".55"/><stop offset="1" stop-color="#03101F" stop-opacity="0"/></radialGradient>
        <linearGradient id="sg-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D2A52"/><stop offset="1" stop-color="#123B6F"/></linearGradient>
        <filter id="sg-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="-2000" y="-2000" width="5600" height="5000" fill="#03101F"/>
      <rect x="-400" y="-300" width="2400" height="1500" fill="url(#sg-light)"/>
      <g class="sc sc0">
        <path d="${floor}" fill="url(#sg-floor)"/>
        ${courtLines.map((d) => `<path d="${d}" class="cl"/>`).join("")}
        <path d="${board}" class="board"/><path d="${rim}" class="rim"/>
        <g class="players">${OFF.map(() => `<circle class="po"/>`).join("")}${DEF.map(() => `<circle class="pd"/>`).join("")}</g>
        <path class="arcpath" d=""/><circle class="ball" r="9"/>
        <g class="callout"><text class="co-t" text-anchor="middle"></text><text class="co-s" text-anchor="middle"></text></g>
      </g>
      <g class="sc sc1">
        <g class="stream">${digits.map((d, c) => `<text x="${-300 + c * 84}" y="0" class="dg" style="animation-duration:${14 + (c % 5) * 3}s;animation-delay:-${c * 1.3}s">${d.split("  ").map((v, r) => `<tspan x="${-300 + c * 84}" dy="38">${v}</tspan>`).join("")}</text>`).join("")}</g>
        <rect x="270" y="120" width="1060" height="680" rx="14" class="sheet"/>
        <text x="300" y="168" class="th1">Shot log</text><text x="1300" y="168" class="th2" text-anchor="end">24 rows · cleaned and checked</text>
        <line x1="300" x2="1300" y1="186" y2="186" class="tline"/>
        ${shots.map((s) => `<text x="${s.table[0] + 26}" y="${s.table[1] + 7}" class="tr">${`Shot ${String(s.n).padStart(2, "0")}`}<tspan x="${s.table[0] + 140}">${s.d.toFixed(0)} ft</tspan><tspan x="${s.table[0] + 225}">${s.zone}</tspan><tspan x="${s.table[0] + 390}" class="${s.made ? "mk-t" : "ms-t"}">${s.made ? "Make" : "Miss"}</tspan></text>`).join("")}
        <line x1="800" x2="800" y1="196" y2="760" class="tline2"/>
      </g>
      <g class="sc sc2">
        <rect x="250" y="110" width="1100" height="600" rx="22" class="mon"/>
        <rect x="272" y="132" width="1056" height="556" rx="8" class="scr"/>
        <path d="M720 710 L880 710 L905 790 L695 790 Z" class="stand"/><rect x="640" y="788" width="320" height="12" rx="6" class="stand"/>
        <text x="300" y="172" class="code-h">model.R</text>
        ${CODE.map(([c, l], i) => `<text x="300" y="${222 + i * 40}" class="code${c ? " cmt" : ""}" data-line="${i}">${(c + l).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text>`).join("")}
        <line x1="760" x2="760" y1="150" y2="670" class="sep"/>
        <line x1="790" x2="1300" y1="618" y2="618" class="ax"/><line x1="790" x2="790" y1="190" y2="618" class="ax"/>
        <text x="1045" y="656" class="axt" text-anchor="middle">Distance from the basket (ft)</text>
        <text x="800" y="182" class="axt">Make probability</text>
        <path d="${curve}" class="fit" pathLength="1"/>
        <text x="1300" y="${f1(618 - pexp(28) * 640 - 46)}" class="fit-t" text-anchor="end">Model fit</text>
      </g>
      <g class="sc sc3">
        <rect x="520" y="78" width="580" height="748" rx="8" class="paper"/>
        <text x="566" y="150" class="rp1">Shot quality report</text>
        <text x="566" y="184" class="rp2">Opponent: last 6 games · example</text>
        <line x1="566" x2="1054" y1="210" y2="210" class="rpl"/>
        <text x="566" y="262" class="rp2">Each dot is one shot. Dark dots are makes.</text>
        ${ZONES.map(([z], i) => `<text x="566" y="${360 + i * 84}" class="rp3">${z}</text><text x="1054" y="${360 + i * 84}" class="rp3 b" text-anchor="end">${makes[i]}</text>`).join("")}
        <line x1="566" x2="1054" y1="690" y2="690" class="rpl2"/>
        <text x="566" y="734" class="rp4">Takeaway</text>
        <text x="566" y="772" class="rp3">Attack the rim early: <tspan class="hot">71%</tspan> there vs. 33% on threes.</text>
      </g>
      <g class="dots">${shots.map((s) => `<circle class="${s === hl ? "hl" : ""}" data-made="${s.made ? 1 : 0}"/>`).join("")}</g>`;

    const dots = [...S.querySelectorAll(".dots circle")];
    const layers = [0, 1, 2, 3].map((k) => S.querySelector(".sc" + k));
    const po = [...S.querySelectorAll(".po")], pd = [...S.querySelectorAll(".pd")];
    const ball = S.querySelector(".ball"), arcEl = S.querySelector(".arcpath"), co = S.querySelector(".callout");
    const codeLines = [...S.querySelectorAll("[data-line]")];
    const fit = S.querySelector(".fit"), fitT = S.querySelector(".fit-t");
    const KEYS = ["court", "table", "model", "report"];
    // ball flight: from the shooter's hands to the rim
    const B0 = [17, 22.4, 7], B1 = [0, 5.25, 10.2];
    const ballAt = (u) => { const X = B0[0] + (B1[0] - B0[0]) * u, Y = B0[1] + (B1[1] - B0[1]) * u, H = B0[2] + (B1[2] - B0[2]) * u + 9 * Math.sin(Math.PI * u); return P(X, Y, H); };
    arcEl.setAttribute("d", poly(Array.from({ length: 31 }, (_, i) => ballAt(i / 30))));
    co.querySelector(".co-t").textContent = "Contested three";
    co.querySelector(".co-s").textContent = "23.7 ft · make";

    // camera: a box per scene, expanded to fill the screen
    const CAMS = [[250, 50, 1100, 690], [262, 108, 1076, 700], [240, 100, 1120, 700], [470, 64, 700, 776]];
    const CAMS_PHONE = [[360, 40, 880, 600], [262, 110, 1076, 700], [244, 104, 1112, 610], [430, 60, 760, 960]];
    const mix = (a, b, t) => a + (b - a) * t;
    const col = (a, b, t) => `rgb(${[0, 1, 2].map((i) => Math.round(mix(a[i], b[i], t))).join(",")})`;
    const MK_D = [235, 242, 255], MS_D = [63, 110, 166], MK_L = [0, 53, 107], MS_L = [157, 188, 227];

    let p = 0, last = -1, W = innerWidth, H = innerHeight;
    function camera(i) {
      const wide = W > 1000, phone = W < 700;
      let [x, y, w, h] = (phone ? CAMS_PHONE : CAMS)[i]; const a = W / H;
      if (wide) { const nw = w * 1.75; x -= (nw - w) * 0.84; w = nw; }   // caption space on the left, step list on the right
      if (w / h < a) { const nw = h * a; x -= (nw - w) / 2; w = nw; }
      else { const nh = w / a; y -= (nh - h) * (wide ? 0.5 : 0.1); h = nh; }
      return [x, y, w, h];
    }
    function render(time) {
      const s = p * 3, k = Math.min(2, Math.floor(s)), t = smooth(clamp((s - k - 0.18) / 0.64));
      const w = [0, 1, 2, 3].map((i) => clamp(1 - Math.abs(s - i) * 1.6));
      // camera
      const ca = camera(k), cb = camera(k + 1);
      S.setAttribute("viewBox", ca.map((v, i) => f1(mix(v, cb[i], t))).join(" "));
      layers.forEach((g, i) => (g.style.opacity = w[i].toFixed(3)));
      // dots travel through the scenes
      const light = clamp((s - 2.25) / 0.5);
      dots.forEach((el, i) => {
        const sh = shots[i], A = sh[KEYS[k]], Bp = sh[KEYS[k + 1]];
        el.setAttribute("cx", f1(mix(A[0], Bp[0], t))); el.setAttribute("cy", f1(mix(A[1], Bp[1], t))); el.setAttribute("r", f1(mix(A[2], Bp[2], t)));
        el.style.fill = sh.made ? col(MK_D, MK_L, light) : col(MS_D, MS_L, light);
      });
      // scene 1: players breathe, the ball flies, the shot is called
      const sway = reduce ? 0 : time / 900;
      OFF.forEach(([X, Y], i) => { const q = P(X + Math.sin(sway + i) * 0.5, Y + Math.cos(sway * 0.8 + i) * 0.4); po[i].setAttribute("cx", f1(q[0])); po[i].setAttribute("cy", f1(q[1])); po[i].setAttribute("r", f1(q[2] * 0.8)); });
      DEF.forEach(([X, Y], i) => { const q = P(X + Math.sin(sway * 1.1 + i + 2) * 0.6, Y + Math.cos(sway + i) * 0.4); pd[i].setAttribute("cx", f1(q[0])); pd[i].setAttribute("cy", f1(q[1])); pd[i].setAttribute("r", f1(q[2] * 0.8)); });
      const u = clamp(s / 0.55), bp = ballAt(u);
      ball.setAttribute("cx", f1(bp[0])); ball.setAttribute("cy", f1(bp[1])); ball.style.opacity = u >= 1 ? 0 : 1;
      arcEl.style.strokeDashoffset = f1(1 - u);
      const rimP = P(0, 5.25, 15.5); co.setAttribute("transform", `translate(${f1(rimP[0])} ${f1(rimP[1])})`); co.style.opacity = clamp((s - 0.5) / 0.12).toFixed(2);
      // scene 3: code types in, the fit draws
      const ls = clamp((s - 1.55) / 0.75);
      codeLines.forEach((el, i) => (el.style.opacity = clamp(ls * CODE.length - i).toFixed(2)));
      fit.style.strokeDashoffset = f1(1 - clamp((s - 1.9) / 0.5)); fitT.style.opacity = clamp((s - 2.25) / 0.2).toFixed(2);
      // captions and step rail
      caps.forEach((c, i) => { const o = reduce ? (i === Math.round(s) ? 1 : 0) : clamp((w[i] - 0.4) / 0.35); c.style.opacity = o.toFixed(3); c.style.transform = `translateY(${f1((1 - o) * 28)}px)`; c.style.visibility = o < 0.02 ? "hidden" : "visible"; });
      const on = Math.round(s);
      steps.forEach((li, i) => li.classList.toggle("on", i === on));
      if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
    }
    function readScroll() {
      const r = story.getBoundingClientRect();
      p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    }
    // redraw on scroll; keep a light idle loop running only while the story is on screen
    let visible = false, raf = 0;
    const loop = (time) => { readScroll(); render(time); raf = visible && !reduce ? requestAnimationFrame(loop) : 0; };
    const storyIO = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
    storyIO.observe(story);
    addEventListener("scroll", () => { if (reduce || !raf) { readScroll(); render(performance.now()); } }, { passive: true });
    addEventListener("resize", () => { W = innerWidth; H = innerHeight; readScroll(); render(performance.now()); });
    readScroll(); render(0);
  }
}
