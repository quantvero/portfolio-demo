(function () {
  "use strict";

  const PALETTE = ["#1f4fd1", "#0f8a5f", "#e09400", "#7c4dff", "#c2362f", "#0aa2c0", "#8a6d3b", "#d6336c", "#5c7cfa", "#20c997", "#868e96", "#495057"];
  const V2_PALETTE = ["#4b6639", "#9bb87f", "#26331d", "#d9a441", "#6f8fb8", "#c96f4a", "#b9cfa5", "#7a6a9e", "#a3aaa1", "#3f8f8a"];
  const V1_PALETTE = ["#1f6b45", "#2a8a58", "#164f33", "#d9a441", "#6f8fb8", "#c96f4a", "#7a9486", "#3f8f8a", "#9bb87f", "#a3aaa1"];
  const IS_V1 = document.body && document.body.classList.contains("v1");
  const ACTIVE_PALETTE = IS_V1 ? V1_PALETTE : PALETTE;
  const PRIVATE = document.documentElement && document.body && document.body.dataset.privacy === "1";

  function inrCompact(v) {
    if (PRIVATE) return "₹ •••";
    if (v === null || v === undefined || isNaN(v)) return "—";
    const a = Math.abs(v), s = v < 0 ? "−" : "";
    if (a >= 1e7) return s + "₹" + (a / 1e7).toFixed(2) + " Cr";
    if (a >= 1e5) return s + "₹" + (a / 1e5).toFixed(2) + " L";
    return s + "₹" + Math.round(a).toLocaleString("en-IN");
  }

  function readJSON(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  function baseOptions(extra) {
    return Object.assign({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      plugins: {
        legend: { labels: { boxWidth: 10, boxHeight: 10, font: { size: 11.5 }, color: "#4a5a70" } },
        tooltip: { callbacks: {} },
      },
    }, extra || {});
  }

  function linkClick(data) {
    if (!data.links || !data.links.length) return {};
    return {
      onClick: (evt, els) => { if (els.length && data.links[els[0].index]) window.location.href = data.links[els[0].index]; },
      onHover: (evt, els) => { evt.native.target.style.cursor = els.length && data.links[els[0].index] ? "pointer" : "default"; },
    };
  }

  function doughnut(canvas, data, opts) {
    const total = data.values.reduce((a, b) => a + b, 0) || 1;
    const v2 = opts && opts.v2;
    return new Chart(canvas, {
      type: "doughnut",
      data: { labels: data.labels, datasets: [{ data: data.values, backgroundColor: v2 ? V2_PALETTE : ACTIVE_PALETTE, borderWidth: 2, borderColor: "#fff" }] },
      options: baseOptions(Object.assign({
        cutout: v2 ? "70%" : "64%",
        plugins: {
          legend: v2 ? { display: false } : { position: "right", labels: { boxWidth: 10, font: { size: 11.5 }, color: "#4a5a70" } },
          tooltip: { callbacks: { label: (c) => ` ${c.label}: ${(opts && opts.pct) ? c.raw.toFixed(1) + "%" : inrCompact(c.raw)} (${(c.raw / total * 100).toFixed(1)}%)` } },
        },
      }, linkClick(data))),
    });
  }

  function hbar(canvas, data, opts) {
    return new Chart(canvas, {
      type: "bar",
      data: { labels: data.labels, datasets: [{ data: data.values, backgroundColor: IS_V1 ? "#1f6b45" : "#1f4fd1", borderRadius: 4, barThickness: 14 }] },
      options: baseOptions(Object.assign({
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + ((opts && opts.pct) ? c.raw.toFixed(2) + "%" : inrCompact(c.raw)) } } },
        scales: {
          x: { grid: { color: "#eef1f5" }, ticks: { callback: (v) => (opts && opts.pct) ? v + "%" : inrCompact(v), font: { size: 11 } } },
          y: { grid: { display: false }, ticks: { font: { size: 11 }, callback: function (v) { const l = this.getLabelForValue(v); return l.length > 34 ? l.slice(0, 33) + "…" : l; } } },
        },
      }, linkClick(data))),
    });
  }

  function periodBars(canvas, data) {
    const v3 = document.body.classList.contains("v3");
    return new Chart(canvas, {
      type: "bar",
      data: {
        labels: data.labels,
        datasets: [
          { label: "My portfolio", data: data.mine, backgroundColor: v3 ? "#0556f3" : "#4b6639", borderRadius: 4, maxBarThickness: 42 },
          { label: data.benchLabel || "Benchmark", data: data.bench, backgroundColor: v3 ? "#9aa9bc" : "#7a9a79", borderRadius: 4, maxBarThickness: 42 },
        ],
      },
      options: baseOptions({
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.raw === null ? "no data" : c.raw.toFixed(2) + "%"}` } } },
        scales: { x: { grid: { display: false }, ticks: { font: { size: 11.5 } } },
                  y: { grid: { color: "#eef0ec" }, ticks: { callback: (v) => v + "%", font: { size: 11 } } } },
      }),
    });
  }

  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const isoDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const monthYear = (s) => isoDay(s) ? MON[+s.slice(5, 7) - 1] + " " + s.slice(0, 4) : s;
  const dayMonthYear = (s) => isoDay(s) ? s.slice(8, 10) + " " + MON[+s.slice(5, 7) - 1] + " " + s.slice(0, 4) : s;

  function lines(canvas, labels, sets, opts) {
    return new Chart(canvas, {
      type: "line",
      data: {
        labels: labels,
        datasets: sets.map((s, i) => ({
          label: s.label, data: s.data, borderColor: s.color || ACTIVE_PALETTE[i], backgroundColor: s.fill ? (s.fillColor || (IS_V1 ? "rgba(31,107,69,0.10)" : "rgba(31,79,209,0.08)")) : "transparent",
          fill: !!s.fill, borderWidth: s.width || 2, pointRadius: labels.length > 40 ? 0 : 2.5, tension: 0.25, spanGaps: true,
          borderDash: s.dash || [],
        })),
      },
      options: baseOptions({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: (opts && opts.legend === false) ? { display: false } : { labels: { boxWidth: 10, boxHeight: 10, font: { size: 11.5 }, color: "#4a5a70" } },
          tooltip: { callbacks: {
            title: (items) => items.length ? dayMonthYear(items[0].label) : "",
            label: (c) => ` ${c.dataset.label}: ${(opts && opts.pct) ? c.raw + "%" : inrCompact(c.raw)}`,
          } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 8, font: { size: 11 }, callback: function (v) { return monthYear(this.getLabelForValue(v)); } } },
          y: { grid: { color: "#eef1f5" }, ticks: { callback: (v) => (opts && opts.pct) ? v + "%" : inrCompact(v), font: { size: 11 } } },
        },
      }),
    });
  }

  function groupedBars(canvas, labels, sets) {
    return new Chart(canvas, {
      type: "bar",
      data: { labels: labels, datasets: sets.map((s, i) => ({ label: s.label, data: s.data, backgroundColor: s.color || ACTIVE_PALETTE[i], borderRadius: 4 })) },
      options: baseOptions({
        plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.raw === null ? "—" : c.raw + "%"}` } } },
        scales: { x: { grid: { display: false } }, y: { grid: { color: "#eef1f5" }, ticks: { callback: (v) => v + "%" } } },
      }),
    });
  }

  function renderCharts() {
    if (typeof Chart === "undefined") return;
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    const d = readJSON("chart-data");
    if (!d) return;
    document.querySelectorAll("canvas[data-chart]").forEach((cv) => {
      const kind = cv.dataset.chart;
      const src = cv.dataset.src;
      const data = src ? src.split(".").reduce((o, k) => (o ? o[k] : null), d) : d;
      if (!data) return;
      if (kind === "doughnut") doughnut(cv, data, { pct: cv.dataset.pct === "1" });
      else if (kind === "v2donut") doughnut(cv, data, { v2: true });
      else if (kind === "pbars") periodBars(cv, data);
      else if (kind === "hbar") hbar(cv, data, { pct: cv.dataset.pct === "1" });
      else if (kind === "networth") {
        if (!data.labels.length) return;
        const v2 = cv.dataset.theme === "v2";
        lines(cv, data.labels, [
          { label: "Net worth", data: data.values, fill: true, color: v2 ? "#4b6639" : (IS_V1 ? "#1f6b45" : "#1f4fd1"), fillColor: v2 ? "rgba(75,102,57,0.10)" : (IS_V1 ? "rgba(31,107,69,0.10)" : null) },
          { label: "Invested", data: data.invested, color: v2 ? "#a3aaa1" : (IS_V1 ? "#7a9486" : "#7a889b"), dash: [5, 4], width: 1.5 },
        ], { legend: cv.dataset.legend !== "0" });
      } else if (kind === "growth") {
        if (!data.labels.length) return;
        lines(cv, data.labels, [
          { label: "This holding", data: data.own, color: IS_V1 ? "#1f6b45" : "#1f4fd1" },
          { label: cv.dataset.benchLabel || "Benchmark", data: data.bench, color: IS_V1 ? "#7a9486" : "#e09400" },
          { label: "Invested", data: data.invested, color: IS_V1 ? "#a3aaa1" : "#7a889b", dash: [5, 4], width: 1.5 },
        ]);
      } else if (kind === "vsbench") {
        if (!data.labels || !data.labels.length) return;
        cv._vsBenchFull = data;
        cv._vsBenchChart = lines(cv, data.labels, [
          { label: "Portfolio", data: data.portfolio, color: "#0556f3", fill: true, fillColor: "rgba(5,86,243,0.08)" },
          { label: data.label || "Benchmark", data: data.bench, color: "#7a8fa8", dash: [5, 4], width: 1.75 },
        ], { pct: true, legend: cv.dataset.legend !== "0" });
      } else if (kind === "allocation") {
        groupedBars(cv, data.labels, [
          { label: "Actual", data: data.actual, color: IS_V1 ? "#1f6b45" : "#1f4fd1" },
          { label: "Target", data: data.target, color: IS_V1 ? "#c5ddd0" : "#b8c6e6" },
        ]);
      }
    });
  }

  function bars() {
    document.querySelectorAll(".bar > span[data-w]").forEach((s) => {
      const w = Math.max(0, Math.min(100, parseFloat(s.dataset.w) || 0));
      s.style.width = w + "%";
    });
    document.querySelectorAll(".zbar > span[data-z]").forEach((s) => {
      const z = parseFloat(s.dataset.z) || 0, max = Math.abs(parseFloat(s.dataset.zmax)) || 1;
      const w = Math.min(50, Math.abs(z) / max * 50);
      s.style.width = w + "%";
      s.style.left = (z < 0 ? 50 - w : 50) + "%";
    });
    document.querySelectorAll(".stick > span[data-h]").forEach((s) => {
      const h = parseFloat(s.dataset.h) || 0, max = Math.abs(parseFloat(s.dataset.hmax)) || 1;
      s.style.height = Math.max(2, Math.min(50, Math.abs(h) / max * 50)) + "%";
    });
  }

  function rowLinks() {
    document.querySelectorAll("tr.rowlink[data-href]").forEach((tr) => {
      tr.addEventListener("click", (e) => { if (!e.target.closest("a, button, input, select")) window.location.href = tr.dataset.href; });
    });
  }

  function expandAll() {
    document.querySelectorAll("button[data-expand-all]").forEach((btn) => {
      const table = document.getElementById(btn.dataset.expandAll);
      if (!table) return;
      btn.addEventListener("click", () => {
        const rows = table.querySelectorAll("tr[data-expand]");
        const open = Array.from(rows).some((r) => r.getAttribute("aria-expanded") !== "true");
        rows.forEach((r) => {
          const body = document.getElementById(r.dataset.expand);
          if (body) { body.hidden = !open; r.setAttribute("aria-expanded", String(open)); }
        });
        btn.textContent = open ? (btn.dataset.closeLabel || "Close all") : (btn.dataset.openLabel || "Open all");
      });
    });
  }

  function ticker() {
    document.querySelectorAll("[data-ticker]").forEach((card) => {
      const ticks = Array.from(card.querySelectorAll("[data-tick]"));
      let at = 0;
      card.querySelectorAll("button[data-tick-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ticks[at].hidden = true;
          at = (at + parseInt(btn.dataset.tickStep, 10) + ticks.length) % ticks.length;
          ticks[at].hidden = false;
        });
      });
    });
  }

  function menus() {
    const all = Array.from(document.querySelectorAll("details.v2-menu"));
    if (!all.length) return;
    document.addEventListener("click", (e) => {
      all.forEach((d) => { if (d.open && !d.contains(e.target)) d.open = false; });
    });
    all.forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) all.forEach((o) => { if (o !== d) o.open = false; });
    }));
  }

  function siteMenu() {
    const btn = document.querySelector("[data-site-menu-toggle]");
    const menu = document.getElementById("site-menu");
    if (!btn || !menu) return;
    const side = btn.closest(".v2-side") || menu.parentElement;
    const body = document.body;
    const close = menu.querySelector("[data-site-menu-close]");
    if (close) close.hidden = true;        // the button does it
    const touring = () => body.classList.contains("driver-active");
    const isOpen = () => body.classList.contains("menu-open");
    const set = (open, focusBack) => {
      body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open && focusBack) btn.focus();
    };
    btn.addEventListener("click", (e) => { e.preventDefault(); set(!isOpen()); });
    btn.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); set(!isOpen()); } });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen() && !touring()) set(false, true);
    });
    document.addEventListener("click", (e) => {
      if (!isOpen() || touring()) return;
      if (menu.contains(e.target) || btn.contains(e.target)) return;
      if (e.target === side || !side.contains(e.target)) { e.preventDefault(); e.stopPropagation(); set(false); }
    }, true);
    side.addEventListener("focusout", (e) => {
      if (isOpen() && !touring() && e.relatedTarget && !side.contains(e.relatedTarget)) set(false);
    });
    const wide = window.matchMedia("(min-width: 901px)");
    const onWide = () => { if (wide.matches && isOpen()) set(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide); else if (wide.addListener) wide.addListener(onWide);
    if (location.hash === "#site-menu") {
      history.replaceState(history.state, "", location.pathname + location.search);
      if (!wide.matches) set(true);
    }
    window.ptSiteMenu = { open: () => set(true), close: () => set(false), isOpen, narrow: () => !wide.matches };
  }

  function groupFilter() {
    document.querySelectorAll("input[data-filter-groups]").forEach((input) => {
      const table = document.getElementById(input.dataset.filterGroups);
      if (!table) return;
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        table.querySelectorAll("tr[data-expand]").forEach((head) => {
          const body = document.getElementById(head.dataset.expand);
          if (!body) return;
          const groupHit = head.textContent.toLowerCase().includes(q);
          let any = false;
          Array.from(body.rows).forEach((r) => {
            const hit = !q || groupHit || r.textContent.toLowerCase().includes(q);
            r.hidden = !hit;
            any = any || hit;
          });
          head.closest("tbody").hidden = q && !any && !groupHit;
          body.hidden = !q ? head.getAttribute("aria-expanded") !== "true" : !any;
        });
      });
    });
  }

  let _tblSeq = 0;
  function ensureTableId(table) {
    if (!table.id) {
      _tblSeq += 1;
      table.id = "tbl-auto-" + _tblSeq;
    }
    return table.id;
  }

  function isEditorTable(table) {
    if (!table) return true;
    if (table.classList.contains("rates-edit")) return true;
    return !!table.querySelector("tbody input:not([type=checkbox]):not([type=hidden]), tbody select, tbody textarea");
  }

  function dataRowCount(table) {
    let n = 0;
    Array.from(table.tBodies).forEach((body) => {
      Array.from(body.rows).forEach((r) => {
        if (r.classList.contains("grp") || r.dataset.expand) return;
        if (r.querySelector("td[colspan]") && r.cells.length === 1) return;
        n += 1;
      });
    });
    return n;
  }

  function compareCells(av, bv, asc) {
    const aEmpty = av === "" || av === null || av === undefined;
    const bEmpty = bv === "" || bv === null || bv === undefined;
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;
    if (typeof av === "number" && typeof bv === "number") return asc ? av - bv : bv - av;
    return asc ? String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: "base" })
               : String(bv).localeCompare(String(av), undefined, { numeric: true, sensitivity: "base" });
  }

  function sortBodyRows(body, idx, asc) {
    const rows = Array.from(body.rows);
    if (rows.length < 2) return;
    const groups = [];
    let cur = null;
    const loose = [];
    rows.forEach((r) => {
      if (r.classList.contains("grp") || r.dataset.expand) {
        cur = { head: r, members: [] };
        groups.push(cur);
      } else if (cur) {
        cur.members.push(r);
      } else {
        loose.push(r);
      }
    });
    if (groups.length) {
      groups.forEach((g) => {
        g.members.sort((a, b) => compareCells(cellValue(a.cells[idx]), cellValue(b.cells[idx]), asc));
        body.appendChild(g.head);
        g.members.forEach((m) => body.appendChild(m));
      });
      return;
    }
    loose.sort((a, b) => compareCells(cellValue(a.cells[idx]), cellValue(b.cells[idx]), asc));
    loose.forEach((r) => body.appendChild(r));
  }

  function sortable() {
    document.querySelectorAll("table.sortable, table.data, table.v2t").forEach((table) => {
      if (!table.tHead) return;
      if (table.dataset.nosort !== undefined) return;
      if (isEditorTable(table) && !table.classList.contains("sortable")) return;
      if (table.dataset.sortBound === "1") return;
      table.dataset.sortBound = "1";
      table.classList.add("sortable");
      const heads = table.querySelectorAll("thead th");
      heads.forEach((th, idx) => {
        if (th.dataset.nosort !== undefined) return;
        if (th.querySelector("input, select, button:not(.pt-toggle)")) return;
        th.classList.add("sortable");
        th.setAttribute("title", th.getAttribute("title") || "Sort");
        th.tabIndex = 0;
        const go = (ev) => {
          if (ev && ev.target && ev.target.closest && ev.target.closest("button, a, input, select, label")) return;
          const asc = !th.classList.contains("sorted-asc");
          heads.forEach((h) => h.classList.remove("sorted-asc", "sorted-desc"));
          th.classList.add(asc ? "sorted-asc" : "sorted-desc");
          Array.from(table.tBodies).forEach((body) => sortBodyRows(body, idx, asc));
        };
        th.addEventListener("click", go);
        th.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(ev); }
        });
      });
    });
  }

  function cellValue(td) {
    if (!td) return "";
    if (td.dataset.v !== undefined) {
      const n = parseFloat(td.dataset.v);
      return isNaN(n) ? -Infinity : n;
    }
    const clone = td.cloneNode(true);
    clone.querySelectorAll(".sub, .acts, .badge, button, input, select, .caret, .pt-badge").forEach((e) => e.remove());
    let t = clone.textContent.replace(/\s+/g, " ").trim().toLowerCase();
    if (!t || t === "—" || t === "-" || t === "–" || t === "n/a" || t === "none") return "";
    let s = t.replace(/[₹$€£,\s]/g, "").replace(/[−–]/g, "-");
    const cr = s.match(/^([+-]?\d*\.?\d+)cr$/);
    if (cr) return parseFloat(cr[1]) * 1e7;
    const lakh = s.match(/^([+-]?\d*\.?\d+)l(?:akh)?$/);
    if (lakh) return parseFloat(lakh[1]) * 1e5;
    if (/%$/.test(s)) {
      const n = parseFloat(s);
      return isNaN(n) ? t : n;
    }
    if (/^[+-]?\d*\.?\d+$/.test(s)) return parseFloat(s);
    const lead = s.match(/^([+-]?\d+\.?\d*)/);
    if (lead && td.classList.contains("num")) return parseFloat(lead[1]);
    return t;
  }

  let confirmDialog = null;
  function askInPage(text, submitter) {
    if (typeof HTMLDialogElement === "undefined") return Promise.resolve(window.confirm(text));
    if (!confirmDialog) {
      confirmDialog = document.createElement("dialog");
      confirmDialog.className = "confirm-dialog";
      confirmDialog.setAttribute("aria-labelledby", "confirm-dialog-text");
      confirmDialog.innerHTML = '<p id="confirm-dialog-text"></p><div class="actions">'
        + '<button type="button" class="btn" data-answer="no">Cancel</button>'
        + '<button type="button" class="btn primary" data-answer="yes">Confirm</button></div>';
      document.body.appendChild(confirmDialog);
    }
    const d = confirmDialog, yes = d.querySelector('[data-answer="yes"]'), no = d.querySelector('[data-answer="no"]');
    d.querySelector("p").textContent = text;
    const label = submitter ? submitter.textContent.replace(/\s+/g, " ").trim() : "";
    yes.textContent = label && label.length <= 40 ? label : "Confirm";
    yes.className = "btn " + (submitter && submitter.classList.contains("danger") ? "danger" : "primary");
    return new Promise((resolve) => {
      const done = (answer) => {
        d.removeEventListener("close", onClose);
        yes.onclick = no.onclick = null;
        if (d.open) d.close();
        resolve(answer);
      };
      const onClose = () => done(false);   // Esc
      d.addEventListener("close", onClose);
      yes.onclick = () => done(true);
      no.onclick = () => done(false);
      d.showModal();
      no.focus();
    });
  }

  function confirms() {
    document.querySelectorAll("form[data-confirm]").forEach((f) => {
      f.addEventListener("submit", (e) => {
        if (f.dataset.confirmed === "1") { delete f.dataset.confirmed; return; }
        e.preventDefault();
        e.stopImmediatePropagation();
        const btn = e.submitter || f.querySelector("button[type='submit'], button:not([type])");
        askInPage(f.dataset.confirm, btn).then((ok) => {
          if (!ok) return;
          f.dataset.confirmed = "1";
          if (typeof f.requestSubmit === "function") f.requestSubmit(btn && btn.form === f ? btn : undefined);
          else f.submit();
        });
      });
    });
  }

  function submitGuard() {
    document.querySelectorAll("form").forEach((f) => {
      if ((f.getAttribute("method") || "get").toLowerCase() !== "post" || f.hasAttribute("data-statement-job")) return;
      f.addEventListener("submit", (e) => {
        if (f.dataset.submitting === "1") { e.preventDefault(); return; }
        window.setTimeout(() => {
          if (e.defaultPrevented) return;
          f.dataset.submitting = "1";
          window.setTimeout(() => { delete f.dataset.submitting; }, 8000);
        }, 0);
      });
    });
    window.addEventListener("pageshow", () => {
      document.querySelectorAll("form[data-submitting]").forEach((f) => { delete f.dataset.submitting; });
    });
  }

  function uploadProgress() {
    document.querySelectorAll("form[data-upload-progress], form[enctype='multipart/form-data']").forEach((form) => {
      if (form.dataset.uploadProgressBound === "1" || form.hasAttribute("data-statement-job")) return;
      form.dataset.uploadProgressBound = "1";
      let ui = form.parentElement && form.parentElement.querySelector("[data-upload-progress-ui]");
      if (!ui) {
        ui = document.createElement("div");
        ui.className = "upload-progress";
        ui.hidden = true;
        ui.setAttribute("data-upload-progress-ui", "");
        ui.setAttribute("role", "status");
        ui.setAttribute("aria-live", "polite");
        ui.innerHTML = '<div class="upload-progress-track"><div class="upload-progress-bar"></div></div>'
          + '<p class="upload-progress-label muted" data-upload-progress-label>Working…</p>';
        form.insertAdjacentElement("afterend", ui);
      }
      const label = ui.querySelector("[data-upload-progress-label]");
      const stages = (form.dataset.uploadStages || "Uploading|Reading file|Checking|Preparing preview")
        .split("|").map((s) => s.trim()).filter(Boolean);
      let timer = null;
      form.addEventListener("submit", () => {
        const file = form.querySelector('input[type="file"]');
        if (file && file.files && file.files.length === 0) return;
        form.classList.add("is-uploading");
        form.querySelectorAll("button[type='submit'], button:not([type])").forEach((b) => { b.disabled = true; });
        ui.hidden = false;
        let i = 0;
        const tick = () => {
          if (label) label.textContent = stages[Math.min(i, stages.length - 1)];
          i += 1;
        };
        tick();
        timer = window.setInterval(tick, 2200);
      });
      window.addEventListener("pageshow", () => {
        if (timer) window.clearInterval(timer);
        form.classList.remove("is-uploading");
        form.querySelectorAll("button[type='submit'], button:not([type])").forEach((b) => { b.disabled = false; });
        ui.hidden = true;
      });
    });
  }

  const JOB_KEY = "pt_statement_job";
  const sleep = (ms) => new Promise((r) => window.setTimeout(r, ms));
  async function readJson(res) {
    return (res.headers.get("content-type") || "").includes("json") ? res.json() : null;
  }

  function statementJobs() {
    if (!window.fetch || !window.FormData) return;   // the form still posts and is read in the request
    document.querySelectorAll("form[data-statement-job]").forEach((form, index) => {
      const box = form.parentElement;
      const ui = box.querySelector("[data-statement-job-ui]"), errBox = box.querySelector("[data-statement-job-error]");
      if (!ui || !errBox) return;
      const stageEl = ui.querySelector("[data-job-stage]"), clockEl = ui.querySelector("[data-job-clock]");
      const stepsEl = ui.querySelector("[data-job-steps]");
      const here = location.pathname + location.search;
      let t0 = 0, clock = null;
      const tick = () => {
        const s = Math.max(0, Math.floor((Date.now() - t0) / 1000));
        clockEl.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      };
      const busy = (on) => {
        form.classList.toggle("is-uploading", on);
        form.querySelectorAll("button").forEach((b) => { b.disabled = on; });
        ui.hidden = !on;
        if (clock) { window.clearInterval(clock); clock = null; }
        if (on) { tick(); clock = window.setInterval(tick, 1000); }
      };
      const forget = () => { try { sessionStorage.removeItem(JOB_KEY); } catch (e) { /* private mode */ } };
      const fail = (msg) => {
        busy(false); forget();
        errBox.textContent = msg; errBox.hidden = false;
        errBox.scrollIntoView({ block: "nearest" });
      };
      const paint = (job) => {
        stageEl.textContent = job.stage || "Working";
        stepsEl.innerHTML = "";
        (job.steps || []).slice(0, -1).forEach((s) => {
          const li = document.createElement("li"); li.textContent = s; stepsEl.appendChild(li);
        });
      };

      async function poll(url) {
        let misses = 0, first = true;
        for (;;) {
          await sleep(first ? 400 : (document.hidden ? 4000 : 1500));
          first = false;
          let res = null, job = null;
          try {
            res = await fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } });
            job = await readJson(res);
          } catch (e) { res = null; }
          if (res && res.status === 401) {
            return fail("You were signed out while the statement was being read. Nothing was saved: sign in again, "
              + "then read it again.");
          }
          if (!res || (!job && res.status >= 500)) {   // a restart or a dropped connection: wait for it
            misses += 1;
            if (misses <= 40) { stageEl.textContent = "Waiting for the server to answer…"; continue; }
            return fail("The server stopped answering while it read the statement. Nothing was saved: read it again "
              + "in a minute.");
          }
          misses = 0;
          if (!job) return fail(`Unexpected answer from the server (HTTP ${res.status}). Reload the page and read the statement again.`);
          if (!job.ok || job.state === "lost") return fail(job.message || "This read is no longer available. Read the statement again.");
          paint(job);
          if (job.state === "error") return fail(job.message);
          if (job.state === "done") {
            forget();
            stageEl.textContent = "Read: opening the preview";
            window.location.assign(job.preview);
            return;
          }
        }
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const file = form.querySelector('input[type="file"]');
        if (file && (!file.files || !file.files.length)) { form.reportValidity(); return; }
        errBox.hidden = true; stepsEl.innerHTML = "";
        t0 = Date.now(); busy(true); stageEl.textContent = "Uploading the PDF";
        let res, data = null;
        try {
          res = await fetch(form.action, {
            method: "POST", body: new FormData(form), credentials: "same-origin",
            headers: { "X-Requested-With": "fetch", Accept: "application/json" },
          });
          data = await readJson(res);
        } catch (err) {
          return fail("The upload did not reach the server. Nothing was saved: check the connection and try again.");
        }
        if (!data) {
          if (res.status === 413) return fail("That file is too large (limit 20 MB).");
          if (res.status === 400) return fail("This page expired (you were signed out, or it was open a long time). Reload it, sign in if asked, and read the statement again.");
          return fail(`The server could not take the upload (HTTP ${res.status}). Nothing was saved: try again in a minute.`);
        }
        if (!data.ok) return fail(data.message || "Could not start reading the statement.");
        try { sessionStorage.setItem(JOB_KEY, JSON.stringify({ poll: data.poll, at: t0, page: here, index })); } catch (err) { /* private mode */ }
        poll(data.poll);
      });

      let saved = null;
      try { saved = JSON.parse(sessionStorage.getItem(JOB_KEY) || "null"); } catch (e) { saved = null; }
      if (saved && saved.page === here && saved.index === index && Date.now() - saved.at < 3600 * 1000) {
        t0 = saved.at; busy(true); stageEl.textContent = "Still reading…";
        poll(saved.poll);
      }
    });
  }

  function folds() {
    const all = document.querySelectorAll("details[data-fold]");
    const fromHash = () => {
      if (!location.hash) return;
      let target = null;
      try { target = document.querySelector("details[data-fold]" + location.hash); } catch (e) { return; }
      if (target) { target.open = true; target.scrollIntoView({ block: "start" }); }
    };
    all.forEach((d) => {
      const key = "pt_fold_" + d.dataset.fold;
      let saved = null;
      try { saved = localStorage.getItem(key); } catch (e) { saved = null; }
      if (saved === "1") d.open = true;   // never closed here: the server may have opened it for a reason
      const summary = d.querySelector(":scope > summary");
      if (summary) {   // only the viewer's own click is remembered, not an open made by a link
        summary.addEventListener("click", () => window.setTimeout(() => {
          try { localStorage.setItem(key, d.open ? "1" : "0"); } catch (e) { /* private mode */ }
        }, 0));
      }
    });
    if (all.length) { fromHash(); window.addEventListener("hashchange", fromHash); }
  }

  function fundPage() {
    const root = document.querySelector("[data-fund]");
    if (!root) return;
    const tabs = Array.from(root.querySelectorAll('[role="tab"][data-tab]'));
    const listOf = (t) => t.closest('[role="tablist"]') || root;
    const groupOf = (t) => tabs.filter((x) => listOf(x) === listOf(t));
    const setAddress = (edit) => {
      try {
        const u = new URL(window.location.href);
        edit(u.searchParams, u);
        window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
      } catch (e) { /* an old browser keeps the address as it was */ }
    };
    const select = (tab, focus) => {
      groupOf(tab).forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      const param = listOf(tab).dataset.param || "tab";
      setAddress((q) => q.set(param, tab.dataset.tab));   // a reload keeps the tab
      root.querySelectorAll('input[data-tab-input][name="' + param + '"]').forEach((i) => { i.value = tab.dataset.tab; });
    };
    const tabFor = (key) => tabs.find((t) => t.dataset.tab === key);
    tabs.forEach((t) => {
      t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
      t.addEventListener("click", (e) => { e.preventDefault(); select(t, false); });
      t.addEventListener("keydown", (e) => {
        const group = groupOf(t), i = group.indexOf(t), last = group.length - 1;
        const j = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
        if (j === undefined) return;
        e.preventDefault();
        select(group[j], true);
      });
    });
    const reveal = (table) => {
      if (!table) return;
      table.querySelectorAll("tr[data-clip]").forEach((r) => { r.hidden = false; r.removeAttribute("data-clip"); });
      const more = root.querySelector('[data-show-all="' + table.id + '"]');
      if (more && more.closest(".ft-more")) more.closest(".ft-more").remove();
    };
    root.querySelectorAll("[data-show-all]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      reveal(document.getElementById(a.dataset.showAll));
    }));
    root.querySelectorAll("table").forEach((t) => {
      if (t.tHead && t.querySelector("tr[data-clip]")) t.tHead.addEventListener("click", () => reveal(t), true);
    });
    root.addEventListener("change", (e) => {
      const bar = e.target.closest && e.target.closest("[data-table-filters]");
      if (bar) reveal(document.getElementById(bar.dataset.tableFilters));
    }, true);
    root.querySelectorAll("[data-tab-link]").forEach((a) => a.addEventListener("click", (e) => {
      const t = tabFor(a.dataset.tabLink);
      if (!t) return;
      e.preventDefault();
      select(t, true);
      t.scrollIntoView({ block: "nearest" });
    }));

    const dialogs = Array.from(root.querySelectorAll("dialog[data-drawer-dialog]"));
    const canModal = typeof HTMLDialogElement === "function" && dialogs.length && typeof dialogs[0].showModal === "function";
    const open = (d, opener) => {
      if (!canModal) return false;
      dialogs.forEach((o) => { if (o !== d && o.open) o.close(); });
      const heading = d.querySelector("[data-drawer-heading]");
      if (heading) {
        heading.dataset.plain = heading.dataset.plain || heading.textContent;
        heading.textContent = (opener && opener.dataset.drawerTitle) || heading.dataset.plain;
      }
      const type = opener && opener.dataset.txn ? d.querySelector('select[name="txn_type"]') : null;
      if (type) { type.value = opener.dataset.txn; type.dispatchEvent(new Event("change", { bubbles: true })); }
      if (d.open) d.close();   // opened by the server without a backdrop: open it again as a modal
      d.showModal();
      return true;
    };
    dialogs.forEach((d) => {
      d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
      d.addEventListener("close", () => setAddress((q, u) => {
        ["txn", "open", "dup"].forEach((k) => q.delete(k));
        if (u.hash === "#" + d.id) u.hash = "";
      }));
    });
    root.querySelectorAll("[data-drawer]").forEach((a) => a.addEventListener("click", (e) => {
      const d = document.getElementById(a.dataset.drawer);
      if (!d || !d.matches("dialog[data-drawer-dialog]")) return;
      const menu = a.closest("details");
      if (menu) menu.open = false;
      if (open(d, a)) e.preventDefault();
    }));
    const fromHash = () => {
      const id = decodeURIComponent((window.location.hash || "").slice(1));
      if (!id || id === "fund-detail") return;
      const el = document.getElementById(id);
      if (el && el.matches("dialog[data-drawer-dialog]")) { if (!el.matches(":modal")) open(el, null); return; }
      const t = tabFor(id) || (el && el.closest('[role="tabpanel"]') && tabs.find((x) => x.getAttribute("aria-controls") === el.closest('[role="tabpanel"]').id));
      if (t) { select(t, false); (el || t).scrollIntoView({ block: "nearest" }); }
    };
    const preset = dialogs.find((d) => d.open);
    if (preset) open(preset, null);
    else fromHash();
    window.addEventListener("hashchange", fromHash);
  }

  function checkAll() {   // a header checkbox ticks every row checkbox of its class (Review page bulk confirm)
    document.querySelectorAll("input[data-check-all]").forEach((box) => {
      box.addEventListener("change", () => {
        document.querySelectorAll("input." + box.dataset.checkAll).forEach((b) => { b.checked = box.checked; });
      });
    });
  }

  function expanders() {
    document.querySelectorAll("tr[data-expand]").forEach((row) => {
      const detail = document.getElementById(row.dataset.expand);
      if (!detail) return;
      const set = (open) => { detail.hidden = !open; row.setAttribute("aria-expanded", String(open)); };
      row.addEventListener("click", (e) => { if (!e.target.closest("a, button, select, input")) set(detail.hidden); });
      row.addEventListener("keydown", (e) => {
        if (e.target === row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); set(detail.hidden); }
      });
      const fromHash = () => { if (location.hash === "#" + detail.id) set(true); };
      window.addEventListener("hashchange", fromHash);
      fromHash();
    });
  }

  function autoSubmit() {
    document.querySelectorAll("select[data-autosubmit]").forEach((s) => {
      s.addEventListener("change", () => s.form.submit());
    });
  }

  function printButtons() {   // a report prints, or saves as PDF from the print dialog
    document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => window.print()));
  }

  function chartDownloads() {
    document.querySelectorAll("canvas[data-chart]").forEach((canvas) => {
      const box = canvas.parentElement;
      if (!box || box.querySelector(".chart-dl")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chart-dl no-print";
      btn.title = "Download this chart (PNG)";
      btn.setAttribute("aria-label", "Download " + (canvas.getAttribute("aria-label") || "chart") + " as PNG");
      btn.textContent = "⇩";
      btn.addEventListener("click", () => {
        const out = document.createElement("canvas");
        out.width = canvas.width;
        out.height = canvas.height;
        const ctx = out.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(canvas, 0, 0);
        const a = document.createElement("a");
        a.href = out.toDataURL("image/png");
        a.download = (canvas.getAttribute("aria-label") || "chart").replace(/[^a-z0-9]+/gi, "_").toLowerCase() + ".png";
        a.click();
      });
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      box.appendChild(btn);
    });
  }

  function entityNew() {
    const sel = document.getElementById("entity_id");
    const box = document.getElementById("new-entity-box");
    if (!sel || !box) return;
    const sync = () => { box.hidden = sel.value !== "new"; };
    sel.addEventListener("change", sync);
    sync();
    const bench = document.getElementById("benchmark");
    const custom = document.getElementById("benchmark-custom-box");
    if (bench && custom) {
      const s2 = () => { custom.hidden = bench.value !== "custom"; };
      bench.addEventListener("change", s2);
      s2();
    }
  }

  function setField(id, value, force) {
    const el = document.getElementById(id);
    if (el && value && (force || !el.value)) el.value = value;
  }

  function setAuto(id, value) {
    const el = document.getElementById(id);
    if (!el || (el.value && el.dataset.auto !== "1")) return;
    el.value = value || "";
    if (value) el.dataset.auto = "1"; else delete el.dataset.auto;
  }

  function trackTyping() {
    ["asset_class", "market_cap", "style", "management", "fund_manager"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) ["input", "change"].forEach((ev) => el.addEventListener(ev, () => { delete el.dataset.auto; }));
    });
  }

  function applyClassification(hints) {
    const form = document.getElementById("holding-form");
    const c = (hints && hints.classification) || {};
    if (form && form.dataset.new === "1" && c.asset_class) setField("asset_class", c.asset_class, true);
    setAuto("market_cap", c.market_cap); setAuto("style", c.style); setAuto("management", c.management);
    const auto = document.getElementById("benchmark-auto");
    if (auto && hints) {
      auto.textContent = hints.benchmark_auto ? `Auto benchmark: ${hints.benchmark_auto} (${hints.benchmark_why})`
        : (hints.benchmark_why ? `No automatic benchmark: ${hints.benchmark_why}` : "");
    }
  }

  async function fillManagers(code) {
    const field = document.getElementById("fund_manager");
    if (!field || !code || (field.value && field.dataset.auto !== "1")) return;
    setAuto("fund_manager", "");
    field.placeholder = "looking up the fund managers…";
    try {
      const res = await fetch("/api/fund-info?code=" + encodeURIComponent(code), { credentials: "same-origin" });
      const data = res.ok ? await res.json() : { error: "HTTP " + res.status };
      if (document.getElementById("code").value !== code) return;   // another fund was picked meanwhile
      setAuto("fund_manager", data.fund_manager || "");
      field.placeholder = data.fund_manager ? "comma separated" : `not found (${data.error || "no managers listed"}); type them`;
    } catch (e) {
      field.placeholder = "lookup failed; type them";
    }
  }

  function isinLookup() {
    const input = document.getElementById("isin");
    const out = document.getElementById("isin-results");
    const hint = document.getElementById("isin-hint");
    if (!input || !out || !hint) return;
    let timer = null;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      out.classList.remove("open"); out.innerHTML = ""; hint.classList.remove("neg");
      const isin = input.value.trim().toUpperCase();
      if (isin.length !== 12) return;
      timer = setTimeout(async () => {
        const res = await fetch("/api/isin-lookup?isin=" + encodeURIComponent(isin), { credentials: "same-origin" });
        if (!res.ok) return;
        const data = await res.json();
        if (input.value.trim().toUpperCase() !== isin) return;   // the field changed while we asked
        out.innerHTML = "";
        const held = (data.held || []).length ? ` Already on: ${data.held.map((h) => h.name).join(", ")}.` : "";
        if (!data.valid) { hint.textContent = "Not a valid ISIN: the check digit does not match. Check it against the statement."; hint.classList.add("neg"); return; }
        if (!data.matches.length) {
          hint.textContent = (data.registry_ready
            ? "Valid ISIN. Not an AMFI fund and not in the latest NSE / BSE files, so it stays valued by hand."
            : "Valid ISIN, not an AMFI fund. The NSE / BSE list is not loaded yet (it loads with the next price refresh), so a listing could not be checked.") + held;
          return;
        }
        hint.textContent = "Valid ISIN. Pick where to price it from:" + held;
        data.matches.forEach((m) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = `${m.feed} · ${m.code} · ${m.name} · ${m.price ?? "—"} (${m.as_of ?? "—"})`;
          b.addEventListener("click", () => {
            setField("feed", m.feed, true); setField("code", m.code, true); setField("name", m.name);
            applyClassification(m);
            if (m.feed === "AMFI") fillManagers(m.code);
            out.classList.remove("open");
          });
          out.appendChild(b);
        });
        out.classList.add("open");
      }, 250);
    });
  }

  function useInstrument(it) {
    setField("name", it.name, true); setField("code", it.code, true); setField("feed", it.feed, true);
    const isin = document.getElementById("isin");
    if (isin) isin.value = it.isin || "";   // never the previous pick's ISIN (setField keeps a field when given nothing)
    if (it.feed === "AMFI") { applyClassification(it); fillManagers(it.code); }
    planCheck();
  }

  function listResults(out, items, empty) {
    out.innerHTML = "";
    if (!items.length) {
      const p = document.createElement("div");
      p.className = "muted search-empty";
      p.textContent = empty;
      out.appendChild(p);
    }
    items.forEach((it) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `${it.name}  ·  ${it.feed} ${it.code}  ·  ISIN ${it.isin || "none"}  ·  ${it.price ?? "—"} (${it.as_of ?? "—"})`;
      b.addEventListener("click", () => { useInstrument(it); out.classList.remove("open"); });
      out.appendChild(b);
    });
    out.classList.add("open");
  }

  function amfiSearch() {
    const input = document.getElementById("amfi-q");
    const out = document.getElementById("amfi-results");
    if (!input || !out) return;
    const api = input.dataset.search === "security" ? "/api/security-search?q=" : "/api/amfi-search?q=";
    let timer = null;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 3) { out.classList.remove("open"); out.innerHTML = ""; return; }
      timer = setTimeout(async () => {
        const res = await fetch(api + encodeURIComponent(q), { credentials: "same-origin" });
        if (!res.ok) return;
        const items = (await res.json()).map((it) => Object.assign({ feed: "AMFI", price: it.nav, as_of: it.nav_date }, it));
        if (input.value.trim() !== q) return;
        listResults(out, items, "No match. The fund list and the NSE / BSE registry load with the first price refresh.");
      }, 250);
    });
  }

  function nameLookup() {
    const name = document.getElementById("name"), out = document.getElementById("name-results"), hint = document.getElementById("name-hint");
    const form = document.getElementById("holding-form");
    if (!name || !out || !hint || !form || form.dataset.new !== "1") return;
    name.addEventListener("change", async () => {
      const code = document.getElementById("code"), isin = document.getElementById("isin");
      const q = name.value.trim();
      if (q.length < 4 || (code && code.value) || (isin && isin.value)) return;
      const res = await fetch("/api/security-search?q=" + encodeURIComponent(q), { credentials: "same-origin" });
      if (!res.ok) return;
      const items = (await res.json()).slice(0, 6);
      hint.textContent = items.length ? "Found with an ISIN: pick the one you hold to fill its code, ISIN and price feed." :
        "No fund or listed security by this name: type the ISIN from the statement (or NONE if it has none).";
      if (items.length) listResults(out, items, ""); else out.classList.remove("open");
    });
  }

  let planTimer = null;
  function planCheck() {
    const box = document.getElementById("plan-check");
    if (!box) return;
    clearTimeout(planTimer);
    planTimer = setTimeout(async () => {
      const v = (id) => ((document.getElementById(id) || {}).value || "").trim();
      if (v("feed") !== "AMFI" || !v("code") || !v("initial_date") || !(parseFloat(v("initial_units")) > 0) || !(parseFloat(v("initial_amount")) > 0)) {
        box.hidden = true;
        return;
      }
      const q = new URLSearchParams({ code: v("code"), date: v("initial_date"), units: v("initial_units"), amount: v("initial_amount") });
      box.hidden = false; box.className = "plan-check mt-sm"; box.textContent = "Checking the price against the fund's NAV that day…";
      const res = await fetch("/api/plan-check?" + q.toString(), { credentials: "same-origin" });
      const r = res.ok ? await res.json() : { checked: false };
      if (!r.checked) { box.hidden = true; return; }
      box.innerHTML = "";
      const p = document.createElement("div");
      const pct = (x) => (x * 100 >= 0 ? "+" : "") + (x * 100).toFixed(1) + "%";
      if (r.ok) {
        box.className = "plan-check ok mt-sm";
        p.textContent = `₹${r.price} a unit is ${r.name}'s NAV that day (${r.nav}). The plan is right.`;
        box.appendChild(p);
        return;
      }
      box.className = "plan-check mt-sm";
      if (r.other) {
        p.textContent = `₹${r.price} a unit is the NAV of ${r.other.name} that day (${r.other.nav}), not of ${r.name} (${r.nav}, ${pct(r.gap)}). Which plan was it bought in?`;
        box.appendChild(p);
        const acts = document.createElement("div");
        acts.className = "actions";
        const use = document.createElement("button");
        use.type = "button"; use.className = "btn sm primary"; use.textContent = "It was " + r.other.name;
        use.addEventListener("click", () => useInstrument({ feed: "AMFI", code: r.other.code, name: r.other.name, isin: r.other.isin, category: r.other.category }));
        const keep = document.createElement("button");
        keep.type = "button"; keep.className = "btn sm"; keep.textContent = "Keep " + r.name;
        keep.addEventListener("click", () => { box.hidden = true; });
        acts.appendChild(use); acts.appendChild(keep);
        box.appendChild(acts);
      } else {
        p.textContent = `₹${r.price} a unit is ${pct(r.gap)} from ${r.name}'s NAV that day (${r.nav}). Check the date, units and amount, or the plan.`;
        box.appendChild(p);
      }
    }, 500);
  }

  function planWatch() {
    ["feed", "code", "initial_date", "initial_units", "initial_amount"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", planCheck);
    });
  }

  function filterCellText(td) {
    if (!td) return "";
    const clone = td.cloneNode(true);
    clone.querySelectorAll(".sub, .acts, button, input, select, .caret, .pt-badge, .gl").forEach((e) => e.remove());
    return clone.textContent.replace(/\s+/g, " ").trim();
  }

  function headerLabel(th) {
    const clone = th.cloneNode(true);
    clone.querySelectorAll("button, input, select, .pt-toggle").forEach((e) => e.remove());
    return clone.textContent.replace(/\s+/g, " ").trim().replace(/\s*[↕↑↓]\s*$/, "") || ("Col " + ((th.cellIndex || 0) + 1));
  }

  function iterDataRows(table, fn) {
    const expandHeads = table.querySelectorAll("tr[data-expand]");
    if (expandHeads.length) {
      expandHeads.forEach((head) => {
        const body = document.getElementById(head.dataset.expand);
        if (!body) return;
        Array.from(body.rows).forEach((r) => fn(r, head));
      });
      return;
    }
    Array.from(table.tBodies).forEach((body) => {
      Array.from(body.rows).forEach((r) => {
        if (r.classList.contains("grp") || r.dataset.expand) return;
        if (r.querySelector("td[colspan]") && r.cells.length === 1) return;
        fn(r, null);
      });
    });
  }

  function rowMatchesFilter(r, key, want) {
    if (!want) return true;
    if (key === "sub") {
      const sub = r.cells[0] && r.cells[0].querySelector(".sub");
      const hay = ((sub && sub.textContent) || "") + " · " + filterCellText(r.cells[0]);
      return hay.split("·").some((p) => p.trim() === want);
    }
    const idx = +key;
    let got = filterCellText(r.cells[idx]);
    if (!got || got === "—" || got === "-" || got === "–") got = "(blank)";
    const clipped = got.length > 64 ? got.slice(0, 61) + "…" : got;
    return clipped === want;
  }

  function columnFilterMeta(table) {
    const heads = Array.from(table.tHead.querySelectorAll("th"));
    const cols = heads.map((th, idx) => {
      if (th.dataset.nofilter !== undefined) return null;
      if (th.querySelector("input[type=checkbox]")) return null;
      const label = headerLabel(th);
      if (!label) return null;
      const values = new Map(); // display → count
      let nonempty = 0;
      iterDataRows(table, (r) => {
        let raw = filterCellText(r.cells[idx]);
        if (!raw || raw === "—" || raw === "-" || raw === "–") raw = "(blank)";
        nonempty += 1;
        const key = raw.length > 64 ? raw.slice(0, 61) + "…" : raw;
        values.set(key, (values.get(key) || 0) + 1);
      });
      if (nonempty < 1) return null;
      const uniq = values.size;
      if (uniq < 2) return null; // constant column — nothing to filter
      const options = Array.from(values.keys()).sort((a, b) => {
        if (a === "(blank)") return 1;
        if (b === "(blank)") return -1;
        return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      });
      return { key: String(idx), idx, label, options, uniq };
    }).filter(Boolean);

    const subCounts = new Map();
    iterDataRows(table, (r) => {
      const sub = r.cells[0] && r.cells[0].querySelector(".sub");
      if (!sub) return;
      sub.textContent.split("·").forEach((p) => {
        const t = p.trim();
        if (!t || t.length > 42) return;
        subCounts.set(t, (subCounts.get(t) || 0) + 1);
      });
    });
    const subOpts = Array.from(subCounts.entries())
      .filter(([, n]) => n >= 1)
      .map(([k]) => k)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    if (subOpts.length >= 2) {
      cols.push({ key: "sub", idx: -1, label: "Entity / tag", options: subOpts, uniq: subOpts.length });
    }

    return cols.sort((a, b) => (a.idx < 0 ? 999 : a.idx) - (b.idx < 0 ? 999 : b.idx));
  }

  function applyColumnFilters(table, selected) {
    const active = Object.keys(selected).filter((k) => selected[k]);
    let shown = 0, total = 0;
    const expandHeads = table.querySelectorAll("tr[data-expand]");
    if (expandHeads.length) {
      expandHeads.forEach((head) => {
        const body = document.getElementById(head.dataset.expand);
        if (!body) return;
        let any = false;
        Array.from(body.rows).forEach((r) => {
          total += 1;
          const hit = active.every((k) => rowMatchesFilter(r, k, selected[k]));
          r.hidden = !hit;
          if (hit) { any = true; shown += 1; }
        });
        const headBody = head.closest("tbody");
        if (headBody) headBody.hidden = !!(active.length && !any);
        body.hidden = !active.length ? head.getAttribute("aria-expanded") !== "true" : !any;
        if (active.length && any) {
          body.hidden = false;
          head.setAttribute("aria-expanded", "true");
        }
      });
      return { shown, total, active: active.length };
    }
    Array.from(table.tBodies).forEach((body) => {
      Array.from(body.rows).forEach((r) => {
        if (r.classList.contains("grp") || r.dataset.expand) return;
        if (r.querySelector("td[colspan]") && r.cells.length === 1) return;
        total += 1;
        const hit = active.every((k) => rowMatchesFilter(r, k, selected[k]));
        r.hidden = !hit;
        if (hit) shown += 1;
      });
      let pendingGrp = null, anyMember = false, sawMember = false;
      Array.from(body.rows).forEach((r) => {
        if (r.classList.contains("grp")) {
          if (pendingGrp && sawMember) pendingGrp.hidden = !!(active.length && !anyMember);
          pendingGrp = r;
          anyMember = false;
          sawMember = false;
          return;
        }
        if (pendingGrp) {
          sawMember = true;
          if (!r.hidden) anyMember = true;
        }
      });
      if (pendingGrp && sawMember) pendingGrp.hidden = !!(active.length && !anyMember);
    });
    return { shown, total, active: active.length };
  }

  function retireClientSearchBoxes(tableId) {
    document.querySelectorAll('input[data-filter-table="' + tableId + '"]').forEach((input) => {
      if (input.name && input.form && (input.form.getAttribute("method") || "get").toLowerCase() === "get") return;
      const wrap = input.closest(".table-tools, .v2-filters");
      if (wrap && wrap.querySelectorAll("input, select, button").length <= 2) wrap.remove();
      else { input.hidden = true; input.setAttribute("aria-hidden", "true"); }
    });
  }

  function mountColumnFilters(table) {
    if (table.dataset.filterReady === "1") return;
    const meta = columnFilterMeta(table);
    if (!meta.length) return;
    table.dataset.filterReady = "1";
    const id = ensureTableId(table);
    retireClientSearchBoxes(id);

    const bar = document.createElement("div");
    bar.className = "table-filters no-print";
    bar.setAttribute("data-table-filters", id);
    bar.innerHTML = '<div class="table-filters-label">Filters</div><div class="table-filters-controls"></div>'
      + '<button type="button" class="btn sm table-filters-clear" hidden>Clear</button>'
      + '<span class="table-filters-count" data-filter-count hidden></span>';
    const controls = bar.querySelector(".table-filters-controls");
    const clearBtn = bar.querySelector(".table-filters-clear");
    const countEl = bar.querySelector("[data-filter-count]");
    const selected = {};

    meta.forEach((col) => {
      const field = document.createElement("label");
      field.className = "table-filter-field";
      const lab = document.createElement("span");
      lab.className = "table-filter-lab";
      lab.textContent = col.label;
      const sel = document.createElement("select");
      sel.setAttribute("aria-label", "Filter by " + col.label);
      sel.dataset.col = col.key;
      const all = document.createElement("option");
      all.value = "";
      all.textContent = "All";
      sel.appendChild(all);
      col.options.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        sel.appendChild(o);
      });
      field.appendChild(lab);
      field.appendChild(sel);
      controls.appendChild(field);
      sel.addEventListener("change", () => {
        selected[col.key] = sel.value;
        run();
      });
    });

    function run() {
      const { shown, total, active } = applyColumnFilters(table, selected);
      const on = active > 0;
      clearBtn.hidden = !on;
      if (on) {
        countEl.hidden = false;
        countEl.textContent = shown + " of " + total;
      } else {
        countEl.hidden = true;
      }
      bar.classList.toggle("is-active", on);
    }

    clearBtn.addEventListener("click", () => {
      Object.keys(selected).forEach((k) => { delete selected[k]; });
      bar.querySelectorAll("select").forEach((s) => { s.value = ""; });
      run();
    });

    const wrap = table.closest(".v2-table-wrap, .table-wrap");
    const head = wrap && wrap.parentElement && wrap.parentElement.querySelector(".v2-card-head");
    if (head && !head.querySelector("[data-table-filters]")) {
      const slot = document.createElement("div");
      slot.className = "table-filters-slot";
      slot.appendChild(bar);
      head.appendChild(slot);
    } else if (wrap && wrap.parentElement) {
      wrap.parentElement.insertBefore(bar, wrap);
    } else {
      table.parentElement.insertBefore(bar, table);
    }
  }

  function enhanceTableFilters() {
    document.querySelectorAll("table.data, table.v2t").forEach((table) => {
      if (table.dataset.nofilter !== undefined || !table.tHead) return;   // a table without a header row (statement preview)
      if (isEditorTable(table)) return;
      if (dataRowCount(table) < 3) return;
      mountColumnFilters(table);
    });
  }

  function tableFilter() {
    enhanceTableFilters();
  }

  function snapAmount(units, price, unitsText) {
    const raw = units * price;
    const decimals = ((String(unitsText).split(".")[1]) || "").length;
    if (decimals < 3) return raw;
    const tol = 0.5 * Math.pow(10, -decimals) * price + 0.005;
    for (const step of [1, 0.5, 0.25, 0.05]) {
      const r = Math.round(raw / step) * step;
      if (Math.abs(r - raw) <= tol) return r;
    }
    return raw;
  }

  function txnHelper() {
    const units = document.getElementById("txn-units"), price = document.getElementById("txn-price"), amount = document.getElementById("txn-amount");
    if (units && price && amount) {
      const hint = amount.parentElement.querySelector(".hint");
      const hintText = hint ? hint.textContent : "";
      const calc = () => {
        const u = parseFloat(units.value), p = parseFloat(price.value);
        if (isNaN(u) || isNaN(p) || amount.dataset.touched) return;
        const raw = u * p, snapped = snapAmount(u, p, units.value);
        amount.value = snapped.toFixed(2);
        if (hint) {
          hint.textContent = Math.abs(snapped - raw) >= 0.005
            ? `units × price = ${raw.toFixed(2)}; ${snapped.toFixed(2)} used (the units are rounded on the statement). Type the statement's amount if it differs.`
            : hintText;
        }
      };
      units.addEventListener("input", calc);
      price.addEventListener("input", calc);
      amount.addEventListener("input", () => { amount.dataset.touched = "1"; if (hint) hint.textContent = hintText; });
    }
    document.querySelectorAll("form").forEach((form) => {
      const type = form.querySelector('[name="txn_type"]'), charges = form.querySelector('[name="charges"]');
      if (!type || !charges || type.tagName !== "SELECT") return;
      const label = charges.id ? form.querySelector(`label[for="${charges.id}"]`) : null;
      if (!label) return;
      let hint = charges.parentElement.querySelector(".hint");
      if (!hint) {
        hint = document.createElement("span"); hint.className = "hint"; charges.insertAdjacentElement("afterend", hint);
      }
      const plain = { label: label.textContent, hint: hint.textContent };
      const sync = () => {
        const payout = type.value === "INCOME" || type.value === "DIST";
        label.textContent = payout ? "TDS withheld (₹)" : plain.label;
        hint.textContent = payout ? "tax deducted at source; the Amount is the gross payout before TDS" : plain.hint;
      };
      type.addEventListener("change", sync);
      sync();
    });
  }

  function sessionWatch() {
    const meta = document.querySelector('meta[name="pt-session"]');
    if (!meta || !window.fetch) return;
    let banner = null, ended = false, lastToken = (document.querySelector('meta[name="csrf-token"]') || {}).content || "";
    const hide = () => { if (banner) { banner.remove(); banner = null; } };
    const show = (cls, text, actions) => {
      hide();
      banner = document.createElement("div");
      banner.className = "session-banner " + cls;
      banner.setAttribute("role", "alert");
      const p = document.createElement("span"); p.textContent = text; banner.appendChild(p);
      const acts = document.createElement("div"); acts.className = "actions";
      actions.forEach((a) => acts.appendChild(a)); banner.appendChild(acts);
      document.body.appendChild(banner);
    };
    const button = (text, cls, onClick) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn sm " + cls; b.textContent = text;
      b.addEventListener("click", onClick); return b;
    };
    const signInLink = () => {
      const a = document.createElement("a"); a.className = "btn sm primary"; a.href = "/login"; a.target = "_blank";
      a.rel = "noopener"; a.textContent = "Sign in (new tab)"; return a;
    };
    const refreshTokens = (token) => {
      if (!token || token === lastToken) return;
      document.querySelectorAll('input[name="csrf_token"]').forEach((i) => { i.value = token; });
      const m = document.querySelector('meta[name="csrf-token"]'); if (m) m.content = token;
      lastToken = token;
    };
    const endedText = (reason) => "You were signed out" + (reason ? " " + reason : "") + ". What you typed on this "
      + "page is kept: sign in again in a new tab, then come back here and save.";
    let lastCheck = 0;
    async function check(force) {
      if (!force && Date.now() - lastCheck < 5000) return;   // focus + visibilitychange arrive together
      lastCheck = Date.now();
      let s;
      try {
        const res = await fetch("/api/session", { credentials: "same-origin", headers: { Accept: "application/json" } });
        s = await readJson(res);
      } catch (e) { return; }
      if (!s) return;
      if (!s.signed_in) {
        ended = true;
        show("ended", endedText(s.reason), [signInLink(), button("Check again", "", check)]);
        return;
      }
      ended = false;
      refreshTokens(s.csrf);
      if (!s.remember && s.expires_in_s < 600) {
        const mins = Math.max(1, Math.round(s.expires_in_s / 60));
        show("", `You will be signed out in about ${mins} min (no activity for ${s.idle_hours} hours).`,
          [button("Stay signed in", "primary", extend), button("Dismiss", "", hide)]);
      } else {
        hide();
      }
    }
    async function extend() {
      try {
        const res = await fetch("/api/session/extend", { method: "POST", credentials: "same-origin",
          headers: { "X-CSRF-Token": lastToken, Accept: "application/json" } });
        if (res.ok) hide();
      } catch (e) { /* the next check reports it */ }
      check(true);
    }
    document.addEventListener("submit", (e) => {
      const f = e.target;
      if (!ended || !f || (f.getAttribute("method") || "get").toLowerCase() !== "post") return;
      e.preventDefault(); e.stopImmediatePropagation();
      check(true);
    }, true);
    window.setInterval(() => check(true), 60000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    window.addEventListener("focus", check);
  }

  function tips() {
    const els = document.querySelectorAll(".tip[title]");
    if (!els.length) return;
    const bubble = document.createElement("div");
    bubble.className = "tip-bubble";
    bubble.setAttribute("aria-hidden", "true");
    bubble.hidden = true;
    document.body.appendChild(bubble);
    let owner = null;
    const hide = () => { bubble.hidden = true; owner = null; };
    const place = () => {
      const r = owner.getBoundingClientRect(), b = bubble.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) { hide(); return; }   // scrolled out of sight
      const below = r.bottom + 6 + b.height <= window.innerHeight - 8;
      bubble.style.left = Math.max(8, Math.min(r.left, window.innerWidth - b.width - 8)) + "px";
      bubble.style.top = (below ? r.bottom + 6 : Math.max(8, r.top - 6 - b.height)) + "px";
    };
    const show = (el) => {
      owner = el;
      bubble.textContent = el.dataset.tip;
      bubble.hidden = false;
      place();
    };
    els.forEach((el) => {
      el.dataset.tip = el.getAttribute("title");
      el.removeAttribute("title");
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = " (" + el.dataset.tip + ")";
      el.appendChild(sr);
      el.addEventListener("mouseenter", () => show(el));
      el.addEventListener("mouseleave", () => { if (document.activeElement !== el) hide(); });
      el.addEventListener("focus", () => show(el));
      el.addEventListener("blur", hide);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
    const follow = () => { if (owner && !bubble.hidden) place(); };
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
  }

  function closableFlashes() {
    document.querySelectorAll("main .flash:not(.security-banner):not(.prices-note):not([data-statement-job-error])").forEach((f) => {
      const body = document.createElement("span");
      while (f.firstChild) body.appendChild(f.firstChild);
      const x = document.createElement("button");
      x.type = "button"; x.className = "x"; x.textContent = "×"; x.setAttribute("aria-label", "Close this message");
      x.addEventListener("click", () => f.remove());
      f.classList.add("closable");
      f.append(body, x);
    });
  }

  function bindAssistChat(opts) {
    const form = opts.form, log = opts.log, input = opts.input, status = opts.status, clearBtn = opts.clearBtn;
    const readyEl = opts.readyEl, providersEl = opts.providersEl, subEl = opts.subEl;
    if (!form || !log || !input) return;
    const history = [];
    const csrf = (form.querySelector('input[name="csrf_token"]') || {}).value || "";
    let activeKind = (readyEl && readyEl.dataset.providerKind) || "";

    function addMsg(role, text) {
      const el = document.createElement("div");
      el.className = "assist-msg " + role;
      el.textContent = text;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
    }

    function paintProvider(kind, label, model) {
      activeKind = kind || activeKind;
      if (readyEl) readyEl.dataset.providerKind = activeKind;
      if (providersEl) {
        providersEl.querySelectorAll(".assist-prov").forEach((b) => {
          b.classList.toggle("on", b.dataset.kind === activeKind);
        });
      }
      if (subEl && label) {
        subEl.textContent = label + (model ? " · " + model : "");
      }
    }

    async function switchProvider(kind) {
      if (!kind || kind === activeKind) return;
      if (status) status.textContent = "Switching…";
      if (providersEl) providersEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      try {
        const res = await fetch("/api/llm/provider", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
          body: JSON.stringify({ provider: kind }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          addMsg("err", data.error || ("Could not switch (" + res.status + ")"));
          if (status) status.textContent = "";
        } else {
          paintProvider(data.provider_kind || kind, data.provider_label, data.model);
          if (status) status.textContent = "Using " + (data.provider_label || kind);
          history.length = 0;
        }
      } catch (e) {
        addMsg("err", "Network error switching provider.");
        if (status) status.textContent = "";
      } finally {
        if (providersEl) providersEl.querySelectorAll("button").forEach((b) => { b.disabled = false; });
      }
    }

    if (providersEl) {
      providersEl.addEventListener("click", (ev) => {
        const btn = ev.target.closest(".assist-prov");
        if (btn && btn.dataset.kind) switchProvider(btn.dataset.kind);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        history.length = 0;
        log.querySelectorAll(".assist-msg.user, .assist-msg.bot:not(:first-child), .assist-msg.err").forEach((n) => n.remove());
        if (status) status.textContent = "";
        input.focus();
      });
    }

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (readyEl && readyEl.dataset.ready !== "1") return;
      const message = input.value.trim();
      if (!message) return;
      addMsg("user", message);
      input.value = "";
      if (status) status.textContent = "Thinking…";
      form.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      if (providersEl) providersEl.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      try {
        const res = await fetch("/api/llm/chat", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
          body: JSON.stringify({ message, history, page: location.pathname, provider: activeKind || undefined }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          addMsg("err", data.error || ("Request failed (" + res.status + ")"));
          if (status) status.textContent = "";
        } else {
          addMsg("bot", data.reply || "");
          history.push({ role: "user", content: message });
          history.push({ role: "assistant", content: data.reply || "" });
          if (status) status.textContent = (data.provider || "") + (data.model ? " · " + data.model : "");
          if (data.provider_kind) paintProvider(data.provider_kind, data.provider, data.model);
        }
      } catch (e) {
        addMsg("err", "Network error talking to Assist.");
        if (status) status.textContent = "";
      } finally {
        const on = !readyEl || readyEl.dataset.ready === "1";
        form.querySelectorAll("button").forEach((b) => { b.disabled = !on; });
        if (providersEl) providersEl.querySelectorAll("button").forEach((b) => { b.disabled = !on; });
        input.focus();
      }
    });
  }

  function assistDesk() {
    const desk = document.getElementById("assist-desk");
    if (!desk) return;
    bindAssistChat({
      readyEl: desk,
      form: document.getElementById("assist-form"),
      log: document.getElementById("assist-log"),
      input: document.getElementById("assist-input"),
      status: document.getElementById("assist-status"),
      clearBtn: document.getElementById("assist-clear"),
      providersEl: document.getElementById("assist-providers"),
      subEl: document.getElementById("assist-sub"),
    });
  }

  function assistFab() {
    const root = document.getElementById("assist-fab");
    if (!root) return;
    const openBtn = document.getElementById("assist-fab-open");
    const closeBtn = document.getElementById("assist-fab-close");
    const panel = document.getElementById("assist-fab-panel");
    if (!openBtn || !panel) return;

    function setOpen(on) {
      panel.hidden = !on;
      openBtn.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) {
        const input = document.getElementById("assist-fab-input");
        if (input) input.focus();
      }
    }

    openBtn.addEventListener("click", () => setOpen(panel.hidden));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !panel.hidden) setOpen(false);
    });

    bindAssistChat({
      readyEl: root,
      form: document.getElementById("assist-fab-form"),
      log: document.getElementById("assist-fab-log"),
      input: document.getElementById("assist-fab-input"),
      status: document.getElementById("assist-fab-status"),
      clearBtn: document.getElementById("assist-fab-clear"),
      providersEl: document.getElementById("assist-fab-providers"),
      subEl: document.getElementById("assist-fab-sub"),
    });
  }

  function cloudPresetForm() {
    const sel = document.querySelector("[data-cloud-preset]");
    if (!sel) return;
    const form = sel.closest("form");
    const url = form && form.querySelector("[data-cloud-url]");
    const model = form && form.querySelector("#cloud-model");
    const hint = form && form.querySelector("[data-cloud-hint]");
    const apply = () => {
      const opt = sel.options[sel.selectedIndex];
      if (!opt) return;
      if (url && opt.dataset.url) url.value = opt.dataset.url;
      if (model && opt.dataset.model) model.value = opt.dataset.model;
      if (hint && opt.dataset.hint) hint.textContent = opt.dataset.hint;
    };
    sel.addEventListener("change", apply);
  }


  function vsBenchWindows() {
    const root = document.querySelector("[data-vsbench-windows]");
    const canvas = document.querySelector("canvas[data-chart='vsbench']");
    if (!root || !canvas || !canvas._vsBenchFull || !canvas._vsBenchChart) return;
    const full = canvas._vsBenchFull;
    const chart = canvas._vsBenchChart;

    function slice(win) {
      const labels = full.labels || [];
      if (!labels.length) return full;
      if (win === "all") return full;
      const end = labels[labels.length - 1];
      const endDate = new Date(end + "T00:00:00");
      const years = win === "1y" ? 1 : 3;
      const start = new Date(endDate);
      start.setFullYear(start.getFullYear() - years);
      const startIso = start.toISOString().slice(0, 10);
      let i = 0;
      while (i < labels.length && labels[i] < startIso) i += 1;
      if (i >= labels.length - 1) i = Math.max(0, labels.length - 2);
      const p0 = full.portfolio[i];
      const b0 = full.bench[i];
      if (!p0 || !b0) {
        return {
          labels: labels.slice(i),
          portfolio: full.portfolio.slice(i),
          bench: full.bench.slice(i),
          label: full.label,
        };
      }
      return {
        labels: labels.slice(i),
        portfolio: full.portfolio.slice(i).map((v) => v == null ? null : Math.round(v / p0 * 10000) / 100),
        bench: full.bench.slice(i).map((v) => v == null ? null : Math.round(v / b0 * 10000) / 100),
        label: full.label,
      };
    }

    function apply(win) {
      const data = slice(win);
      chart.data.labels = data.labels;
      chart.data.datasets[0].data = data.portfolio;
      chart.data.datasets[1].data = data.bench;
      chart.data.datasets[1].label = data.label || "Benchmark";
      chart.update();
      root.querySelectorAll("button[data-vs]").forEach((b) => b.classList.toggle("on", b.dataset.vs === win));
    }

    root.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-vs]");
      if (!btn) return;
      apply(btn.dataset.vs);
    });
  }

  function deskSearch() {
    const form = document.querySelector("[data-desk-search]");
    const input = form && form.querySelector("[data-desk-search-input]");
    const panel = form && form.querySelector(".desk-search-results");
    if (!form || !input || !panel) return;

    let timer = null;
    let items = []; // {el, href}
    let active = -1;
    let seq = 0;

    const close = () => {
      panel.hidden = true;
      panel.innerHTML = "";
      form.classList.remove("is-open");
      input.setAttribute("aria-expanded", "false");
      items = [];
      active = -1;
    };

    const setActive = (i) => {
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach((it, idx) => it.el.classList.toggle("is-active", idx === active));
      items[active].el.scrollIntoView({ block: "nearest" });
    };

    const go = (href) => {
      if (!href) return;
      window.location.href = href;
    };

    const render = (data, q) => {
      panel.innerHTML = "";
      items = [];
      active = -1;
      const holdings = data.holdings || [];
      const entities = data.entities || [];
      if (!holdings.length && !entities.length) {
        const empty = document.createElement("div");
        empty.className = "desk-search-empty";
        empty.textContent = q.length < 2
          ? "Type at least 2 characters — name, ISIN, code or entity."
          : "No holding matches. Try an ISIN, ticker, or part of the fund name.";
        panel.appendChild(empty);
      } else {
        if (holdings.length) {
          const g = document.createElement("div");
          g.className = "desk-search-group";
          g.textContent = "Holdings";
          panel.appendChild(g);
          holdings.forEach((h) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "desk-search-item";
            b.setAttribute("role", "option");
            const meta = [h.entity, h.asset_class, h.isin || h.code].filter(Boolean).join(" · ");
            const closed = h.open ? "" : " · closed";
            b.innerHTML = `<span class="ds-name"></span><span class="ds-meta"></span><span class="ds-value"></span>`;
            const nameEl = b.querySelector(".ds-name");
            nameEl.textContent = h.name;
            if (h.match) {
              const badge = document.createElement("span");
              badge.className = "ds-badge";
              badge.textContent = h.match;
              nameEl.appendChild(badge);
            }
            b.querySelector(".ds-meta").textContent = meta + closed;
            b.querySelector(".ds-value").textContent = inrCompact(h.value);
            b.addEventListener("click", () => go(h.href));
            panel.appendChild(b);
            items.push({ el: b, href: h.href });
          });
        }
        if (entities.length) {
          const g = document.createElement("div");
          g.className = "desk-search-group";
          g.textContent = "Entities";
          panel.appendChild(g);
          entities.forEach((e) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "desk-search-item ds-entity";
            b.setAttribute("role", "option");
            b.innerHTML = `<span class="ds-name"></span><span class="ds-meta">Open in Holdings explorer</span>`;
            b.querySelector(".ds-name").textContent = e.name;
            b.addEventListener("click", () => go(e.href));
            panel.appendChild(b);
            items.push({ el: b, href: e.href });
          });
        }
      }
      if (data.explorer && data.explorer.count > (holdings.length || 0)) {
        const more = document.createElement("div");
        more.className = "desk-search-more";
        const a = document.createElement("a");
        a.href = data.explorer.href;
        a.textContent = data.explorer.label;
        more.appendChild(a);
        panel.appendChild(more);
      }
      panel.hidden = false;
      form.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
      if (items.length) setActive(0);
    };

    const fetchQ = (q) => {
      const my = ++seq;
      fetch("/api/holding-search?q=" + encodeURIComponent(q), { credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data || my !== seq || input.value.trim() !== q) return;
          render(data, q);
        })
        .catch(() => {});
    };

    input.addEventListener("input", () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { close(); return; }
      timer = setTimeout(() => fetchQ(q), 160);
    });

    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        close();
        input.blur();
        return;
      }
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (!items.length && input.value.trim().length >= 2) fetchQ(input.value.trim());
        else if (items.length) setActive(active + 1);
        return;
      }
      if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (items.length) setActive(active - 1);
        return;
      }
      if (ev.key === "Enter" && items.length && active >= 0 && !ev.metaKey && !ev.ctrlKey) {
        ev.preventDefault();
        go(items[active].href);
      }
    });

    input.addEventListener("focus", () => {
      const q = input.value.trim();
      if (q.length >= 2) fetchQ(q);
    });

    document.addEventListener("click", (ev) => {
      if (!form.contains(ev.target)) close();
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const t = ev.target;
      const tag = (t && t.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      ev.preventDefault();
      input.focus();
      input.select();
    });
  }

  function aiSetupLogins() {
    const root = document.querySelector("[data-ai-setup]");
    if (!root) return;
    const csrf = (document.querySelector('meta[name="csrf-token"]') || {}).content
      || (document.querySelector('input[name="csrf_token"]') || {}).value || "";

    function paintClaude(login) {
      const card = root.querySelector("[data-claude-card]");
      if (!card || !login) return;
      const st = login.status || "not_connected";
      card.setAttribute("data-status", st);
      const pill = card.querySelector("[data-claude-pill]");
      const map = {
        connected: ["Connected", "ok"], pending: ["Waiting for code", "warn"],
        verifying: ["Checking code", "warn"], starting: ["Starting…", "warn"],
        expired: ["Link expired", "bad"], error: ["Sign-in failed", "bad"],
        not_installed: ["CLI missing", "bad"], revoked: ["Auth revoked", "bad"],
      };
      const p = map[st];
      if (pill && p) { pill.className = "pill " + p[1]; pill.textContent = p[0]; }
      const detail = card.querySelector("[data-claude-detail]");
      if (detail && login.detail) detail.textContent = login.detail;
      const box = card.querySelector("[data-claude-link]");
      const link = card.querySelector("[data-claude-url]");
      const url = /^https:\/\//.test(login.url || "") ? login.url : "";
      if (box) box.hidden = !(st === "pending" && url);
      if (link && url) { link.href = url; link.textContent = url; }
      const btn = card.querySelector("[data-claude-btn]");
      if (btn) btn.textContent = (st === "pending" || st === "expired" || st === "error")
        ? "Start a new Claude sign-in" : "Connect Claude (1-click sign-in)";
      return st === "pending" || st === "starting" || st === "verifying";
    }

    function paintCursor(login) {
      const card = root.querySelector("[data-cursor-card]");
      if (!card || !login) return;
      const st = login.status || "not_connected";
      card.setAttribute("data-status", st);
      const pill = card.querySelector("[data-cursor-pill]");
      const map = {
        connected: ["Connected", "ok"], pending: ["Waiting for approve", "warn"],
        error: ["Sign-in failed", "bad"], not_installed: ["CLI missing", "bad"],
        not_connected: ["Not signed in", "warn"],
      };
      const p = map[st];
      if (pill && p) { pill.className = "pill " + p[1]; pill.textContent = p[0]; }
      const detail = card.querySelector("[data-cursor-detail]");
      if (detail && login.detail) detail.textContent = login.detail;
      const box = card.querySelector("[data-cursor-link]");
      const link = card.querySelector("[data-cursor-url]");
      const url = /^https:\/\//.test(login.url || "") ? login.url : "";
      if (box) box.hidden = !(st === "pending" && url);
      if (link && url) { link.href = url; link.textContent = url; }
      return st === "pending";
    }

    let timer = null;
    function poll() {
      const cUrl = root.getAttribute("data-claude-login-status");
      const uUrl = root.getAttribute("data-cursor-login-status");
      const jobs = [];
      if (cUrl) {
        jobs.push(fetch(cUrl, { credentials: "same-origin", headers: csrf ? { "X-CSRF-Token": csrf } : {} })
          .then((r) => r.ok ? r.json() : null)
          .then((d) => d && d.login ? paintClaude(d.login) : false)
          .catch(() => false));
      }
      if (uUrl) {
        jobs.push(fetch(uUrl, { credentials: "same-origin", headers: csrf ? { "X-CSRF-Token": csrf } : {} })
          .then((r) => r.ok ? r.json() : null)
          .then((d) => d && d.login ? paintCursor(d.login) : false)
          .catch(() => false));
      }
      Promise.all(jobs).then((flags) => {
        if (flags.some(Boolean)) timer = setTimeout(poll, 4000);
      });
    }

    const cSt = (root.querySelector("[data-claude-card]") || {}).getAttribute?.("data-status");
    const uSt = (root.querySelector("[data-cursor-card]") || {}).getAttribute?.("data-status");
    if (cSt === "pending" || cSt === "starting" || cSt === "verifying" || uSt === "pending") {
      timer = setTimeout(poll, 800);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    [bars, sortable, confirms, submitGuard, uploadProgress, statementJobs, sessionWatch, folds, fundPage, checkAll, expanders, autoSubmit,
      printButtons, chartDownloads, entityNew, trackTyping, amfiSearch, isinLookup, tableFilter, txnHelper, renderCharts,
      rowLinks, expandAll, groupFilter, nameLookup, planWatch, ticker, menus, siteMenu, closableFlashes, tips,
      assistDesk, assistFab, cloudPresetForm, deskSearch, vsBenchWindows, aiSetupLogins].forEach((part) => {
      try { part(); } catch (e) { if (window.console) console.error("app.js " + part.name + ":", e); }
    });
  });
})();
