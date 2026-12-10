/* Analytics projects list (projects.html) and single analysis viewer (analysis.html). Coaches only. */
(function () {
  const V = window.YUSAGVault, S = window.YUSAGSite, esc = S.esc;
  const $ = (s) => document.querySelector(s);
  const isViewer = document.body.dataset.page === "analysis";
  const initials = (n) => String(n || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const fmtDate = (d) => { const t = new Date(d + "T12:00:00"); return isNaN(t) ? d || "" : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };

  async function boot() {
    const s = V.getSession();
    $("[data-app]").hidden = true; $("[data-loading]").hidden = true;
    const locked = $("[data-locked]");
    if (!s || s.role !== "coach") {
      locked.hidden = false;
      $("[data-locked-text]").textContent = s ? "Analytics projects are only available to your coaching staff's login." : "This page is for coaching staff. Sign in with your coach login to continue.";
      locked.querySelector("[data-signin]").hidden = !!s;
      return;
    }
    locked.hidden = true; $("[data-loading]").hidden = false;
    let D;
    try { D = await V.loadBundle(); } catch (e) { if (!V.getSession()) return boot(); $("[data-loading]").innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
    const list = (D.analyses || []).slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || String(b.updated).localeCompare(String(a.updated)));
    if (isViewer) return viewer(D, list);
    $("[data-loading]").hidden = true; $("[data-app]").hidden = false;
    $("[data-team-line]").textContent = `Ongoing analyses for ${D.team.name}. Each one refreshes every few days as new games come in. Click a project to open it.`;
    document.querySelector("[data-team-field]").value = D.team.name;
    $("[data-analysis-select]").innerHTML = `<option>General question</option>` + list.map((a) => `<option>${esc(a.title)}</option>`).join("");
    const q = $("#project-search");
    const draw = () => {
      const term = q.value.trim().toLowerCase();
      const hits = list.filter((a) => !term || a.title.toLowerCase().includes(term));
      $("[data-count]").textContent = `${hits.length} of ${list.length} analyses`;
      $("[data-projects]").innerHTML = hits.length ? hits.map(card).join("") : `<p class="empty">No analysis titles match “${esc(q.value)}”.</p>`;
    };
    q.oninput = draw; draw();
  }

  function card(a) {
    const live = (a.status || "live").toLowerCase() !== "in progress";
    return `<a class="project" href="analysis.html?id=${encodeURIComponent(a.id)}">
      <div class="body">
        <div class="meta"><span class="status ${live ? "" : "wip"}">${live ? "Live" : "In progress"}</span>${(a.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <h3>${esc(a.title)}</h3>
        ${a.summary ? `<p>${esc(a.summary)}</p>` : ""}
        <span class="label">Updated ${esc(fmtDate(a.updated))}</span>
      </div>
      <div class="who"><span class="av">${esc(initials(a.analyst))}</span><div><span class="label">Analyst</span><b>${esc(a.analyst || "YUSAG team")}</b>${a.analyst_email ? `<span class="muted" style="font-size:.84rem">${esc(a.analyst_email)}</span>` : ""}</div><span class="go" aria-hidden="true">→</span></div>
    </a>`;
  }

  async function viewer(D, list) {
    const id = new URLSearchParams(location.search).get("id");
    const a = list.find((x) => x.id === id);
    if (!a) { $("[data-loading]").innerHTML = '<p class="muted">That analysis wasn\'t found. <a href="projects.html" style="color:var(--blue)">Back to all projects</a></p>'; return; }
    let doc;
    try { doc = await V.loadAnalysis(a.id); } catch (e) { $("[data-loading]").innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
    $("[data-loading]").hidden = true; $("[data-app]").hidden = false;
    document.title = a.title + " · YUSAG";
    $("[data-crumb]").textContent = a.title; $("[data-title]").textContent = a.title;
    $("[data-summary]").textContent = a.summary || "";
    $("[data-meta]").innerHTML = `<span class="chip">Analyst · ${esc(a.analyst || "YUSAG team")}</span><span class="chip">Updated ${esc(fmtDate(a.updated))}</span>${a.analyst_email ? `<span class="chip">${esc(a.analyst_email)}</span>` : ""}`;
    // Auto-size the frame: a tiny script inside the analysis reports its height.
    const sizer = `<script>(function(){function s(){parent.postMessage({yusagHeight:document.documentElement.scrollHeight},"*")}addEventListener("load",s);addEventListener("resize",s);setInterval(s,1500)})();<\/script>`;
    const html = /<\/body>/i.test(doc.html) ? doc.html.replace(/<\/body>/i, sizer + "</body>") : doc.html + sizer;
    const f = $("[data-frame]");
    f.srcdoc = html;
    addEventListener("message", (e) => { if (e.source === f.contentWindow && e.data && e.data.yusagHeight) f.style.height = Math.min(Math.max(e.data.yusagHeight + 4, 400), 20000) + "px"; });
  }

  document.addEventListener("yusag:auth", boot);
  boot();
})();
