// Cookie consent for agentcasper.work. Google Analytics does not load, and sets no cookies, until a visitor accepts.
// Same rules as Front Left's notice (agent-engine src/frontleft-ga.ts, AGE-54, 17 Dec 2026):
// - The choice is kept in this browser (localStorage "ac_consent") with the date and the notice version. It is asked again after
//   12 months, or when the notice text changes (bump VERSION). Choices saved before version 2 are asked again.
// - A browser that sends Global Privacy Control counts as No thanks, and the notice is not shown. Cookie settings can still accept.
// - Google Consent Mode: everything denied by default; Accept grants analytics only, never ad storage or ad personalisation.
// - GA cookies last at most 13 months. Google signals and ad personalisation are off. "?" and "#" are cut from addresses.
(function () {
  var ID = "G-2M4GX5N3X6", KEY = "ac_consent", VERSION = 2, MAX_AGE = 365 * 864e5;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });

  function get() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!r || r.v !== VERSION || (r.c !== "yes" && r.c !== "no") || !(Date.now() - r.t < MAX_AGE) || r.t > Date.now() + 864e5) return null;
      return r.c;
    } catch (e) { return null; }
  }
  function set(c) { try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, c: c, t: Date.now() })); } catch (e) {} }
  function clean(u) { try { var x = new URL(u, location.href); return x.origin === location.origin ? x.origin + x.pathname : x.origin + "/"; } catch (e) { return ""; } }

  function loadGA() {
    window["ga-disable-" + ID] = false;
    window.gtag("consent", "update", { analytics_storage: "granted" });
    if (window.__acga) return;
    window.__acga = true;
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", ID, {
      page_location: clean(location.href), page_referrer: document.referrer ? clean(document.referrer) : "",
      cookie_expires: 34128000, allow_google_signals: false, allow_ad_personalization_signals: false
    });
  }
  function stopGA() {
    window["ga-disable-" + ID] = true;
    window.gtag("consent", "update", { analytics_storage: "denied" });
    wipe();
  }
  // Removes GA's cookies. Also runs when a saved choice has lapsed (over 12 months, older notice), before asking again.
  function wipe() {
    var host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n === "_ga" || n.indexOf("_ga_") === 0) {
        var gone = "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        document.cookie = n + gone;
        document.cookie = n + gone + "; domain=." + host;
        document.cookie = n + gone + "; domain=" + host;
      }
    });
  }

  var css = ".ac-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:560px;margin:0 auto;background:#fff;border:1px solid rgba(215,230,245,.9);border-radius:18px;padding:18px 20px;box-shadow:rgba(16,55,132,.12) 0 17px 37px,rgba(16,55,132,.08) 0 4px 12px;font:400 14.5px/1.5 Manrope,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.01em;color:#070709}" +
    ".ac-consent p{margin:0 0 14px}.ac-consent a{color:#070709;text-decoration:underline;text-decoration-color:#2597d0;text-underline-offset:3px}" +
    ".ac-consent .row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".ac-consent button{font:500 14px Manrope,ui-sans-serif,system-ui,sans-serif;border-radius:100px;padding:10px 20px;cursor:pointer;border:1px solid #070709;background:#070709;color:#fff}" +
    ".ac-consent button.no{background:transparent;color:#070709}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function choose(v) { set(v); close(); if (v === "yes") loadGA(); else stopGA(); }
  function show() {
    if (box) return;
    var now = get();
    box = document.createElement("div");
    box.className = "ac-consent"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Cookies");
    var p = document.createElement("p");
    p.appendChild(document.createTextNode("We would like to use Google Analytics to count visits and see which pages get read. Its cookies last up to 13 months, and are set only if you say yes. You can change this any time under Cookie settings. "));
    var a = document.createElement("a"); a.href = "/privacy#analytics"; a.textContent = "Privacy"; p.appendChild(a);
    box.appendChild(p);
    var said = now ? "Your choice now: " + (now === "yes" ? "Accept." : "No thanks.") : navigator.globalPrivacyControl === true ? "Your browser asks sites not to track you (Global Privacy Control), so it is off unless you tap Accept." : "";
    if (said) { var q = document.createElement("p"); q.textContent = said; box.appendChild(q); }
    var row = document.createElement("div"); row.className = "row";
    var yes = document.createElement("button"); yes.type = "button"; yes.textContent = "Accept"; yes.onclick = function () { choose("yes"); };
    var no = document.createElement("button"); no.type = "button"; no.className = "no"; no.textContent = "No thanks"; no.onclick = function () { choose("no"); };
    row.appendChild(yes); row.appendChild(no); box.appendChild(row);
    document.body.appendChild(box);
  }

  function init() {
    var c = get();
    if (c === "yes") loadGA();
    else if (c === "no") stopGA();
    else if (navigator.globalPrivacyControl === true) stopGA();
    else { wipe(); show(); }
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest("[data-cookie-settings]");
      if (t) { e.preventDefault(); show(); }
    });
    // A choice made in another tab: No thanks there stops GA here at once; either answer closes this tab's notice.
    window.addEventListener("storage", function (e) {
      if (e.key !== KEY) return;
      var now = get();
      if (now) close();
      if (now !== "yes") stopGA();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
