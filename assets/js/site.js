/* =========================================================================
   Shared site behaviour: header, footer, sign-in, account menu, forms.
   Navigation links live in NAV below.
   ========================================================================= */
(function () {
  document.documentElement.classList.add("js");
  const CFG = window.YUSAG_CONFIG || {};
  const V = window.YUSAGVault;
  const page = document.body.dataset.page || "";

  const NAV = [
    { href: "research.html", label: "Research", id: "research" },
    { href: "consulting.html", label: "Consulting", id: "consulting" },
    { href: "about.html", label: "About", id: "about" },
    { href: "contact.html", label: "Contact", id: "contact" }
  ];
  const ICON = {
    chart: '<svg viewBox="0 0 24 24"><path d="M4 19V5M4 19h16M8 16v-5M12 16V8M16 16v-3"/></svg>',
    flask: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>'
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- the Y mark (logo Y + trend line) ---------- */
  let mid = 0;
  function markSVG(cls) {
    cls = cls || "";
    const id = "ym" + ++mid;
    const live = cls.includes("live") ? '<circle class="pulse" cx="668" cy="177" r="21"/>' : "";
    return `<svg class="mark ${cls}" viewBox="90 140 620 430" role="img" aria-label="YUSAG">
      <defs><mask id="${id}" maskUnits="userSpaceOnUse" x="90" y="140" width="620" height="430"><image href="assets/img/y-mask.png" x="232" y="150" width="337" height="385"/></mask></defs>
      <line class="base" x1="96" y1="560" x2="704" y2="560"/>
      <path class="trend" pathLength="1" d="M110 527 L160 503 L200 482.5 L250 456 Q300 424 360 381.5 L440 321.5 Q520 262 600 211 L668 177"/>
      <circle class="dot d1" cx="110" cy="527" r="7.5"/><circle class="dot d2" cx="180" cy="493" r="7.5"/><circle class="dot d3" cx="250" cy="456" r="7.5"/>
      <circle class="dot d4" cx="600" cy="211" r="7.5"/>${live}<circle class="ring" cx="668" cy="177" r="21"/><circle class="dot d5" cx="668" cy="177" r="11"/>
      <rect class="y" x="232" y="150" width="337" height="385" mask="url(#${id})"/></svg>`;
  }
  function fillMarks(root) { (root || document).querySelectorAll("[data-mark]").forEach((el) => (el.outerHTML = markSVG(el.dataset.mark))); }

  /* ---------- header ---------- */
  const header = document.querySelector("[data-site-header]");
  function renderHeader() {
    if (!header) return;
    const s = V && V.getSession();
    header.className = "top";
    header.innerHTML = `<div class="wrap">
      <a class="brand" href="index.html" aria-label="YUSAG home">${markSVG("")}<span class="brand-text"><b>YUSAG</b><span>Yale Undergraduate Sports Analytics Group</span></span></a>
      <nav class="main" aria-label="Main">${NAV.map((n) => `<a href="${n.href}"${n.id === page ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}</nav>
      <div class="account">${s ? userButton(s) : `<button class="btn ghost sm" data-signin><span class="full">Partner sign in</span><span class="short">Sign in</span></button>`}</div>
      <button class="menu-btn" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>`;
    const mb = header.querySelector(".menu-btn"), nav = header.querySelector("nav.main");
    mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
    if (s) wireUserMenu(s);
  }
  function userButton(s) {
    const initial = esc((s.username || "?").slice(0, 1).toUpperCase());
    return `<button class="user-btn" aria-haspopup="menu" aria-expanded="false" title="Your team analytics">
      <span class="av">${initial}</span><span class="nm">${esc(s.username)}</span>
      <svg class="caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`;
  }
  function wireUserMenu(s) {
    const wrap = header.querySelector(".account"), btn = wrap.querySelector(".user-btn");
    let menu = null;
    const close = () => { if (menu) { menu.remove(); menu = null; btn.setAttribute("aria-expanded", "false"); } };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menu) return close();
      menu = document.createElement("div");
      menu.className = "menu"; menu.setAttribute("role", "menu");
      const coach = s.role === "coach";
      menu.innerHTML = `<div class="who"><span class="role-pill">${coach ? "Coaching staff" : "Player"}</span><b>${esc(s.team)}</b><span class="muted" style="font-size:.86rem">Signed in as ${esc(s.username)}</span></div>
        <a role="menuitem" href="team.html"><span class="ic">${ICON.chart}</span><span>Team analytics<small>Game-by-game, season averages and totals</small></span></a>
        ${coach ? `<a role="menuitem" href="projects.html"><span class="ic">${ICON.flask}</span><span>Analytics projects<small>Coaches only · ongoing analyses</small></span></a>` : ""}
        <div class="sep"></div>
        <button role="menuitem" data-signout><span class="ic">${ICON.out}</span><span>Sign out</span></button>`;
      wrap.appendChild(menu);
      btn.setAttribute("aria-expanded", "true");
      menu.querySelector("[data-signout]").addEventListener("click", () => {
        V.signOut(); close(); renderHeader(); toast("Signed out");
        document.dispatchEvent(new CustomEvent("yusag:auth"));
      });
    });
    document.addEventListener("click", (e) => { if (menu && !wrap.contains(e.target)) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- sign-in dialog ---------- */
  let dlg;
  function openSignIn() {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "signin";
      dlg.innerHTML = `<form class="signin-card" method="dialog" novalidate>
        <button type="button" class="x" aria-label="Close">×</button>
        <span class="wordmark"><span class="yy" aria-hidden="true"></span><span class="rest">USAG</span></span>
        <div style="display:grid;gap:6px"><h3>Team sign in</h3><p class="muted" style="font-size:.95rem">Use the username and password YUSAG gave your team. Coaches and players have separate logins.</p></div>
        <div class="stack" data-step="login" style="gap:14px">
          <div class="field"><label for="si-user">Username</label><input id="si-user" autocomplete="username" autocapitalize="off" spellcheck="false"></div>
          <div class="field"><label for="si-pass">Password</label><input id="si-pass" type="password" autocomplete="current-password"></div>
          <label class="check"><input type="checkbox" id="si-remember"> Keep me signed in on this device</label>
        </div>
        <div class="stack" data-step="newpw" style="gap:14px" hidden>
          <div class="notice info">Welcome! Choose your own password to finish setting up your login. Use at least 12 characters, including a lowercase letter and a number.</div>
          <div class="field"><label for="si-new">New password</label><input id="si-new" type="password" autocomplete="new-password"></div>
          <div class="field"><label for="si-new2">Type it again</label><input id="si-new2" type="password" autocomplete="new-password"></div>
        </div>
        <div class="notice err" id="si-err" role="alert" hidden></div>
        <button class="btn solid" type="submit" id="si-go">Sign in <span class="arr">→</span></button>
        <p class="muted" style="font-size:.86rem">Forgot your password? Email <span data-email></span> and we'll send a new one.</p>
      </form>`;
      document.body.appendChild(dlg);
      const f = dlg.querySelector("form"), err = dlg.querySelector("#si-err"), go = dlg.querySelector("#si-go");
      dlg.querySelector(".x").addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
      const steps = { login: dlg.querySelector('[data-step="login"]'), newpw: dlg.querySelector('[data-step="newpw"]') };
      let pending = null; // set when a first-time login must choose a new password
      const showStep = (name) => { steps.login.hidden = name !== "login"; steps.newpw.hidden = name !== "newpw"; go.firstChild.textContent = name === "login" ? "Sign in " : "Save password and sign in "; };
      dlg.addEventListener("close", () => { pending = null; showStep("login"); f.reset(); err.hidden = true; });
      const done = (s) => {
        dlg.close(); renderHeader(); toast("Signed in as " + s.username);
        document.dispatchEvent(new CustomEvent("yusag:auth"));
      };
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fail = (m) => { err.textContent = m; err.hidden = false; };
        let label = go.firstChild.textContent;
        try {
          if (pending) {
            const a = f.querySelector("#si-new").value, b = f.querySelector("#si-new2").value;
            if (a.length < 12 || !/[a-z]/.test(a) || !/[0-9]/.test(a)) return fail("Use at least 12 characters, including a lowercase letter and a number.");
            if (a !== b) return fail("The two passwords don't match.");
            err.hidden = true; go.disabled = true; go.firstChild.textContent = "Saving… ";
            return done(await pending.complete(a));
          }
          const u = f.querySelector("#si-user").value, p = f.querySelector("#si-pass").value;
          if (!u.trim() || !p) return fail("Enter your username and password.");
          err.hidden = true; go.disabled = true; go.firstChild.textContent = "Signing in… ";
          const r = await V.signIn(u, p, f.querySelector("#si-remember").checked);
          if (r && r.challenge === "NEW_PASSWORD_REQUIRED") { pending = r; showStep("newpw"); label = go.firstChild.textContent; setTimeout(() => f.querySelector("#si-new").focus(), 30); return; }
          done(r);
        } catch (ex) {
          fail(ex.message);
          if (pending && /took too long|expired/i.test(ex.message)) { pending = null; showStep("login"); label = go.firstChild.textContent; }
        } finally { go.disabled = false; if (!dlg.open) return; go.firstChild.textContent = label; }
      });
      fillEmail();
    }
    dlg.showModal();
    setTimeout(() => dlg.querySelector("#si-user").focus(), 30);
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-signin]")) { e.preventDefault(); openSignIn(); } });

  /* ---------- footer ---------- */
  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.className = "site";
    footer.innerHTML = `<div class="wrap">
      <div><a class="brand" href="index.html" aria-label="YUSAG home">${markSVG("")}<span class="brand-text"><b>YUSAG</b><span>${esc(CFG.orgLine || "")}</span></span></a>
        <p>Original sports analytics research from Yale undergraduates, and analysis support for the teams we partner with.</p></div>
      <div><h4>Research</h4><ul><li><a href="research.html">Published work</a></li><li><a href="research.html#contribute">For members</a></li></ul></div>
      <div><h4>Consulting</h4><ul><li><a href="consulting.html">Services</a></li><li><a href="consulting.html#portal">Team portal</a></li><li><a href="#" data-signin>Partner sign in</a></li></ul></div>
      <div><h4>YUSAG</h4><ul><li><a href="about.html">About the group</a></li><li><a href="contact.html">Contact</a></li><li><span style="color:var(--on-deep-muted)" data-email></span></li></ul></div>
      <div class="fine"><span>© ${new Date().getFullYear()} Yale Undergraduate Sports Analytics Group</span><span>${esc(CFG.location || "")}</span></div>
    </div>`;
  }

  /* ---------- helpers ---------- */
  function toast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2400);
  }
  async function copyText(text, btn) {
    const old = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; } catch (e) { btn.textContent = "Select & copy"; }
    setTimeout(() => (btn.textContent = old), 1800);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    const src = document.querySelector(b.dataset.copy); if (src) copyText(src.textContent.trim(), b);
  });
  function fillEmail() { document.querySelectorAll("[data-email]").forEach((el) => (el.textContent = CFG.contactEmail || "")); }

  /* ---------- sending forms (contact + coach comments) ---------- */
  async function sendMessage(fields) {
    const subject = fields._subject || "YUSAG website message";
    let url, body;
    if (CFG.formService === "formspree" && CFG.formspreeId) {
      url = "https://formspree.io/f/" + CFG.formspreeId;
      body = Object.assign({}, fields, { _subject: subject });
    } else {
      url = "https://formsubmit.co/ajax/" + encodeURIComponent(CFG.contactEmail);
      body = Object.assign({ _template: "table", _captcha: "false" }, fields, { _subject: subject });
    }
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error("send failed");
    const j = await r.json().catch(() => ({}));
    if (j && (j.success === false || j.success === "false")) throw new Error(j.message || "send failed");
    return true;
  }
  // Wires any <form data-send> : fields with a name are sent; data-subject sets the subject line.
  function wireForms() {
    document.querySelectorAll("form[data-send]").forEach((form) => {
      if (form.dataset.wired) return; form.dataset.wired = 1;
      const status = form.querySelector("[data-status]"), btn = form.querySelector("[type=submit]");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (form.querySelector(".hp input") && form.querySelector(".hp input").value) return; // spam trap
        const missing = [...form.querySelectorAll("[required]")].find((el) => !el.value.trim());
        const emailEl = form.querySelector("input[type=email]");
        if (missing || (emailEl && emailEl.value && !/^\S+@\S+\.\S+$/.test(emailEl.value))) {
          show("err", "Please fill in the highlighted fields" + (emailEl ? " and use a valid email address." : "."));
          (missing || emailEl).focus(); return;
        }
        const data = {};
        new FormData(form).forEach((v, k) => { if (!k.startsWith("_hp")) data[k] = v; });
        if (form.dataset.subject) data._subject = form.dataset.subject.replace(/\{(\w+)\}/g, (_, k) => data[k] || "");
        if (data.email) data._replyto = data.email;
        btn.disabled = true; const label = btn.innerHTML; btn.innerHTML = "Sending…";
        try {
          await sendMessage(data);
          show("ok", "<strong>Sent.</strong> Thanks. We'll reply by email, usually within two days.");
          form.reset(); form.dispatchEvent(new Event("sent"));
        } catch (ex) {
          show("err", `Your message couldn't be sent from here. Please email it to <code>${esc(CFG.contactEmail)}</code> instead. <button type="button" class="small-btn" data-copy-msg>Copy my message</button>`);
          const cb = status.querySelector("[data-copy-msg]");
          if (cb) cb.addEventListener("click", () => copyText(Object.entries(data).filter(([k]) => !k.startsWith("_")).map(([k, v]) => k + ": " + v).join("\n"), cb));
        } finally { btn.disabled = false; btn.innerHTML = label; }
      });
      function show(kind, html) { if (!status) return; status.className = "notice " + kind; status.innerHTML = html; status.hidden = false; }
    });
  }

  document.addEventListener("yusag:teamname", renderHeader);
  document.addEventListener("yusag:auth", () => { if (!V.getSession()) renderHeader(); });
  renderHeader();
  fillMarks();
  fillEmail();
  wireForms();
  window.YUSAGSite = { markSVG, fillMarks, toast, esc, openSignIn, wireForms, renderHeader };
})();
