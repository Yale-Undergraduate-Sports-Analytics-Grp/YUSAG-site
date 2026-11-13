/* Research page: published posts (with sport filter + search), open questions, example chart. */
(function () {
  const C = window.YUSAG_CONTENT || {}, CFG = window.YUSAG_CONFIG || {}, esc = window.YUSAGSite.esc, P = window.YUSAGPosts;
  const $ = (s) => document.querySelector(s);

  // A filterable list: chips by sport + a search box.
  function filterable({ items, chipsEl, searchEl, render, text }) {
    let sport = "All";
    const sports = ["All", ...new Set(items.map((x) => x.sport).filter(Boolean))];
    chipsEl.innerHTML = sports.map((s) => `<button type="button" aria-pressed="${s === "All"}" data-s="${esc(s)}">${esc(s)}</button>`).join("");
    chipsEl.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      sport = b.dataset.s; chipsEl.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
    });
    searchEl.addEventListener("input", draw);
    function draw() {
      const q = searchEl.value.trim().toLowerCase();
      render(items.filter((x) => (sport === "All" || x.sport === sport) && (!q || text(x).toLowerCase().includes(q))));
    }
    draw();
  }

  /* ---------- published research ---------- */
  P.loadPosts().then((posts) => {
    const grid = $("[data-posts]");
    if (posts === null) {
      grid.outerHTML = `<div class="note-box" style="margin-top:0"><p><strong>Preview mode.</strong> Published posts appear here on the live site. GitHub builds them from the <code>_posts</code> folder. See POSTING-RESEARCH.md.</p></div>`;
      return;
    }
    if (!posts.length) { $("[data-posts-empty]").hidden = false; return; }
    if (posts.length > 3) $("[data-post-filters]").hidden = false;
    filterable({
      items: posts, chipsEl: $("[data-post-chips]"), searchEl: $("#post-search"),
      text: (p) => [p.title, p.summary, p.author, p.sport, (p.tags || []).join(" ")].join(" "),
      render: (list) => (grid.innerHTML = list.length ? list.map(P.card).join("") : `<p class="empty">No research matches that search.</p>`)
    });
  });

  /* ---------- open questions ---------- */
  const ideas = C.ideas || [];
  filterable({
    items: ideas, chipsEl: $("[data-idea-chips]"), searchEl: $("#idea-search"),
    text: (x) => x.t + " " + x.d + " " + x.sport,
    render: (list) => ($("[data-ideas]").innerHTML = list.length ? list.map((x) => `<a class="idea" href="contact.html">
        <span class="sp">${esc(x.sport)}</span><div><h3>${esc(x.t)}</h3><div class="d">${esc(x.d)}</div></div>
        <div class="side"><span class="chip">${esc(x.fmt)} · ${esc(x.lvl)}</span><span class="go" aria-hidden="true">→</span></div></a>`).join("")
      : `<p class="empty">No questions match that search. Pitch your own below.</p>`)
  });

  /* ---------- "write a new post" shortcut for members ---------- */
  if (CFG.githubRepo) {
    $("[data-members]").hidden = false;
    const tpl = `---\ntitle: "Your title"\nauthor: Your Name\nsport: Basketball\nkind: Article\nsummary: "One or two sentences on what you found."\ntags: []\n---\n\nWrite your post here. Use ## for section headings.\n`;
    $("[data-new-post]").href = `https://github.com/${CFG.githubRepo}/new/main/_posts?filename=${new Date().toISOString().slice(0, 10)}-your-title.md&value=${encodeURIComponent(tpl)}`;
  }

  /* ---------- example win-probability chart (illustrative data) ---------- */
  const el = $("[data-wp]");
  if (el) {
    const W = 560, H = 240, L = 40, R = 16, T = 16, B = 30, pw = W - L - R, ph = H - T - B;
    const data = [50, 52, 48, 55, 61, 58, 64, 57, 49, 44, 47, 53, 60, 66, 62, 58, 70, 74, 69, 78, 83, 80, 88, 92, 97, 100];
    const x = (i) => L + i * (pw / (data.length - 1)), y = (v) => T + ph - (v / 100) * ph;
    const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const grid = [0, 25, 50, 75, 100].map((v) => `<line class="${v === 50 ? "mid" : "gl"}" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join("");
    const q = ["Q1", "Q2", "Q3", "Q4"].map((t, i) => `<text x="${L + (pw * (i + 0.5)) / 4}" y="${H - 8}" text-anchor="middle">${t}</text>`).join("");
    el.innerHTML = `<div class="top-row"><span class="label">Win probability · example game</span><span class="chip">Illustration</span></div>
      <svg class="wpchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Example win probability chart rising from 50% to 100% over four quarters">${grid}${q}
      <path class="area" d="${d} L${x(data.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z"/><path class="wp" pathLength="1" d="${d}"/><circle class="end" cx="${x(data.length - 1)}" cy="${y(100)}" r="5"/></svg>`;
  }
})();
