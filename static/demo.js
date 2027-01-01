(function () {
  "use strict";
  var root = document.documentElement;
  var STATIC = root.getAttribute("data-demo-static") === "1";
  var SITE_ROOT = root.getAttribute("data-demo-root") || ".";
  var MSG = "Available in the self-hosted version";
  var LIVE_POSTS = /(^|\/)(scope|v2\/prefs)(\.html)?$/;   // viewer preferences: allowed on the live demo server
  var manifest = null;

  function selfHostedUrl() {
    var a = document.querySelector(".demo-ribbon a");
    return a ? a.href : "https://github.com/quantvero/portfolio-demo#self-hosting";
  }

  function closeDialog() {
    var d = document.getElementById("demo-dialog");
    if (d) { d.remove(); }
  }

  function dialog(detail) {
    closeDialog();
    var wrap = document.createElement("div");
    wrap.id = "demo-dialog";
    wrap.className = "demo-dialog";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "demo-dialog-title");
    var box = document.createElement("div");
    box.className = "demo-dialog-box";
    var h = document.createElement("h2");
    h.id = "demo-dialog-title";
    h.textContent = MSG;
    var p = document.createElement("p");
    p.textContent = (detail || "This action") + " works when you run Quantvero Portfolio on your own server. " +
      "This demo shows a made-up family and saves nothing.";
    var row = document.createElement("div");
    row.className = "demo-dialog-actions";
    var go = document.createElement("a");
    go.className = "btn primary";
    go.href = selfHostedUrl();
    go.rel = "noopener";
    go.textContent = "Get the self-hosted version";
    var stay = document.createElement("button");
    stay.type = "button";
    stay.className = "btn";
    stay.textContent = "Keep exploring";
    stay.addEventListener("click", closeDialog);
    row.appendChild(go);
    row.appendChild(stay);
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(row);
    wrap.appendChild(box);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) { closeDialog(); } });
    document.body.appendChild(wrap);
    stay.focus();
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeDialog(); } });

  function describe(form) {
    var label = form.getAttribute("data-demo-what") || "";
    if (label) { return label; }
    var btn = form.querySelector("button[type=submit], button:not([type]), input[type=submit]");
    var text = btn ? (btn.textContent || btn.value || "").trim() : "";
    return text ? "“" + text + "”" : "Saving changes";
  }

  function sortedQuery(params) {
    var pairs = [];
    params.forEach(function (v, k) { if (v !== "") { pairs.push([k, v]); } });
    pairs.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : 1); });
    return pairs.map(function (p) { return encodeURIComponent(p[0]) + "=" + encodeURIComponent(p[1]); }).join("&");
  }

  function loadManifest() {
    if (manifest) { return Promise.resolve(manifest); }
    return fetch(SITE_ROOT + "/demo-manifest.json").then(function (r) { return r.json(); }).then(function (m) {
      manifest = m;
      return m;
    });
  }

  document.addEventListener("submit", function (e) {
    var form = e.target;
    var method = (form.getAttribute("method") || "get").toLowerCase();
    var action = form.getAttribute("data-demo-action") || form.getAttribute("action") || location.pathname;
    if (method === "post") {
      if (!STATIC && LIVE_POSTS.test(action.split("?")[0])) { return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      dialog(describe(form));
      return;
    }
    if (!STATIC) { return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    var q = sortedQuery(new URLSearchParams(new FormData(form)));
    var key = action.split("?")[0] + (q ? "?" + q : "");
    loadManifest().then(function (m) {
      var file = m[key];
      if (file) { location.href = SITE_ROOT + "/" + file; } else { dialog("This filter combination"); }
    }).catch(function () { dialog("This filter"); });
  }, true);

  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  if (realFetch) {
    window.fetch = function (input, init) {
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var blockedGet = STATIC && /\/api\//.test(url);
      if ((method !== "GET" && method !== "HEAD") || blockedGet) {
        if (method !== "GET") { dialog("Saving changes"); }
        return Promise.resolve(new Response(JSON.stringify({ ok: false, demo: true, message: MSG }),
          { status: 403, headers: { "Content-Type": "application/json" } }));
      }
      return realFetch(input, init);
    };
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-demo-block]") : null;
    if (el) {
      e.preventDefault();
      dialog(el.getAttribute("data-demo-block") || "This action");
    }
  }, true);
})();
