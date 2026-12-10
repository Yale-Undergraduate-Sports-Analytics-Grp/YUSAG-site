/* =========================================================================
   Team portal sign-in and data loading (Amazon Web Services).

   - Logins are checked by Amazon Cognito. Passwords never touch this website's
     files and are never stored in the browser.
   - After sign-in the browser holds a short-lived token (1 hour, refreshed
     automatically) and asks the YUSAG API for data. The API only ever returns
     the signed-in user's own team, and only coaches receive analytics projects.
   - Settings (region, clientId, apiUrl) live in assets/js/config.js.
   ========================================================================= */
(function () {
  const CFG = (window.YUSAG_CONFIG || {}).aws || {};
  const KEY = "yusag.auth";
  const ready = () => !!(CFG.region && CFG.clientId && CFG.apiUrl) && !/PASTE/i.test(CFG.region + CFG.clientId + CFG.apiUrl);
  let memory = null, bundleCache = null;

  /* ---------- storage ---------- */
  function read() {
    try { const v = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); return v ? JSON.parse(v) : memory; }
    catch (e) { return memory; }
  }
  function save(s) {
    memory = s;
    try {
      localStorage.removeItem(KEY); sessionStorage.removeItem(KEY);
      (s.remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(s));
    } catch (e) { /* storage blocked: stay signed in for this page only */ }
  }
  function clear() {
    memory = null; bundleCache = null;
    try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
  }

  /* ---------- Cognito ---------- */
  function friendly(type, msg) {
    msg = msg || "";
    switch (type) {
      case "NotAuthorizedException":
        if (/expired/i.test(msg)) return "Your temporary password has expired. Ask YUSAG for a new one.";
        if (/disabled/i.test(msg)) return "This login has been turned off. Contact YUSAG.";
        return "That username or password isn't right.";
      case "UserNotFoundException": return "That username or password isn't right.";
      case "PasswordResetRequiredException": return "Your password was reset. Ask YUSAG for a new temporary password.";
      case "InvalidPasswordException": return "Choose a password with at least 12 characters, including a lowercase letter and a number.";
      case "TooManyRequestsException": case "LimitExceededException": return "Too many attempts. Wait a few minutes and try again.";
      case "CodeMismatchException": case "ExpiredCodeException": return "That took too long. Start signing in again.";
      default: return "Sign-in didn't work. Check your connection and try again.";
    }
  }
  async function cognito(target, body) {
    let r;
    try {
      r = await fetch(`https://cognito-idp.${CFG.region}.amazonaws.com/`, {
        method: "POST",
        headers: { "Content-Type": "application/x-amz-json-1.1", "X-Amz-Target": "AWSCognitoIdentityProviderService." + target },
        body: JSON.stringify(body)
      });
    } catch (e) { throw new Error("Couldn't reach the sign-in service. Check your connection and try again."); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const t = String(j.__type || "").split("#").pop(); throw Object.assign(new Error(friendly(t, j.message)), { code: t }); }
    return j;
  }
  function claims(idToken) {
    const p = idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(p + "===".slice((p.length + 3) % 4)))));
  }
  function fromResult(a, remember, prev) {
    const c = claims(a.IdToken);
    return {
      username: c["cognito:username"] || (prev && prev.username) || "",
      role: c["custom:role"] || "",
      teamId: c["custom:team"] || "",
      team: (prev && prev.team) || c["custom:team"] || "Your team",
      idToken: a.IdToken,
      exp: c.exp,
      refresh: a.RefreshToken || (prev && prev.refresh),
      remember: !!remember
    };
  }

  async function signIn(username, password, remember) {
    if (!ready()) throw new Error("Team sign-in isn't switched on yet. Contact YUSAG.");
    const u = username.trim();
    const res = await cognito("InitiateAuth", { AuthFlow: "USER_PASSWORD_AUTH", ClientId: CFG.clientId, AuthParameters: { USERNAME: u, PASSWORD: password } });
    if (res.ChallengeName === "NEW_PASSWORD_REQUIRED") {
      // First sign-in with a temporary password: the user picks their own.
      return {
        challenge: "NEW_PASSWORD_REQUIRED",
        complete: async (newPassword) => {
          const r2 = await cognito("RespondToAuthChallenge", {
            ChallengeName: "NEW_PASSWORD_REQUIRED", ClientId: CFG.clientId, Session: res.Session,
            ChallengeResponses: { USERNAME: (res.ChallengeParameters && res.ChallengeParameters.USER_ID_FOR_SRP) || u, NEW_PASSWORD: newPassword }
          });
          return finish(r2, remember);
        }
      };
    }
    if (!res.AuthenticationResult) throw new Error("This login needs a step the website doesn't support. Contact YUSAG.");
    return finish(res, remember);
  }
  async function finish(res, remember) {
    save(fromResult(res.AuthenticationResult, remember));
    bundleCache = null;
    try { await loadBundle(); } catch (e) { /* signed in; data may not be uploaded yet */ }
    return read();
  }

  async function token() {
    const s = read();
    if (!s) throw Object.assign(new Error("Please sign in."), { status: 401 });
    if (s.exp * 1000 > Date.now() + 60000) return s.idToken;
    try {
      const r = await cognito("InitiateAuth", { AuthFlow: "REFRESH_TOKEN_AUTH", ClientId: CFG.clientId, AuthParameters: { REFRESH_TOKEN: s.refresh } });
      const next = fromResult(r.AuthenticationResult, s.remember, s);
      save(next);
      return next.idToken;
    } catch (e) {
      clear();
      document.dispatchEvent(new CustomEvent("yusag:auth"));
      throw Object.assign(new Error("Your session ended. Please sign in again."), { status: 401 });
    }
  }
  async function api(path) {
    const call = async () => fetch(CFG.apiUrl.replace(/\/$/, "") + path, { headers: { Authorization: "Bearer " + (await token()) }, cache: "no-store" });
    let r;
    try { r = await call(); } catch (e) { if (e.status) throw e; throw new Error("Couldn't reach YUSAG's servers. Check your connection and try again."); }
    if (r.status === 401) { const s = read(); if (s) { s.exp = 0; save(s); } r = await call(); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || (r.status === 404 ? "Not found." : "Something went wrong loading your data. Try again in a moment.")), { status: r.status });
    return j;
  }

  async function loadBundle() {
    if (bundleCache) return bundleCache;
    const b = await api("/team");
    bundleCache = b;
    const s = read();
    if (s && b.team && b.team.name && s.team !== b.team.name) {
      s.team = b.team.name; save(s);
      document.dispatchEvent(new CustomEvent("yusag:teamname"));
    }
    return b;
  }
  const loadAnalysis = (id) => api("/analysis/" + encodeURIComponent(id));

  async function signOut() {
    const s = read();
    clear();
    if (s && s.refresh && ready()) { try { await cognito("RevokeToken", { Token: s.refresh, ClientId: CFG.clientId }); } catch (e) {} }
  }

  const getSession = () => { const s = read(); return s ? { username: s.username, role: s.role, team: s.team, teamId: s.teamId } : null; };
  window.YUSAGVault = { signIn, signOut, getSession, loadBundle, loadAnalysis, isConfigured: ready };
})();
