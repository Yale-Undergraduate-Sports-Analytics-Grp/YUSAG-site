/* Home page: sports strip, scroll scenes, small charts. */
(function () {
  /* ---------- sports strip ----------
     Each card shows assets/img/sports/<file> if that photo exists,
     otherwise a drawn illustration. Add or reorder sports here. */
  const SPORTS = [
    { name: "Basketball", note: "Lineups · shot quality", file: "basketball.jpg", art: "court" },
    { name: "Soccer", note: "Chance quality · set pieces", file: "soccer.jpg", art: "pitch" },
    { name: "Football", note: "Down & distance · tendencies", file: "football.jpg", art: "field" },
    { name: "Baseball", note: "Spray charts · pitch mix", file: "baseball.jpg", art: "diamond" },
    { name: "Volleyball", note: "Side-out % by rotation", file: "volleyball.jpg", art: "net" },
    { name: "Hockey", note: "Shot maps · zone entries", file: "hockey.jpg", art: "rink" }
  ];
  const L = 'stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none"';
  const ART = {
    court: `<rect width="260" height="325" fill="#0B3D73"/><g ${L}><rect x="30" y="20" width="200" height="285"/><rect x="95" y="20" width="70" height="95"/><circle cx="130" cy="115" r="35"/><path d="M45 20 V70 A85 85 0 0 0 215 70 V20"/><circle cx="130" cy="44" r="7"/></g>
      <path d="M190 190 Q170 70 130 46" stroke="#F5C04A" stroke-width="3" fill="none" stroke-dasharray="6 7"/><circle cx="190" cy="190" r="9" fill="#F07167"/>
      ${[[70,150],[100,230],[150,250],[80,90]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#7FB0EC"/>`).join("")}`,
    pitch: `<rect width="260" height="325" fill="#0E4A3A"/>${[0,1,2,3,4].map(i=>`<rect y="${i*65}" width="260" height="32" fill="rgba(255,255,255,.04)"/>`).join("")}<g ${L}><rect x="20" y="20" width="220" height="285"/><path d="M20 162 H240"/><circle cx="130" cy="162" r="34"/><rect x="70" y="20" width="120" height="55"/><rect x="100" y="20" width="60" height="22"/><rect x="70" y="250" width="120" height="55"/></g>
      ${[[120,52,.9],[146,60,.7],[98,70,.4],[160,90,.3],[130,100,.25],[84,110,.12],[180,112,.1]].map(([x,y,o])=>`<circle cx="${x}" cy="${y}" r="${6+o*8}" fill="#F07167" opacity="${.35+o*.6}"/>`).join("")}`,
    field: `<rect width="260" height="325" fill="#14532D"/><g ${L}><rect x="25" y="15" width="210" height="295"/>${[1,2,3,4,5,6,7,8,9].map(i=>`<path d="M25 ${15+i*29.5} H235"/>`).join("")}</g>
      <path d="M130 250 L130 200 M130 250 L80 170 M130 250 L190 150" stroke="#F5C04A" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${[[96,262],[118,262],[130,262],[142,262],[164,262],[130,282]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#7FB0EC"/>`).join("")}${[[80,170],[190,150],[130,200]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="2"/>`).join("")}`,
    diamond: `<rect width="260" height="325" fill="#3C2A1E"/><path d="M130 290 L20 180 A160 160 0 0 1 240 180 Z" fill="#1F5A2E"/><path d="M130 290 L75 235 L130 180 L185 235 Z" fill="#8B5E3C"/><g ${L}><path d="M130 290 L20 180 M130 290 L240 180"/></g>
      ${[[90,120,14],[150,100,18],[190,140,10],[120,150,8],[60,170,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#F5C04A" opacity=".75"/>`).join("")}`,
    net: `<rect width="260" height="325" fill="#5B2A86"/><g ${L}><rect x="30" y="20" width="200" height="285"/><path d="M30 162 H230" stroke-width="4"/><path d="M30 115 H230 M30 210 H230"/></g>
      ${[[70,240],[130,240],[190,240],[70,190],[130,180],[190,190]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="13" fill="#7FB0EC"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#0B1E3A" font-family="Barlow Condensed,sans-serif">${i+1}</text>`).join("")}
      <path d="M130 180 Q160 110 190 70" stroke="#F5C04A" stroke-width="3" fill="none" stroke-dasharray="6 7"/>`,
    rink: `<rect width="260" height="325" fill="#D9E7F5"/><g stroke="#C2413A" stroke-width="2" fill="none"><rect x="25" y="15" width="210" height="295" rx="60" stroke="#7FA1C7"/><path d="M25 162 H235" stroke-width="3"/><circle cx="130" cy="162" r="28" stroke="#286DC0"/></g><path d="M25 95 H235 M25 230 H235" stroke="#286DC0" stroke-width="4"/>
      ${[[90,60,.8],[130,45,1],[170,70,.6],[110,85,.5],[150,100,.4]].map(([x,y,o])=>`<circle cx="${x}" cy="${y}" r="${5+o*8}" fill="#00356B" opacity="${.3+o*.6}"/>`).join("")}`
  };
  const track = document.querySelector("[data-sports]");
  if (track) {
    const card = (s) => `<figure class="sport"><svg viewBox="0 0 260 325" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[s.art]}</svg>
      <img src="assets/img/sports/${s.file}" alt="" loading="lazy" onerror="this.remove()"><figcaption><b>${s.name}</b><span>${s.note}</span></figcaption></figure>`;
    const set = SPORTS.map(card).join("");
    track.innerHTML = set + set.replace(/<figure class="sport"/g, '<figure class="sport" aria-hidden="true"');
  }

  /* ---------- scene 1 chart: make probability vs distance ---------- */
  const pc = document.querySelector("[data-prob-chart]");
  if (pc) {
    const X0 = 40, X1 = 285, Y0 = 195, Y1 = 22, xs = (d) => X0 + (d / 30) * (X1 - X0), ys = (p) => Y0 - (p / 0.7) * (Y0 - Y1);
    const prob = (d) => 0.66 * Math.exp(-0.028 * d) - 0.02; // illustrative curve
    let path = "", area = "";
    for (let d = 0; d <= 30; d += 1) path += (d ? " L" : "M") + xs(d).toFixed(1) + " " + ys(prob(d)).toFixed(1);
    area = path + ` L${xs(30)} ${Y0} L${xs(0)} ${Y0} Z`;
    const grid = [0, 0.2, 0.4, 0.6].map((p) => `<line class="gl" x1="${X0}" x2="${X1}" y1="${ys(p)}" y2="${ys(p)}"/><text x="${X0 - 6}" y="${ys(p) + 4}" text-anchor="end">${p * 100}%</text>`).join("");
    const xt = [0, 10, 20, 30].map((d) => `<text x="${xs(d)}" y="${Y0 + 18}" text-anchor="middle">${d} FT</text>`).join("");
    const d = 19, p = prob(d);
    pc.innerHTML = `${grid}${xt}<path class="area" d="${area}"/><path class="curve" pathLength="1" d="${path}"/>
      <line x1="${xs(d)}" x2="${xs(d)}" y1="${ys(p)}" y2="${Y0}" stroke="var(--bad)" stroke-dasharray="3 4"/>
      <circle class="hl" cx="${xs(d)}" cy="${ys(p)}" r="6"/><text class="callout" x="${xs(d) + 10}" y="${ys(p) - 10}">${Math.round(p * 100)}% · THIS SHOT</text>`;
  }

  /* ---------- scene 3: shot dots ---------- */
  const sh = document.querySelector("[data-shots]");
  if (sh) {
    const pts = [[150,30,1],[140,40,1],[162,36,0],[128,58,0],[152,64,1],[176,70,0],[120,84,0],[146,92,0],[190,94,0],[96,100,0],[210,60,0],[86,46,0],[150,140,0],[118,150,0],[188,150,1],[230,130,0],[70,140,0]];
    sh.innerHTML = pts.map(([x, y, g], i) => `<circle cx="${x}" cy="${y}" r="${g ? 7 : 5}" fill="${g ? "var(--bad)" : "var(--blue)"}" opacity="${g ? 1 : .55}" style="animation:pop .4s ${(0.3 + i * 0.05).toFixed(2)}s both;transform-box:fill-box;transform-origin:center"/>`).join("") +
      `<g transform="translate(14 205)"><circle r="5" fill="var(--bad)"/><text x="10" y="4">GOAL</text><circle cx="62" r="5" fill="var(--blue)" opacity=".55"/><text x="72" y="4">NO GOAL</text></g>`;
  }

  /* ---------- reveal scenes on scroll ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scenes = document.querySelectorAll(".scene");
  function countUp(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e) + suf; if (k < 1) requestAnimationFrame(tick); })(t0);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    document.documentElement.classList.add("no-anim");
    scenes.forEach((s) => s.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      setTimeout(() => en.target.querySelectorAll("[data-count]").forEach(countUp), 1000);
      io.unobserve(en.target);
    }), { threshold: 0.3 });
    scenes.forEach((s) => io.observe(s));
  }
})();

/* ---------- stats band, team and latest research (content from content.js) ---------- */
(function () {
  const C = window.YUSAG_CONTENT || {}, esc = window.YUSAGSite.esc;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sb = document.querySelector("[data-stats]");
  if (sb && C.stats) {
    sb.innerHTML = C.stats.map((s) => `<div class="sb-item" role="listitem"><span class="v" data-n="${+s.value}">${+s.value}</span><span class="k">${esc(s.label)}</span></div>`).join("");
    if (!reduce) sb.querySelectorAll("[data-n]").forEach((el) => {
      const end = +el.dataset.n, t0 = performance.now();
      (function tick(t) { const k = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e); if (k < 1) requestAnimationFrame(tick); })(t0);
    });
  }

  const tm = document.querySelector("[data-team]");
  if (tm && C.team) {
    const initials = (n) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    tm.innerHTML = C.team.map((p, i) => `<article class="person${i === 0 ? " lead" : ""}">
      <div class="avatar"><span>${esc(initials(p.name))}</span><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 L25 28 L45 30 L70 16 L100 8"/></svg>${p.photo ? `<img src="${esc(p.photo)}" alt="" onerror="this.remove()">` : ""}</div>
      <div><div class="role">${esc(p.role)}</div><h3>${esc(p.name)}</h3></div></article>`).join("");
  }

  const latest = document.querySelector("[data-latest]");
  if (latest && window.YUSAGPosts) {
    window.YUSAGPosts.loadPosts().then((posts) => {
      if (!posts || !posts.length) return;
      latest.innerHTML = posts.slice(0, 3).map(window.YUSAGPosts.card).join("");
      document.querySelector("[data-latest-wrap]").hidden = false;
    });
  }
})();
