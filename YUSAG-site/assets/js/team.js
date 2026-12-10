/* =========================================================================
   Team analytics page (coaches and players).
   Reads the signed-in team's decrypted data and renders:
   - a toolbar: position-group filter (team view) or a player picker
   - season tiles + a game-by-game chart of the selected stat
   - the stat table: one column per game, then season average and season total
   Stat rows are defined in ROWS. Extra hand-tracked stats come from team.json.
   ========================================================================= */
(function () {
  const V = window.YUSAGVault, S = window.YUSAGSite, esc = S.esc;
  const $ = (sel) => document.querySelector(sel);
  const POS = { 1: "Point guard", 2: "Shooting guard", 3: "Small forward", 4: "Power forward", 5: "Center" };
  const BASE_ROWS = [
    { group: "Scoring" },
    { k: "pts", label: "Points" },
    { k: "fg", label: "Field goals", pct: ["fgm", "fga"] },
    { k: "fg2", label: "2-pointers", pct: ["fg2m", "fg2a"] },
    { k: "fg3", label: "3-pointers", pct: ["fg3m", "fg3a"] },
    { k: "ft", label: "Free throws", pct: ["ftm", "fta"] },
    { group: "Rebounding" },
    { k: "oreb", label: "Offensive rebounds" },
    { k: "dreb", label: "Defensive rebounds" },
    { k: "reb", label: "Total rebounds" },
    { group: "Ball & defense" },
    { k: "ast", label: "Assists" },
    { k: "stl", label: "Steals" },
    { k: "blk", label: "Blocks" },
    { k: "tov", label: "Turnovers" },
    { k: "pf", label: "Fouls" },
    { group: "Playing time", playerOnly: true },
    { k: "min", label: "Minutes", playerOnly: true }
  ];
  const KPI_KEYS = ["pts", "fg", "fg3", "reb", "ast", "tov"];

  const st = { data: null, view: "team", pos: new Set(), stat: "pts", range: "all" };

  /* ---------- data helpers ---------- */
  const num = (v) => (typeof v === "number" && isFinite(v) ? v : parseFloat(v) || 0);
  function derive(r) {
    const o = Object.assign({}, r);
    o.fg2m = num(r.fgm) - num(r.fg3m); o.fg2a = num(r.fga) - num(r.fg3a);
    o.reb = num(r.oreb) + num(r.dreb);
    return o;
  }
  function sumRows(rows) {
    const out = {};
    rows.forEach((r) => Object.keys(r).forEach((k) => { if (k !== "game" && k !== "player") out[k] = (out[k] || 0) + num(r[k]); }));
    return out;
  }
  const played = (r) => r && (num(r.min) > 0 || ["fga", "fta", "pts", "oreb", "dreb", "ast", "stl", "blk", "tov", "pf"].some((k) => num(r[k]) > 0));
  const fmtPct = (m, a) => (a > 0 ? ((m / a) * 100).toFixed(1) + "%" : "–");
  const fmtNum = (v, dp) => (v == null ? "–" : Number.isInteger(v) && !dp ? String(v) : v.toFixed(dp == null ? 1 : dp));
  const shortDate = (d) => { const t = new Date(d + "T12:00:00"); return isNaN(t) ? d : t.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };

  function rowsDef() {
    const extras = (st.data.team.extra_stats || []).filter((x) => st.view !== "team" || x.team !== "hide");
    const r = BASE_ROWS.filter((x) => !x.playerOnly || st.view !== "team");
    if (extras.length) r.push({ group: "Tracked by YUSAG" }, ...extras.map((x) => ({ k: x.key, label: x.label, note: x.note })));
    return r;
  }
  // Per-game aggregates for the current view. Returns [{game, agg|null}]
  function perGame(games) {
    const D = st.data, box = D.box;
    return games.map((g) => {
      let rows = box.filter((b) => b.game === g.id);
      if (st.view === "team") {
        if (st.pos.size) rows = rows.filter((b) => st.pos.has(String(playerPos(b.player))));
        return { game: g, agg: rows.length ? sumRows(rows) : null };
      }
      const r = rows.find((b) => b.player === st.view);
      return { game: g, agg: played(r) ? sumRows([r]) : null };
    });
  }
  const playerPos = (name) => { const p = st.data.players.find((x) => x.name === name); return p ? p.position : ""; };
  function cell(row, agg) {
    if (!agg) return null;
    if (row.pct) { const m = agg[row.pct[0]] || 0, a = agg[row.pct[1]] || 0; return { v: a ? (m / a) * 100 : null, m, a }; }
    return { v: agg[row.k] || 0 };
  }

  /* ---------- render ---------- */
  async function boot() {
    const s = V.getSession();
    $("[data-locked]").hidden = !!s; $("[data-app]").hidden = true;
    if (!s) return;
    $("[data-loading]").hidden = false;
    try { st.data = await V.loadBundle(); }
    catch (e) { if (!V.getSession()) return boot(); $("[data-loading]").innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
    $("[data-loading]").hidden = true;
    const D = st.data;
    D.box = D.box.map(derive);
    D.games.sort((a, b) => (a.date < b.date ? -1 : 1));
    st.view = "team"; st.pos = new Set();
    $("[data-app]").hidden = false;
    $("[data-team-name]").textContent = D.team.name;
    $("[data-sport]").textContent = [D.team.sport, D.team.season].filter(Boolean).join(" · ");
    const res = D.games.filter((g) => g.team_score !== "" && g.opp_score !== "" && g.team_score != null);
    const w = res.filter((g) => num(g.team_score) > num(g.opp_score)).length;
    $("[data-record]").innerHTML = `<span class="chip">Record ${w}–${res.length - w}</span><span class="chip">${D.games.length} games</span><span class="chip">${D.players.length} players</span>`;
    $("[data-updated]").textContent = D.team.updated ? "Updated " + D.team.updated : "";
    buildViewSelect(); buildPosMenu(); render();
  }

  function buildViewSelect() {
    const sel = $("[data-view]"), P = st.data.players.slice().sort((a, b) => (a.position - b.position) || a.name.localeCompare(b.name));
    sel.innerHTML = `<option value="team">Whole team</option><optgroup label="Players">${P.map((p) => `<option value="${esc(p.name)}">${p.number !== "" ? "#" + esc(p.number) + " " : ""}${esc(p.name)}${p.position ? " · Pos " + esc(p.position) : ""}</option>`).join("")}</optgroup>`;
    sel.onchange = () => { st.view = sel.value; render(); };
  }

  function buildPosMenu() {
    const wrap = $("[data-pos-wrap]"), btn = $("[data-pos-btn]");
    let menu = null;
    const present = [...new Set(st.data.players.map((p) => String(p.position)).filter(Boolean))].sort();
    const close = () => { if (menu) { menu.remove(); menu = null; btn.setAttribute("aria-expanded", "false"); } };
    btn.onclick = (e) => {
      e.stopPropagation();
      if (menu) return close();
      menu = document.createElement("div"); menu.className = "menu";
      menu.innerHTML = `<div class="who"><b>Position groups</b><span class="muted" style="font-size:.86rem">Team numbers include only the positions you tick.</span></div>` +
        present.map((p) => { const n = st.data.players.filter((x) => String(x.position) === p).length;
          return `<label class="pos-opt"><input type="checkbox" value="${p}" ${!st.pos.size || st.pos.has(p) ? "checked" : ""}><b>${esc(p)}</b>${esc(POS[p] || "Position " + p)}<small>${n}</small></label>`; }).join("") +
        `<div class="sep"></div><button type="button" data-all>Include all positions</button>`;
      wrap.appendChild(menu); btn.setAttribute("aria-expanded", "true");
      menu.addEventListener("change", () => {
        const on = [...menu.querySelectorAll("input:checked")].map((i) => i.value);
        st.pos = on.length === present.length || !on.length ? new Set() : new Set(on);
        if (!on.length) menu.querySelectorAll("input").forEach((i) => (i.checked = true));
        render();
      });
      menu.querySelector("[data-all]").onclick = () => { st.pos = new Set(); menu.querySelectorAll("input").forEach((i) => (i.checked = true)); render(); };
    };
    document.addEventListener("click", (e) => { if (menu && !wrap.contains(e.target)) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  function render() {
    const D = st.data;
    const teamView = st.view === "team";
    $("[data-pos-wrap]").hidden = !teamView;
    $("[data-pos-count]").textContent = st.pos.size ? [...st.pos].sort().join(", ") : "All";
    const pl = !teamView && D.players.find((p) => p.name === st.view);
    $("[data-scope]").textContent = teamView ? (st.pos.size ? "Team totals · positions " + [...st.pos].sort().join(", ") : "Team totals · all players")
      : `${pl && pl.number !== "" ? "#" + pl.number + " · " : ""}${pl && pl.position ? (POS[pl.position] || "Position " + pl.position) : "Player"}`;
    if (!rowsDef().some((r) => r.k === st.stat)) st.stat = "pts";

    const all = perGame(D.games);
    const shown = st.range === "all" ? all : all.slice(-parseInt(st.range, 10));
    const playedGames = all.filter((x) => x.agg);
    const season = sumRows(playedGames.map((x) => x.agg));
    const gp = playedGames.length;

    renderKpis(season, gp);
    renderChart(shown, season, gp);
    renderTable(shown, season, gp, all.length);
  }

  function seasonVal(row, season, gp) {
    if (row.pct) { const m = season[row.pct[0]] || 0, a = season[row.pct[1]] || 0; return { avg: a ? (m / a) * 100 : null, m, a, tot: null }; }
    const t = season[row.k] || 0; return { avg: gp ? t / gp : null, tot: t };
  }

  function renderKpis(season, gp) {
    const R = rowsDef();
    $("[data-kpis]").innerHTML = KPI_KEYS.map((k) => {
      const row = R.find((r) => r.k === k); if (!row) return "";
      const s = seasonVal(row, season, gp);
      const big = row.pct ? (s.avg == null ? "–" : s.avg.toFixed(1) + "%") : fmtNum(s.avg);
      const small = row.pct ? `${row.label} · ${s.m}–${s.a}` : `${row.label} per game`;
      return `<button class="kpi" aria-pressed="${st.stat === k}" data-k="${k}"><span class="label">${esc(row.label.replace("Total ", ""))}</span><b>${big}</b><small>${esc(small)}</small></button>`;
    }).join("");
    $("[data-kpis]").querySelectorAll(".kpi").forEach((b) => (b.onclick = () => { st.stat = b.dataset.k; render(); }));
  }

  function renderChart(shown, season, gp) {
    const row = rowsDef().find((r) => r.k === st.stat);
    const sv = seasonVal(row, season, gp);
    $("[data-chart-title]").textContent = `${row.label}${row.pct ? " %" : ""} by game · ${st.view === "team" ? "team" : st.view}`;
    const W = 900, H = 260, L = 44, R = 14, T = 24, B = 46, pw = W - L - R, ph = H - T - B;
    const vals = shown.map((x) => { const c = cell(row, x.agg); return c ? c.v : null; });
    let max = row.pct ? 100 : Math.max(1, ...vals.filter((v) => v != null), sv.avg || 0);
    let step;
    if (row.pct) step = 25;
    else { const raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))); step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw); max = step * Math.ceil(max / step); }
    const n = Math.max(shown.length, 1), slot = pw / n, bw = Math.min(56, slot * 0.62);
    const y = (v) => T + ph - (v / max) * ph;
    const ticks = []; for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
    let svg = ticks.map((t) => `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${row.pct ? Math.round(t) + "%" : fmtNum(t, Number.isInteger(t) ? 0 : 1)}</text>`).join("");
    shown.forEach((x, i) => {
      const cx = L + slot * i + slot / 2, v = vals[i], g = x.game;
      const win = g.team_score !== "" && g.team_score != null && num(g.team_score) > num(g.opp_score);
      if (v != null) {
        svg += `<rect class="bar${win ? " win" : ""}" x="${cx - bw / 2}" y="${y(v)}" width="${bw}" height="${Math.max(0, T + ph - y(v))}" rx="5" style="animation-delay:${i * 40}ms"><title>${esc(g.opponent)} · ${row.pct ? v.toFixed(1) + "%" : fmtNum(v)}</title></rect>
          <text class="val" x="${cx}" y="${y(v) - 6}" text-anchor="middle">${row.pct ? Math.round(v) + "%" : fmtNum(v, Number.isInteger(v) ? 0 : 1)}</text>`;
      } else svg += `<text x="${cx}" y="${T + ph - 6}" text-anchor="middle">DNP</text>`;
      const opp = (g.location === "A" ? "@ " : g.location === "N" ? "vs " : "") + g.opponent;
      svg += `<text x="${cx}" y="${H - 26}" text-anchor="middle">${esc(opp.length > 12 ? opp.slice(0, 11) + "…" : opp)}</text><text x="${cx}" y="${H - 10}" text-anchor="middle">${esc(shortDate(g.date))}</text>`;
    });
    if (sv.avg != null) svg += `<line class="avg" x1="${L}" x2="${W - R}" y1="${y(sv.avg)}" y2="${y(sv.avg)}"/>`;
    $("[data-avg-label]").textContent = "Season avg " + (sv.avg == null ? "–" : row.pct ? sv.avg.toFixed(1) + "%" : fmtNum(sv.avg));
    $("[data-trend]").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(row.label)} by game">${svg}</svg>`;
  }

  function renderTable(shown, season, gp, totalGames) {
    const R = rowsDef();
    const head = `<thead><tr><th class="stat">Stat</th>${shown.map(({ game: g }) => {
      const has = g.team_score !== "" && g.team_score != null && g.opp_score !== "" && g.opp_score != null;
      const w = has && num(g.team_score) > num(g.opp_score);
      const loc = g.location === "A" ? "@" : g.location === "N" ? "vs" : "vs";
      return `<th>${esc(shortDate(g.date))}<small>${loc} ${esc(g.opponent)}</small><small>${has ? `<span class="res ${w ? "w" : "l"}">${w ? "W" : "L"}</span>${esc(g.team_score)}–${esc(g.opp_score)}` : "&nbsp;"}</small></th>`;
    }).join("")}<th class="sum s1">Season avg<small>${st.view === "team" ? "per game" : gp + " games played"}</small></th><th class="sum s2">Season total<small>${totalGames} games</small></th></tr></thead>`;
    const cols = shown.length + 3;
    const body = R.map((row) => {
      if (row.group) return `<tr class="group"><td class="stat">${esc(row.group)}</td><td colspan="${cols - 1}"></td></tr>`;
      const cells = shown.map((x) => {
        const c = cell(row, x.agg);
        if (!c) return `<td class="dnp">DNP</td>`;
        if (row.pct) return `<td>${c.a ? c.v.toFixed(1) + "%" : "–"}<small class="muted" style="display:block;font-size:.76rem">${c.m}–${c.a}</small></td>`;
        return `<td>${fmtNum(c.v, Number.isInteger(c.v) ? 0 : 1)}</td>`;
      }).join("");
      const s = seasonVal(row, season, gp);
      const avg = row.pct ? `${s.avg == null ? "–" : s.avg.toFixed(1) + "%"}<small class="muted" style="display:block;font-size:.76rem;font-weight:500">${gp ? (s.m / gp).toFixed(1) + "–" + (s.a / gp).toFixed(1) + " per game" : ""}</small>` : fmtNum(s.avg);
      const tot = row.pct ? `${s.m}–${s.a}` : fmtNum(s.tot, Number.isInteger(s.tot) ? 0 : 1);
      return `<tr data-k="${row.k}" class="${st.stat === row.k ? "sel" : ""}"><td class="stat">${esc(row.label)}${row.note ? `<small>${esc(row.note)}</small>` : ""}</td>${cells}<td class="sum s1">${avg}</td><td class="sum s2">${tot}</td></tr>`;
    }).join("");
    const t = $("[data-table]");
    t.innerHTML = head + "<tbody>" + body + "</tbody>";
    t.querySelectorAll("tbody tr[data-k]").forEach((tr) => (tr.onclick = () => { st.stat = tr.dataset.k; render(); }));
    $("[data-foot]").textContent = `Showing ${shown.length} of ${totalGames} games. Season average and total always cover the full season. Click any row to chart it.`;
    // keep the most recent game in view
    const sc = document.querySelector(".table-scroll"); sc.scrollLeft = sc.scrollWidth;
  }

  document.querySelectorAll("[data-range] button").forEach((b) => (b.onclick = () => {
    st.range = b.dataset.n;
    document.querySelectorAll("[data-range] button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (st.data) render();
  }));
  document.addEventListener("yusag:auth", boot);
  boot();
})();
