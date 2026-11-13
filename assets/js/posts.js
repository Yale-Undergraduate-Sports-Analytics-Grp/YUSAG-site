/* Loads the list of published research posts (research/posts.json, which GitHub Pages
   builds automatically from the Markdown files in _posts/) and draws post cards. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (d) => { const t = new Date(String(d).slice(0, 10) + "T12:00:00"); return isNaN(t) ? "" : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };

  // Returns an array of posts, or null when the list isn't available
  // (e.g. previewing on your own computer without Jekyll).
  async function loadPosts() {
    try {
      const r = await fetch("research/posts.json", { cache: "no-cache" });
      if (!r.ok) return null;
      const text = await r.text();
      if (text.includes("{%") || text.includes("{{")) return null; // not built by Jekyll
      const list = JSON.parse(text);
      return Array.isArray(list) ? list.filter((p) => p && p.title && p.url) : null;
    } catch (e) { return null; }
  }

  // A small drawn cover for posts without an image: chart paper + a rising line.
  function cover(p) {
    let h = 0; for (const ch of p.title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pts = [0, 1, 2, 3, 4, 5].map((i) => [20 + i * 64, 150 - i * 18 - ((h >> (i * 3)) & 15) * 2]);
    const d = pts.map((q, i) => (i ? "L" : "M") + q[0] + " " + q[1]).join(" ");
    return `<svg viewBox="0 0 360 202" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="360" height="202" fill="#00356B"/>
      <g stroke="rgba(255,255,255,.08)">${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${i * 40} 0V202M0 ${i * 24}H360"/>`).join("")}</g>
      <path d="${d}" fill="none" stroke="#89AFDC" stroke-width="3" stroke-linecap="round"/>
      ${pts.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="${i === 5 ? 7 : 4}" fill="${i === 5 ? "#FFFFFF" : "#5B9BEA"}"/>`).join("")}
      <text x="20" y="36" fill="#FFFFFF" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="15" letter-spacing="3">${esc((p.sport || "Research").toUpperCase())}</text></svg>`;
  }

  function card(p) {
    const img = p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : cover(p);
    return `<a class="post-card" href="${esc(p.url)}">
      <div class="thumb">${img}</div>
      <div class="body">
        <div style="display:flex;gap:8px;flex-wrap:wrap">${p.sport ? `<span class="chip">${esc(p.sport)}</span>` : ""}${p.type ? `<span class="chip">${esc(p.type)}</span>` : ""}</div>
        <h3>${esc(p.title)}</h3>
        ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}
        <div class="meta"><span>${esc(p.author || "YUSAG")}</span><span>·</span><span>${esc(fmtDate(p.date))}</span></div>
      </div></a>`;
  }

  window.YUSAGPosts = { loadPosts, card, fmtDate };
})();
