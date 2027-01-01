(function () {
  "use strict";

  const PALETTE = ["#1f4fd1", "#0f8a5f", "#e09400", "#7c4dff", "#c2362f", "#0aa2c0", "#8a6d3b", "#d6336c", "#5c7cfa", "#20c997", "#868e96", "#495057"];
  const V2_PALETTE = ["#4b6639", "#9bb87f", "#26331d", "#d9a441", "#6f8fb8", "#c96f4a", "#b9cfa5", "#7a6a9e", "#a3aaa1", "#3f8f8a"];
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
      data: { labels: data.labels, datasets: [{ data: data.values, backgroundColor: data.colors || (v2 ? V2_PALETTE : PALETTE), borderWidth: 2, borderColor: "#fff" }] },
      options: baseOptions(Object.assign({
        cutout: v2 ? "70%" : "64%",
        plugins: {
          legend: v2 ? { display: false } : { position: (opts && opts.legendPos) || "right", labels: { boxWidth: 10, font: { size: 11.5 }, color: "#4a5a70" } },
          tooltip: { callbacks: { label: (c) => (opts && opts.pct) ? ` ${c.label}: ${c.raw.toFixed(1)}%` : ` ${c.label}: ${inrCompact(c.raw)} (${(c.raw / total * 100).toFixed(1)}%)` } },
        },
      }, linkClick(data))),
    });
  }

  function hbar(canvas, data, opts) {
    return new Chart(canvas, {
      type: "bar",
      data: { labels: data.labels, datasets: [{ data: data.values, backgroundColor: "#1f4fd1", borderRadius: 4, barThickness: 14 }] },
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

  function stripes(color) {
    const c = document.createElement("canvas");
    c.width = 8; c.height = 8;
    const x = c.getContext("2d");
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, 8, 8);
    x.strokeStyle = color; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, 8); x.lineTo(8, 0); x.moveTo(-2, 2); x.lineTo(2, -2); x.moveTo(6, 10); x.lineTo(10, 6); x.stroke();
    return x.createPattern(c, "repeat");
  }

  function yearBars(canvas, data, pct) {
    const fmt = (v) => (v === null || v === undefined) ? "no data" : pct ? v.toFixed(1) + "%" : PRIVATE ? "₹ •••" : "₹" + v.toFixed(2) + " Cr";
    const sets = [{ label: "Mine", data: data.mine, backgroundColor: "#0556f3", borderRadius: 3, maxBarThickness: 34, stack: "m" }];
    if (data.catchup) sets.push({ label: "First statement values", data: data.catchup, backgroundColor: stripes("#ee7fac"), borderColor: "#ee7fac", borderWidth: 1, maxBarThickness: 34, stack: "m" });
    sets.push({ label: data.benchLabel || "Benchmark", data: data.bench, backgroundColor: "#9aa9bc", borderRadius: 3, maxBarThickness: 34, stack: "b" });
    return new Chart(canvas, {
      type: "bar",
      data: { labels: data.labels, datasets: sets },
      options: baseOptions(Object.assign({
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.raw)}` } } },
        scales: { x: { stacked: true, grid: { display: false }, ticks: { font: { size: 11.5 } } },
                  y: { stacked: true, grid: { color: "#eef1f5" }, ticks: { callback: (v) => pct ? v + "%" : PRIVATE ? "" : v + " Cr", font: { size: 11 } } } },
      }, linkClick(data))),
    });
  }

  function yearStack(canvas, data) {
    if (!data.sets || data.privacy) return;
    const sets = data.sets.map((s) => ({ type: "bar", label: s.label, data: s.data, backgroundColor: s.color, stack: "g", maxBarThickness: 46, rate: s.rate }));
    if (data.catchup) sets.push({ type: "bar", label: "First statement values", data: data.catchup, backgroundColor: stripes("#ee7fac"), borderColor: "#ee7fac", borderWidth: 1, stack: "g", maxBarThickness: 46 });
    sets.push({ type: "line", label: "Total", data: data.total, stack: "total", showLine: false, pointStyle: "rectRot", pointRadius: 6, pointHoverRadius: 7,
                backgroundColor: "#111827", borderColor: "#ffffff", borderWidth: 1.5, order: -1 });
    return new Chart(canvas, {
      data: { labels: data.labels, datasets: sets },
      options: baseOptions(Object.assign({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 }, color: "#4a5a70" } },
          tooltip: { filter: (c) => c.raw !== 0 && c.raw !== null, callbacks: {
            label: (c) => ` ${c.dataset.label}: ₹${(c.raw || 0).toFixed(2)} Cr` + (c.dataset.rate && c.dataset.rate[c.dataIndex] != null ? ` (${c.dataset.rate[c.dataIndex].toFixed(1)}%)` : ""),
          } },
        },
        scales: { x: { stacked: true, grid: { display: false } },
                  y: { stacked: true, grid: { color: "#eef1f5" }, ticks: { callback: (v) => v + " Cr", font: { size: 11 } } } },
      }, linkClick(data))),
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
          label: s.label, data: s.data, borderColor: s.color || PALETTE[i], backgroundColor: s.fill ? (s.fillColor || "rgba(31,79,209,0.08)") : "transparent",
          fill: !!s.fill, borderWidth: s.width || 2, pointRadius: s.point != null ? s.point : (labels.length > 40 ? 0 : 2.5), tension: 0.25, spanGaps: true,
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
      data: { labels: labels, datasets: sets.map((s, i) => ({ label: s.label, data: s.data, backgroundColor: s.color || PALETTE[i], borderRadius: 4 })) },
      options: baseOptions({
        plugins: { tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${c.raw === null ? "—" : c.raw + "%"}` } } },
        scales: { x: { grid: { display: false } }, y: { grid: { color: "#eef1f5" }, ticks: { callback: (v) => v + "%" } } },
      }),
    });
  }

  function projectionChart(cv, data) {
    const ys = data.years || [];
    if (!ys.length) return;
    const now = new Date().getFullYear();
    const mark = (ctx) => (ctx.dataIndex === 10 || ctx.dataIndex === 20 ? 4 : 0);
    const sets = [{ label: "As held", data: data.held, borderColor: "#1f4fd1", backgroundColor: "rgba(31,79,209,0.07)",
      fill: true, borderWidth: 2.5, pointRadius: mark, pointHoverRadius: 5, tension: 0.2 }];
    if (data.target) sets.push({ label: "At the target mix", data: data.target, borderColor: "#e09400", backgroundColor: "transparent",
      borderWidth: 2, borderDash: [6, 4], pointRadius: mark, pointHoverRadius: 5, tension: 0.2 });
    return new Chart(cv, {
      type: "line",
      data: { labels: ys.map((y) => String(now + y)), datasets: sets },
      options: baseOptions({
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: sets.length > 1, labels: { boxWidth: 10, boxHeight: 10, font: { size: 11.5 }, color: "#4a5a70" } },
          tooltip: { callbacks: {
            title: (items) => items.length ? items[0].label + (items[0].dataIndex ? " · in " + items[0].dataIndex + " year" + (items[0].dataIndex === 1 ? "" : "s") : " · today") : "",
            label: (c) => ` ${c.dataset.label}: ${inrCompact(c.raw)}`,
          } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, autoSkip: false, maxRotation: 0, callback: function (v, i) { return i % 5 === 0 ? this.getLabelForValue(v) : ""; } } },
          y: { grid: { color: "#eef1f5" }, ticks: { callback: (v) => inrCompact(v), font: { size: 11 }, maxTicksLimit: 6 } },
        },
      }),
    });
  }

  function renderCharts(root) {
    if (typeof Chart === "undefined") return;
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    const d = readJSON("chart-data");
    (root || document).querySelectorAll("canvas[data-chart]").forEach((cv) => {
      const kind = cv.dataset.chart;
      const src = cv.dataset.src;
      let data = null;
      if (cv.dataset.series !== undefined) {   // a chart that carries its own numbers (one an autosave answer swaps in)
        try { data = JSON.parse(cv.dataset.series); } catch (e) { data = null; }
      } else if (d) {
        data = src ? src.split(".").reduce((o, k) => (o ? o[k] : null), d) : d;
      }
      if (!data) return;
      if (kind === "projection") { projectionChart(cv, data); return; }
      if (kind === "doughnut") doughnut(cv, data, { pct: cv.dataset.pct === "1", legendPos: cv.dataset.legendPos });
      else if (kind === "v2donut") doughnut(cv, data, { v2: true });
      else if (kind === "pbars") periodBars(cv, data);
      else if (kind === "yybars") yearBars(cv, data, cv.dataset.pct === "1");
      else if (kind === "yystack") yearStack(cv, data);
      else if (kind === "hbar") hbar(cv, data, { pct: cv.dataset.pct === "1" });
      else if (kind === "networth") {
        if (!data.labels.length) return;
        const v2 = cv.dataset.theme === "v2";
        cv._full = data;   // growthChart() redraws the Overview's copy for a range
        cv._chart = lines(cv, data.labels, [
          { label: "Net worth", data: data.values, fill: true, color: v2 ? "#4b6639" : "#1f4fd1", fillColor: v2 ? "rgba(75,102,57,0.10)" : null },
          { label: "Invested", data: data.invested, color: v2 ? "#a3aaa1" : "#7a889b", dash: [5, 4], width: 1.5 },
        ], { legend: cv.dataset.legend !== "0" });
      } else if (kind === "growth" && cv.dataset.alt === "1") {
        if (!data.labels.length) return;
        const ownTotal = data.own_total || data.own || [];
        let lastOwn = -1;
        ownTotal.forEach((v, i) => { if (v !== null && v !== undefined) lastOwn = i; });
        lines(cv, data.labels, [
          { label: "This fund: value + paid out", data: ownTotal, color: "#1f4fd1", width: 2.5,
            point: (ctx) => (ctx.dataIndex === lastOwn ? 6 : 0) },
          { label: "Same money in " + (cv.dataset.benchLabel || "the benchmark") + ", payouts counted", data: data.bench_total || data.bench, color: "#e09400" },
          { label: "Called so far", data: data.invested, color: "#7a889b", dash: [5, 4], width: 1.5 },
          { label: "Paid out so far", data: data.paid, color: "#12865a", dash: [2, 3], width: 1.5 },
        ]);
      } else if (kind === "growth") {
        if (!data.labels.length) return;
        const hasOwn = (data.own || []).some((v) => v !== null && v !== undefined);
        lines(cv, data.labels, [
          ...(hasOwn ? [{ label: "This holding", data: data.own, color: "#1f4fd1" }] : []),
          { label: cv.dataset.benchLabel || "Benchmark", data: data.bench, color: "#e09400" },
          { label: "Invested", data: data.invested, color: "#7a889b", dash: [5, 4], width: 1.5 },
        ]);
      } else if (kind === "nps-acct") {
        if (!data.labels || !data.labels.length) return;
        lines(cv, data.labels, [
          { label: "Whole account", data: data.own, color: "#1f4fd1" },
          { label: "Same money in each scheme's benchmark", data: data.bench, color: "#e09400" },
          { label: "Money put in", data: data.invested, color: "#7a889b", dash: [5, 4], width: 1.5 },
        ]);
      } else if (kind === "vsbench") {
        if (!data.labels || !data.labels.length) return;
        cv._vsBenchFull = data;
        cv._vsBenchChart = lines(cv, data.labels, [
          { label: "Portfolio", data: data.portfolio, color: "#0556f3", fill: true, fillColor: "rgba(5,86,243,0.08)" },
          { label: data.label || "Benchmark", data: data.bench, color: "#7a8fa8", dash: [5, 4], width: 1.75 },
        ], { legend: cv.dataset.legend !== "0" });
        const vsOpts = cv._vsBenchChart.options;
        vsOpts.scales.y.ticks.callback = (v) => Number(v).toFixed(0);
        vsOpts.plugins.tooltip.callbacks.label = (c) => ` ${c.dataset.label}: ${Number(c.raw).toFixed(1)}`;
        cv._vsBenchChart.update();
      } else if (kind === "wi-alloc") {
        if (!data.labels || !data.labels.length) return;
        const sets = [
          { label: "Before", data: data.before, color: "#b8c6e6" },
          { label: "After", data: data.after, color: "#1f4fd1" },
        ];
        if (data.target.some((v) => v !== null)) sets.push({ label: "Target", data: data.target, color: "#e09400" });
        groupedBars(cv, data.labels, sets);
      } else if (kind === "allocation") {
        groupedBars(cv, data.labels, [
          { label: "Actual", data: data.actual, color: "#1f4fd1" },
          { label: "Target", data: data.target, color: "#b8c6e6" },
        ]);
      }
    });
  }

  function bars() {
    document.querySelectorAll(".bar > span[data-w]").forEach((s) => {
      const w = Math.max(0, Math.min(100, parseFloat(s.dataset.w) || 0));
      s.style.width = w + "%";
    });
    document.querySelectorAll(".ab-track > span").forEach((s) => {
      const clamp = (v) => Math.max(0, Math.min(100, parseFloat(v) || 0)) + "%";
      if (s.dataset.w !== undefined) s.style.width = clamp(s.dataset.w);
      if (s.dataset.l !== undefined) s.style.left = clamp(s.dataset.l);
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
      heads.forEach((th, pos) => {
        if (th.dataset.nosort !== undefined) return;
        const idx = th.dataset.col !== undefined ? parseInt(th.dataset.col, 10) : pos;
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
      else if (saved === "0" && d.dataset.foldDefault === "open") d.open = false;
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
    document.querySelectorAll("input[type=checkbox][data-autosubmit-box]").forEach((b) => {
      b.addEventListener("change", () => b.form.submit());
    });
  }

  function printButtons() {   // a report prints, or saves as PDF from the print dialog
    document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => window.print()));
    document.querySelectorAll("[data-yy-switch]").forEach((sw) => {
      const box = sw.closest("[data-yy]");
      sw.querySelectorAll("[data-yy-show]").forEach((b) => b.addEventListener("click", () => {
        if (box) box.dataset.on = b.dataset.yyShow;
        sw.querySelectorAll("[data-yy-show]").forEach((x) => x.classList.toggle("on", x === b));
      }));
    });
    document.querySelectorAll(".yy-dot[data-colour], .sw[data-colour]").forEach((d) => { d.style.background = d.dataset.colour; });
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
    clone.querySelectorAll(".sub").forEach((e) => e.prepend(" "));   // "Amt." + "invested" → "Amt. invested"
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

  const BLANK = "(blank)";
  const GAINISH = /gain|p&l|p\/l|return|xirr|alpha|change|drift|cagr|today|profit|loss|vs /i;
  const MONEYISH = /₹|value|invested|amount|cost|commit|called|paid|pending|gain|income|tax|fee|charges|net worth/i;
  const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

  function blankish(t) { return !t || t === "—" || t === "-" || t === "–"; }

  function parseCellNumber(text) {
    let t = String(text || "").replace(/[▲▼↑↓\s]/g, "").replace(/[−–]/g, "-");
    if (!t || t === "-") return null;
    let neg = false;
    if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
    if (t.charAt(0) === "+") t = t.slice(1);
    if (t.charAt(0) === "-") { neg = !neg; t = t.slice(1); }
    t = t.replace(/^(₹|Rs\.?|INR)/i, "");
    if (t.charAt(0) === "-") { neg = !neg; t = t.slice(1); }
    const m = t.match(/^([0-9][0-9,]*(?:\.[0-9]+)?|\.[0-9]+)(Cr|crore|L|lakh|lac|K|%|x|×)?$/i);
    if (!m) return null;
    let n = parseFloat(m[1].replace(/,/g, ""));
    const unit = (m[2] || "").toLowerCase();
    if (unit === "cr" || unit === "crore") n *= 1e7;
    else if (unit === "l" || unit === "lakh" || unit === "lac") n *= 1e5;
    else if (unit === "k") n *= 1e3;
    return Number.isFinite(n) ? (neg ? -n : n) : null;
  }

  function parseCellDate(text) {
    const t = String(text || "").trim();
    let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = t.match(/^(\d{1,2})[ \-/]([A-Za-z]{3})[A-Za-z]*[ \-/,]*(\d{4})$/);
    if (m && MONTHS[m[2].toLowerCase()] !== undefined) return new Date(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
    return null;
  }

  function clipText(t) { return t.length > 64 ? t.slice(0, 61) + "…" : t; }

  function attrValue(r, attr) {
    const v = (r.getAttribute("data-f-" + attr) || "").trim();
    return blankish(v) ? BLANK : v;
  }

  function rowAttrFilters(table) {
    return String(table.dataset.filters || "").split(",").map((part) => {
      const i = part.indexOf(":");
      const attr = (i < 0 ? part : part.slice(0, i)).trim();
      return attr ? { attr, label: (i < 0 ? attr : part.slice(i + 1)).trim() || attr } : null;
    }).filter(Boolean);
  }

  function columnFilterMeta(table) {
    const out = [];
    let rows = 0;
    iterDataRows(table, () => { rows += 1; });

    rowAttrFilters(table).forEach(({ attr, label }) => {
      const counts = new Map();
      iterDataRows(table, (r) => {
        const v = attrValue(r, attr);
        counts.set(v, (counts.get(v) || 0) + 1);
      });
      if (counts.size < 2) return;
      const options = Array.from(counts.keys()).sort((a, b) => (a === BLANK) - (b === BLANK)
        || a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }))
        .map((v) => ({ value: v, label: v + " (" + counts.get(v) + ")" }));
      out.push({ key: "a:" + attr, kind: "attr", attr, label, options, order: 1 });
    });

    let findDone = table.dataset.nofind !== undefined;
    const heads = Array.from(table.tHead.querySelectorAll("th"));
    heads.forEach((th, idx) => {
      if (th.dataset.nofilter !== undefined || th.querySelector("input[type=checkbox]")) return;
      const label = th.dataset.filterLabel || headerLabel(th);
      if (!label) return;
      const texts = [];
      iterDataRows(table, (r) => { texts.push(filterCellText(r.cells[idx])); });
      const filled = texts.filter((t) => !blankish(t));
      if (filled.length < 2) return;
      const nums = filled.map(parseCellNumber).filter((n) => n !== null);
      const dates = filled.map(parseCellDate).filter(Boolean);
      if (nums.length >= Math.max(2, filled.length * 0.5)) {
        const options = numberOptions(label, filled, nums);
        if (options.length) out.push({ key: "c:" + idx, kind: "number", idx, label, options, order: 4 });
        return;
      }
      if (dates.length >= Math.max(2, filled.length * 0.8)) {
        const options = dateOptions(dates);
        if (options.length) out.push({ key: "c:" + idx, kind: "date", idx, label, options, order: 5 });
        return;
      }
      const counts = new Map();
      texts.forEach((t) => {
        const k = blankish(t) ? BLANK : clipText(t);
        counts.set(k, (counts.get(k) || 0) + 1);
      });
      if (counts.size < 2) return;
      if (counts.size > 15 || counts.size > Math.max(2, texts.length * 0.7)) {
        if (!findDone) {
          findDone = true;
          out.push({ key: "f:" + idx, kind: "find", idx, label: th.dataset.findLabel || ("Find " + label.toLowerCase()), order: 0 });
        }
        return;
      }
      const options = Array.from(counts.keys()).sort((a, b) => (a === BLANK) - (b === BLANK)
        || a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
        .map((v) => ({ value: v, label: v }));
      out.push({ key: "c:" + idx, kind: "text", idx, label, options, order: 2 });
    });

    return out.sort((a, b) => a.order - b.order || (a.idx || 0) - (b.idx || 0));
  }

  function numberOptions(label, filled, nums) {
    const n = nums.length, opts = [];
    const gainish = GAINISH.test(label);
    const money = MONEYISH.test(label) || filled.filter((t) => t.indexOf("₹") >= 0).length >= filled.length * 0.5;
    const top = n >= 25 ? 10 : 5;
    if (n > top + 2) {
      opts.push({ value: "top:" + top, label: (gainish ? "Top " + top + " gainers" : "Largest " + top) });
      opts.push({ value: "bottom:" + top, label: (gainish ? "Top " + top + " losers" : "Smallest " + top) });
    }
    const pos = nums.filter((x) => x > 0).length, neg = nums.filter((x) => x < 0).length;
    if (pos && neg) {
      opts.push({ value: "pos", label: (gainish ? "Gainers" : "Above zero") + " (" + pos + ")" });
      opts.push({ value: "neg", label: (gainish ? "Losers" : "Below zero") + " (" + neg + ")" });
    }
    if (money && !neg) {
      const bands = [[1e7, Infinity, "₹1 Cr and above"], [1e6, 1e7, "₹10 L – ₹1 Cr"], [1e5, 1e6, "₹1 L – ₹10 L"],
        [-Infinity, 1e5, "Below ₹1 L"]];
      const used = bands.map(([lo, hi, lab]) => ({ lo, hi, lab, c: nums.filter((x) => x >= lo && x < hi).length }))
        .filter((b) => b.c > 0);
      if (used.length >= 2) used.forEach((b) => opts.push({ value: "band:" + b.lo + ":" + b.hi, label: b.lab + " (" + b.c + ")" }));
    }
    return opts;
  }

  function dateOptions(dates) {
    const opts = [];
    const now = new Date(), day = 86400000;
    const recent30 = dates.filter((x) => x <= now && now - x <= 30 * day).length;
    const recent365 = dates.filter((x) => x <= now && now - x <= 365 * day).length;
    if (recent30 && recent30 < dates.length) opts.push({ value: "days:30", label: "Last 30 days (" + recent30 + ")" });
    if (recent365 && recent365 < dates.length) opts.push({ value: "days:365", label: "Last 12 months (" + recent365 + ")" });
    const years = new Map();
    dates.forEach((d) => years.set(d.getFullYear(), (years.get(d.getFullYear()) || 0) + 1));
    if (years.size >= 2) {
      Array.from(years.keys()).sort((a, b) => b - a).forEach((y) => opts.push({ value: "year:" + y, label: y + " (" + years.get(y) + ")" }));
    } else {
      const months = new Map();
      dates.forEach((d) => {
        const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
        months.set(k, (months.get(k) || 0) + 1);
      });
      if (months.size >= 2) {
        Array.from(months.keys()).sort().reverse().slice(0, 12).forEach((k) => {
          const [y, mo] = k.split("-");
          const name = new Date(+y, +mo - 1, 1).toLocaleString("en-IN", { month: "short", year: "numeric" });
          opts.push({ value: "month:" + k, label: name + " (" + months.get(k) + ")" });
        });
      }
    }
    return opts;
  }

  function rowMatchesFilter(r, col, want) {
    if (!want) return true;
    if (col.kind === "attr") return attrValue(r, col.attr) === want;
    const cell = r.cells[col.idx];
    if (col.kind === "find") {
      const hay = ((cell && cell.textContent) || "").replace(/\s+/g, " ").toLowerCase();
      return want.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.indexOf(w) >= 0);
    }
    const text = filterCellText(cell);
    if (col.kind === "text") return (blankish(text) ? BLANK : clipText(text)) === want;
    if (col.kind === "date") {
      const d = parseCellDate(text);
      if (!d) return false;
      const [how, arg] = want.split(":");
      if (how === "days") return d <= new Date() && (new Date() - d) <= (+arg) * 86400000;
      if (how === "year") return d.getFullYear() === +arg;
      if (how === "month") return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") === arg;
      return true;
    }
    if (col.kind === "number") {
      if (/^(top|bottom):/.test(want)) return true;   // ranked after the other filters (applyColumnFilters)
      const x = parseCellNumber(text);
      if (x === null) return false;
      if (want === "pos") return x > 0;
      if (want === "neg") return x < 0;
      const m = want.match(/^band:([^:]+):(.+)$/);
      if (m) return x >= parseFloat(m[1]) && x < parseFloat(m[2]);
    }
    return true;
  }

  function applyColumnFilters(table, selected, meta) {
    const byKey = new Map((meta || []).map((c) => [c.key, c]));
    const active = Object.keys(selected).filter((k) => selected[k] && byKey.has(k));
    const rows = [];
    iterDataRows(table, (r) => rows.push(r));
    const pass = new Map(rows.map((r) => [r, active.every((k) => rowMatchesFilter(r, byKey.get(k), selected[k]))]));
    active.forEach((k) => {
      const m = String(selected[k]).match(/^(top|bottom):(\d+)$/);
      if (!m) return;
      const col = byKey.get(k), n = +m[2];
      const ranked = rows.filter((r) => pass.get(r))
        .map((r) => ({ r, x: parseCellNumber(filterCellText(r.cells[col.idx])) }))
        .filter((o) => o.x !== null)
        .sort((a, b) => (m[1] === "top" ? b.x - a.x : a.x - b.x));
      const keep = new Set(ranked.slice(0, n).map((o) => o.r));
      rows.forEach((r) => { if (!keep.has(r)) pass.set(r, false); });
    });
    let shown = 0;
    const total = rows.length;
    const expandHeads = table.querySelectorAll("tr[data-expand]");
    if (expandHeads.length) {
      expandHeads.forEach((head) => {
        const body = document.getElementById(head.dataset.expand);
        if (!body) return;
        let any = false;
        Array.from(body.rows).forEach((r) => {
          const hit = pass.get(r) !== false;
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
    } else {
      rows.forEach((r) => { r.hidden = !pass.get(r); if (!r.hidden) shown += 1; });
      Array.from(table.tBodies).forEach((body) => {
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
    }
    recomputeTotals(table, active.length > 0);
    return { shown, total, active: active.length };
  }

  function inrFull(v) {
    const r = Math.round(v);
    return (r < 0 ? "−" : "") + "₹" + Math.abs(r).toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function toneOf(v) { return v > 0 ? "pos" : (v < 0 ? "neg" : ""); }

  function gainHtml(amount, p) {
    let pt;
    if (p === null || !Number.isFinite(p)) pt = "—";
    else if (p > 0) pt = "▲ " + p.toFixed(2) + "%";
    else if (p < 0) pt = "▼ " + Math.abs(p).toFixed(2) + "%";
    else pt = p.toFixed(2) + "%";
    return '<span class="' + toneOf(amount) + '">' + inrFull(amount) + '</span><span class="gl ' + toneOf(p || 0) + '">' + pt + "</span>";
  }

  function recomputeTotals(table, active) {
    const cells = table.querySelectorAll("[data-sum], [data-sum-label]");
    if (!cells.length) return;
    const members = Array.from(table.querySelectorAll("tr[data-v-val]"));
    if (!members.length) return;   // privacy mode: no amounts on the rows, the totals stay as written
    const total = members.length;
    cells.forEach((cell) => {
      if (cell.dataset.sumHtml === undefined) cell.dataset.sumHtml = cell.innerHTML;
      if (!active) { cell.innerHTML = cell.dataset.sumHtml; return; }
      if (cell.dataset.sumLabel !== undefined && cell.dataset.sum === undefined) {
        cell.textContent = cell.dataset.sumLabel;
        return;
      }
      const grp = cell.closest("tr[data-expand]");
      const pool = grp ? Array.from((document.getElementById(grp.dataset.expand) || { rows: [] }).rows) : members;
      const rows = pool.filter((r) => !r.hidden && r.hasAttribute("data-v-val"));
      const key = cell.dataset.sum;
      if (key === "count") {
        const noun = cell.dataset.sumNoun || "row";
        const of = grp ? pool.length : total;
        cell.textContent = rows.length + " of " + of + " " + noun + (of === 1 ? "" : "s");
        return;
      }
      const attr = "data-v-" + key;
      const have = rows.filter((r) => r.hasAttribute(attr));
      const sum = have.reduce((s, r) => s + (parseFloat(r.getAttribute(attr)) || 0), 0);
      if (cell.dataset.sumFmt === "gain") {
        let base = 0;
        if (cell.dataset.sumBase === "prev") {
          have.forEach((r) => { base += (parseFloat(r.getAttribute("data-v-val")) || 0) - (parseFloat(r.getAttribute(attr)) || 0); });
        } else {
          rows.forEach((r) => { base += parseFloat(r.getAttribute("data-v-" + (cell.dataset.sumBase || "inv"))) || 0; });
        }
        cell.innerHTML = have.length ? gainHtml(sum, base > 0 ? sum / base * 100 : null) : '<span class="muted">—</span>';
        return;
      }
      cell.innerHTML = cell.dataset.sumFmt === "strong" ? "<strong>" + inrFull(sum) + "</strong>" : inrFull(sum);
    });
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
      + '<span class="table-filters-count" data-filter-count aria-live="polite" hidden></span>';
    const controls = bar.querySelector(".table-filters-controls");
    const clearBtn = bar.querySelector(".table-filters-clear");
    const countEl = bar.querySelector("[data-filter-count]");
    const selected = {};

    meta.forEach((col) => {
      const field = document.createElement("label");
      field.className = "table-filter-field" + (col.kind === "find" ? " is-find" : "");
      field.dataset.kind = col.kind;
      const lab = document.createElement("span");
      lab.className = "table-filter-lab";
      lab.textContent = col.label;
      field.appendChild(lab);
      if (col.kind === "find") {
        const inp = document.createElement("input");
        inp.type = "search";
        inp.placeholder = "Type to find…";
        inp.autocomplete = "off";
        inp.dataset.col = col.key;
        inp.setAttribute("aria-label", col.label);
        let t = null;
        inp.addEventListener("input", () => {
          clearTimeout(t);
          t = setTimeout(() => { selected[col.key] = inp.value.trim(); run(); }, 120);
        });
        field.appendChild(inp);
      } else {
        const sel = document.createElement("select");
        sel.setAttribute("aria-label", "Filter by " + col.label);
        sel.dataset.col = col.key;
        const all = document.createElement("option");
        all.value = "";
        all.textContent = "All";
        sel.appendChild(all);
        col.options.forEach((opt) => {
          const o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label;
          sel.appendChild(o);
        });
        sel.addEventListener("change", () => {
          selected[col.key] = sel.value;
          run();
        });
        field.appendChild(sel);
      }
      controls.appendChild(field);
    });

    function run() {
      const { shown, total, active } = applyColumnFilters(table, selected, meta);
      const on = active > 0;
      clearBtn.hidden = !on;
      countEl.hidden = !on;
      if (on) countEl.textContent = shown + " of " + total;
      bar.classList.toggle("is-active", on);
    }

    clearBtn.addEventListener("click", () => {
      Object.keys(selected).forEach((k) => { delete selected[k]; });
      bar.querySelectorAll("select, input").forEach((s) => { s.value = ""; });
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
      const typeHint = form.querySelector("[data-type-hint]");
      const TYPE_HINTS = {
        RETURN: "Capital the fund gave back that can be called again: it comes off Called and goes back to still-to-be-called. Not a sale. A principal repayment that is not called again is a Distribution.",
        TDS: "Units the fund cancelled to pay TDS (u/s 194LBB): give the units and the TDS amount. Counted as TDS paid, never as a sale.",
        EXPENSE: "An expense the fund recovered from you (Recovery of Expenses): lowers the income paid out. Enter it as a positive amount.",
      };
      const sync = () => {
        const v = type.value, payout = v === "INCOME" || v === "DIST";
        label.textContent = payout ? "TDS withheld (₹)" : v === "TDS" ? "TDS (₹)" : plain.label;
        hint.textContent = payout ? "tax deducted at source; the Amount is the gross payout before TDS (a TDS-only line: Amount = TDS)"
          : v === "TDS" ? "the same as the amount: all of it is the TDS paid (saved so)"
          : v === "RETURN" || v === "EXPENSE" ? "not used for this type" : plain.hint;
        if (typeHint) typeHint.textContent = TYPE_HINTS[v] || "";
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

  let bindTips = () => {};

  function tips() {
    const els = document.querySelectorAll(".tip[title]");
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
    const bind = (el) => {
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
    };
    els.forEach(bind);
    bindTips = (root) => {
      if (!root || !root.querySelectorAll) return;
      if (owner && !document.body.contains(owner)) hide();
      if (root.matches && root.matches(".tip[title]")) bind(root);
      root.querySelectorAll(".tip[title]").forEach(bind);
    };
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


  const GROWTH_STEPS = [1, 2, 3, 6, 12, 24, 36, 60, 120];   // months between date labels
  function growthAxes(chart, n, zero, all) {
    const want = n <= 15 ? 0 : n <= 40 ? 2 : all || n > 75 ? 4 : 3;
    const on = (s, step) => {
      if (!isoDay(s)) return false;
      const m = +s.slice(5, 7), y = +s.slice(0, 4);
      return step < 12 ? m % step === 0 : m === 1 && y % (step / 12) === 0;
    };
    let cache = { w: -1, step: 1 };
    const x = chart.options.scales.x;
    x.ticks.autoSkip = false;
    x.ticks.maxRotation = 0;
    x.ticks.maxTicksLimit = undefined;
    x.ticks.callback = function (v) {
      const w = this.chart.width;
      if (cache.w !== w) {
        const labels = this.chart.data.labels, most = Math.max(2, Math.floor(w / 46));
        let step = GROWTH_STEPS[GROWTH_STEPS.length - 1];
        for (let i = want; i < GROWTH_STEPS.length; i += 1) {
          if (labels.filter((s) => on(s, GROWTH_STEPS[i])).length <= most) { step = GROWTH_STEPS[i]; break; }
        }
        cache = { w: w, step: step };
      }
      const s = this.getLabelForValue(v);
      if (!on(s, cache.step)) return null;
      return cache.step < 12 ? MON[+s.slice(5, 7) - 1] + " " + s.slice(2, 4) : s.slice(0, 4);   // "Mar 24", "2024"
    };
    const y = chart.options.scales.y;
    y.beginAtZero = !!zero;
    y.min = zero ? 0 : undefined;
    y.grace = zero ? 0 : "5%";
    chart.data.datasets.forEach((d) => { d.pointRadius = n > 15 ? 0 : 2; });
  }

  function growthChart() {
    const root = document.querySelector("[data-growth]");
    if (!root) return;
    const nwCv = root.querySelector("canvas[data-chart='networth']");
    const vsCv = root.querySelector("canvas[data-chart='vsbench']");
    const nw = nwCv && nwCv._chart ? nwCv : null;
    const vs = vsCv && vsCv._vsBenchChart ? vsCv : null;
    if (!nw && !vs) return;
    const benches = (readJSON("chart-data") || {}).vsBenches || {};
    const state = { range: root.dataset.rangeOn || "all", vsb: root.dataset.vsbOn || "" };
    const open = root.dataset.open || null, end = root.dataset.end || null;
    const back = (iso, n) => {
      const d = new Date(iso + "T00:00:00Z"), m = d.getUTCMonth();
      d.setUTCFullYear(d.getUTCFullYear() - n);
      if (d.getUTCMonth() !== m) d.setUTCDate(0);   // 29 Feb, a year back: 28 Feb
      return d.toISOString().slice(0, 10);
    };
    const win = (labels, range) => {
      let a = 0, b = labels.length - 1;
      const from = range === "period" ? open : range === "all" ? null : back(labels[b], parseInt(range, 10));
      const to = range === "period" ? end : null;
      if (from) while (a < b && labels[a] < from) a += 1;
      if (to) while (b > 0 && labels[b] > to) b -= 1;
      const short = b - a < 2;
      if (short) a = Math.max(0, b - 2);
      return { a: a, b: b, short: short };
    };
    const seen = { worth: null, index: null };

    function drawWorth() {
      const f = nw._full, w = win(f.labels, state.range), ch = nw._chart;
      const cut = (arr) => (arr || []).slice(w.a, w.b + 1);
      ch.data.labels = cut(f.labels);
      ch.data.datasets[0].data = cut(f.values);
      ch.data.datasets[1].data = cut(f.invested);
      growthAxes(ch, w.b - w.a + 1, state.range === "all", state.range === "all");
      ch.stop();
      ch.update("none");
      const note = root.querySelector("[data-growth-est]");
      if (note && f.estimated) {
        const v = cut(f.values), e = cut(f.estimated), peak = Math.max(0, ...v), shares = [];
        v.forEach((x, i) => { if (x >= 0.05 * peak && x > 0 && e[i] > 0) shares.push(e[i] / x * 100); });
        const tv = v.reduce((s, x) => s + x, 0);
        note.hidden = !shares.length || tv <= 0;
        if (!note.hidden) {
          const p0 = (x) => (x < 0.5 ? 0 : x).toFixed(0) + "%";
          note.querySelector("[data-est-avg]").textContent = p0(e.reduce((s, x) => s + x, 0) / tv * 100);
          note.querySelector("[data-est-max]").textContent = p0(Math.max(...shares));
        }
      }
      seen.worth = { first: f.labels[w.a], last: f.labels[w.b], short: w.short };
    }

    function drawVs() {
      const f = benches[state.vsb] || vs._vsBenchFull, w = win(f.labels, state.range), ch = vs._vsBenchChart;
      const p0 = f.portfolio[w.a], b0 = f.bench[w.a];
      const rebase = (arr, z) => arr.slice(w.a, w.b + 1).map((v) => (v == null || !z ? v : Math.round(v / z * 10000) / 100));
      ch.data.labels = f.labels.slice(w.a, w.b + 1);
      ch.data.datasets[0].data = rebase(f.portfolio, p0);
      ch.data.datasets[1].data = rebase(f.bench, b0);
      ch.data.datasets[1].label = f.label || "Benchmark";
      growthAxes(ch, w.b - w.a + 1, false, state.range === "all");
      ch.stop();
      ch.update("none");
      root.querySelectorAll("[data-vs-name]").forEach((el) => { el.textContent = f.label || "Benchmark"; });
      const start = root.querySelector("[data-vs-start]");
      if (start) start.textContent = "time-weighted (money in and out taken out), both start at 100 on " + dayMonthYear(f.labels[w.a]);
      vsCv.setAttribute("aria-label", "Portfolio against " + (f.label || "the benchmark") + ", both at 100 on " + dayMonthYear(f.labels[w.a]));
      seen.index = { first: f.labels[w.a], last: f.labels[w.b], short: w.short };
    }

    function refresh() {
      const panel = document.getElementById("cpanel-index");
      const onVs = !!(panel && !panel.hidden);
      const shown = onVs ? vs && vs._vsBenchChart : nw && nw._chart;
      if (shown) shown.resize();
      const s = (onVs && seen.index) || seen.worth || seen.index;
      if (!s) return;
      const span = root.querySelector("[data-growth-span]");
      if (span) span.textContent = monthYear(s.first) + " – " + monthYear(s.last);
      const short = root.querySelector("[data-growth-short]");
      if (short) short.hidden = !s.short;
    }

    function address() {
      const keep = (q) => {
        if (state.range === root.dataset.rangeDefault) q.delete("range"); else q.set("range", state.range);
        if (!state.vsb || state.vsb === root.dataset.vsbDefault) q.delete("vsb"); else q.set("vsb", state.vsb);
      };
      try {
        const u = new URL(window.location.href);
        keep(u.searchParams);
        window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
        root.querySelectorAll('[role="tab"][href]').forEach((a) => {
          const t = new URL(a.getAttribute("href"), window.location.href);
          keep(t.searchParams);
          a.setAttribute("href", t.pathname + t.search + t.hash);
        });
      } catch (e) { /* an old browser keeps the address as it was */ }
      const input = document.querySelector("input[data-vsb-input]");
      if (input) { input.value = state.vsb; input.disabled = !state.vsb || state.vsb === root.dataset.vsbDefault; }
    }

    function draw() {
      if (nw) drawWorth();
      if (vs) drawVs();
      root.querySelectorAll("button[data-range]").forEach((b) => {
        const on = b.dataset.range === state.range;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      root.querySelectorAll("button[data-vsb]").forEach((b) => {
        const on = b.dataset.vsb === state.vsb;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      refresh();
    }

    root.addEventListener("click", (e) => {
      const r = e.target.closest("button[data-range]"), v = e.target.closest("button[data-vsb]");
      if (r) state.range = r.dataset.range;
      else if (v) state.vsb = v.dataset.vsb;
      else {
        if (e.target.closest('[role="tab"]')) window.setTimeout(refresh, 0);
        return;
      }
      draw();
      address();
    });
    root.addEventListener("keydown", (e) => { if (e.target.closest('[role="tab"]')) window.setTimeout(refresh, 0); });
    draw();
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

  function stickyChrome() {
    const top = document.querySelector(".v2-top");
    if (!top) return;
    const set = () => {
      const h = Math.ceil(top.getBoundingClientRect().height) + "px";
      document.documentElement.style.setProperty("--v2-top-h", h);
      document.body.style.setProperty("--v2-top-h", h);
    };
    set();
    window.addEventListener("resize", set);
  }

  function targetsSum() {
    document.querySelectorAll("form[data-sum-100]").forEach((form) => {
      const out = form.querySelector("[data-targets-sum]");
      if (!out) return;
      const boxes = form.querySelectorAll("[data-target-pct]");
      const paint = () => {
        let sum = 0;
        boxes.forEach((el) => { const n = parseFloat(el.value); if (!isNaN(n)) sum += n; });
        const ok = Math.abs(sum - 100) <= 0.5;
        out.textContent = "must add up to 100% · currently " + sum.toFixed(1) + "%" + (ok ? "" : " — not 100% yet");
        out.classList.toggle("neg", !ok && sum > 0);
      };
      boxes.forEach((el) => el.addEventListener("input", paint));
      paint();
    });
  }

  function inrSpoken(n) {
    const a = Math.abs(n), sign = n < 0 ? "−" : "";
    const two = (x) => x.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (a >= 1e7) return sign + "₹" + two(a / 1e7) + " Cr";
    if (a >= 1e5) return sign + "₹" + two(a / 1e5) + " L";
    if (a >= 1e3) return sign + "₹" + two(a / 1e3) + " K";
    return sign + "₹" + two(a);
  }

  function inrReadout() {
    const sel = "input[data-inr], input[name=amount], input[name=initial_amount], input[name=commitment], " +
      "input[name=manual_value], input[name=charges], input[name=initial_charges]";
    document.querySelectorAll(sel).forEach((inp) => {
      if (inp.dataset.inrReady || inp.type === "hidden" || inp.dataset.noInr !== undefined) return;
      inp.dataset.inrReady = "1";
      const out = document.createElement("span");
      out.className = "inr-readout";
      out.setAttribute("aria-live", "polite");
      out.setAttribute("data-inr-readout", "");
      inp.insertAdjacentElement("afterend", out);
      const words = inp.dataset.inrWords !== undefined;   // the What-if page takes "2cr", "50L" (the server reads them too)
      const sync = () => {
        const n = words ? (parseAmountWords(inp.value) ?? NaN) : parseFloat(String(inp.value || "").replace(/[,\s₹]/g, ""));
        if (!Number.isFinite(n) || n === 0) { out.textContent = ""; return; }
        const full = (n < 0 ? "−₹" : "₹") + Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
        out.textContent = "= " + inrSpoken(n) + (Math.abs(n) >= 1e3 ? " · " + full : "");
      };
      inp.addEventListener("input", sync);
      inp.addEventListener("change", sync);
      if (inp.form) inp.form.addEventListener("input", () => setTimeout(sync, 0));
      sync();
    });
  }

  function parseAmountWords(text) {
    const t = String(text || "").replace(/\s+/g, "").toLowerCase();
    const m = t.match(/^(?:₹|rs\.?|inr)?([0-9][0-9,]*(?:\.[0-9]+)?|\.[0-9]+)(cr|crs|crore|crores|l|lac|lacs|lakh|lakhs|k|thousand)?$/);
    if (!m) return null;
    const scale = { cr: 1e7, crs: 1e7, crore: 1e7, crores: 1e7, l: 1e5, lac: 1e5, lacs: 1e5, lakh: 1e5, lakhs: 1e5, k: 1e3, thousand: 1e3 };
    const n = parseFloat(m[1].replace(/,/g, "")) * (scale[m[2] || ""] || 1);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function whatIfSpareRows() {
    const form = document.querySelector("form[data-what-if]");
    const more = form && form.querySelector("[data-wi-more]");
    const spare = form ? Array.from(form.querySelectorAll("[data-wi-spare]")) : [];
    if (!more || !spare.length) return;
    spare.forEach((r) => { r.hidden = true; });
    more.hidden = false;
    more.addEventListener("click", () => {
      const next = spare.find((r) => r.hidden);
      if (next) {
        next.hidden = false;
        const box = next.querySelector("[data-wi-search]");
        if (box) box.focus();
      }
      if (!spare.some((r) => r.hidden)) more.hidden = true;
    });
  }

  function whatIfSearch() {
    const form = document.querySelector("form[data-what-if]");
    if (!form) return;
    let holdings = [];
    try { holdings = JSON.parse((document.getElementById("wi-holdings") || {}).textContent || "[]"); } catch (e) { holdings = []; }
    form.querySelectorAll("[data-wi-row]").forEach((row) => {
      const input = row.querySelector("[data-wi-search]"), out = row.querySelector("[data-wi-results]");
      const picked = row.querySelector("[data-wi-picked]"), action = row.querySelector("[data-wi-action]");
      const kind = row.querySelector("[data-wi-kind]");
      if (!input || !out) return;
      const field = (k) => row.querySelector(`[data-wi-f="${k}"]`);
      const setPick = (vals, label) => {
        ["feed", "code", "isin", "category", "hid"].forEach((k) => { const f = field(k); if (f) f.value = vals[k] || ""; });
        if (picked) picked.textContent = label || "";
        if (kind) kind.closest(".wi-cell").classList.toggle("dim", !!label);
      };
      if (kind && picked && picked.textContent.trim()) kind.closest(".wi-cell").classList.add("dim");
      const close = () => { out.classList.remove("open"); out.innerHTML = ""; };
      const button = (text, onPick) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = text;
        b.addEventListener("click", () => { onPick(); close(); input.focus(); });
        return b;
      };
      const heading = (text) => { const d = document.createElement("div"); d.className = "muted search-empty"; d.textContent = text; return d; };
      let timer = null, seq = 0;
      const render = (q, found) => {
        out.innerHTML = "";
        const ql = q.toLowerCase();
        const own = holdings.filter((h) => h.name.toLowerCase().includes(ql)).slice(0, 6);
        if (own.length) out.appendChild(heading("The family's holdings"));
        own.forEach((h) => out.appendChild(button(`${h.name}  ·  ${h.entity}  ·  ${h.cls}`, () => {
          input.value = h.name; setPick({ hid: String(h.id) }, `the family's holding · ${h.entity}`);
        })));
        const sell = action && action.value === "sell";
        if (!sell && found && found.length) {
          out.appendChild(heading("Funds and listed securities"));
          found.slice(0, 8).forEach((it) => out.appendChild(button(`${it.name}  ·  ${it.feed} ${it.code}${it.category ? "  ·  " + it.category : ""}`, () => {
            input.value = it.name;
            setPick({ feed: it.feed, code: it.code, isin: it.isin, category: it.category }, `${it.feed} ${it.code}${it.category ? " · " + it.category : ""}`);
          })));
        }
        if (!out.childElementCount) {
          out.appendChild(heading(sell ? "No holding by this name: money can only be taken out of a holding the family owns." :
            "No match: it is read from the type picked in the row (or from its name)."));
        }
        out.classList.add("open");
      };
      input.addEventListener("input", () => {
        setPick({}, "");
        clearTimeout(timer);
        const q = input.value.trim();
        if (q.length < 2) { close(); return; }
        render(q, null);
        if (q.length < 3 || (action && action.value === "sell")) return;
        const mine = ++seq;
        timer = setTimeout(async () => {
          let found = [];
          try {
            const res = await fetch("/api/security-search?q=" + encodeURIComponent(q), { credentials: "same-origin" });
            if (res.ok) found = await res.json();
          } catch (e) { found = []; }
          if (mine !== seq || input.value.trim() !== q) return;
          render(q, found);
        }, 250);
      });
      input.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
      document.addEventListener("click", (e) => { if (!row.contains(e.target)) close(); });
    });
    form.addEventListener("submit", () => {
      const busy = form.querySelector("[data-wi-busy]"), btn = form.querySelector("[data-wi-submit]");
      if (busy) busy.hidden = false;
      if (btn) btn.textContent = "Working it out…";
    });
    window.addEventListener("pageshow", () => {
      const busy = form.querySelector("[data-wi-busy]"), btn = form.querySelector("[data-wi-submit]");
      if (busy) busy.hidden = true;
      if (btn) btn.textContent = "Work it out";
    });
  }

  function formProblem() {
    const box = document.querySelector("[data-form-problem]");
    if (!box) return;
    box.scrollIntoView({ block: "center" });
    box.focus({ preventScroll: true });
  }

  function altView() {
    const panels = document.querySelectorAll("[data-alt-panel]");
    if (!panels.length) return;
    const show = (view) => {
      panels.forEach((p) => { p.hidden = p.dataset.altPanel !== view; });
      document.querySelectorAll("[data-alt-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.altView === view ? "true" : "false"));
      try {
        const u = new URL(window.location.href);
        u.searchParams.set("chart", view);
        window.history.replaceState(null, "", u.toString());
      } catch (e) { /* an old browser: the switch still works */ }
    };
    document.querySelectorAll("[data-alt-view]").forEach((b) => {
      b.addEventListener("click", () => show(b.dataset.altView));
    });
  }

  function copyBrief() {
    document.querySelectorAll("[data-copy-brief]").forEach((b) => {
      const src = document.querySelector(b.dataset.copyBrief);
      const label = b.querySelector("[data-copy-label]");
      if (!src) return;
      const said = (text) => {
        if (!label) return;
        const was = label.dataset.was || label.textContent;
        label.dataset.was = was;
        label.textContent = text;
        window.setTimeout(() => { label.textContent = was; }, 2000);
      };
      b.addEventListener("click", () => {
        const text = src.value.trim() + "\n";
        const fallback = () => {   // no Clipboard API (plain http, an old browser): copy through a selection
          const t = document.createElement("textarea");
          t.value = text;
          t.setAttribute("readonly", "");
          t.className = "sr-only";
          document.body.appendChild(t);
          t.select();
          let ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
          t.remove();
          said(ok ? "Copied" : "Copy failed");
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(() => said("Copied"), fallback);
        } else {
          fallback();
        }
      });
    });
  }

  function heldUnits() {
    const btns = document.querySelectorAll("[data-held]");
    if (!btns.length) return;
    const show = (unit) => {
      document.querySelectorAll("[data-held-m]").forEach((e) => { e.hidden = unit !== "m"; });
      document.querySelectorAll("[data-held-y]").forEach((e) => { e.hidden = unit !== "y"; });
      btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.held === unit ? "true" : "false"));
    };
    let unit = "m";
    try { unit = window.localStorage.getItem("pt.heldUnit") === "y" ? "y" : "m"; } catch (e) { unit = "m"; }
    show(unit);
    btns.forEach((b) => b.addEventListener("click", () => {
      show(b.dataset.held);
      try { window.localStorage.setItem("pt.heldUnit", b.dataset.held); } catch (e) { /* private window */ }
    }));
  }

  function openHashDetails() {
    const open = () => {
      const id = decodeURIComponent((location.hash || "").slice(1));
      const el = id && document.getElementById(id);
      if (!el) return;
      if (el.tagName === "DETAILS" && !el.open) { el.open = true; el.scrollIntoView({ block: "start" }); }
      const outer = el.closest("details");
      if (outer && !outer.open) { outer.open = true; el.scrollIntoView({ block: "start" }); }
    };
    open();
    window.addEventListener("hashchange", open);
  }

  function feedsPanel() {
    const form = document.querySelector("[data-feeds]");
    if (!form) return;
    const setTip = (tip, text) => {
      if (!tip || !text) return;
      tip.dataset.tip = text;
      const sr = tip.querySelector(".sr-only");
      if (sr) sr.textContent = " (" + text + ")"; else tip.setAttribute("title", text);
    };
    const dmy = (iso) => {
      const d = new Date(String(iso).slice(0, 10) + "T00:00:00");
      return isNaN(d) ? String(iso) : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    };
    form.querySelectorAll("[data-feed-row]").forEach((row) => {
      const mode = row.querySelector("[data-feed-mode]");
      if (mode) {
        mode.addEventListener("change", () => {
          row.querySelectorAll("[data-feed-param]").forEach((el) => { el.hidden = el.dataset.feedParam !== mode.value; });
          const slot = row.querySelector("[data-feed-slot]");
          if (slot) slot.disabled = mode.value === "manual";
          const opt = mode.options[mode.selectedIndex];
          setTip(row.querySelector("[data-feed-mode-tip]"), opt && opt.dataset.tip);
        });
      }
      const src = row.querySelector("[data-feed-source]");
      if (src) {
        src.addEventListener("change", () => {
          const opt = src.options[src.selectedIndex];
          setTip(row.querySelector("[data-feed-source-tip]"), opt && opt.dataset.tip);
        });
      }
      const lt = row.querySelector("[data-lt-mode]");
      if (lt) {
        lt.addEventListener("change", () => {
          const day = row.querySelector("[data-lt-day]");
          if (day) day.hidden = lt.value !== "monthly";
        });
      }
      const ltSrc = row.querySelector("[data-lt-source]");
      if (ltSrc) {
        ltSrc.addEventListener("change", () => {
          const other = form.querySelector("[data-lt-other]");
          if (other) other.textContent = ltSrc.value === "amc" ? "Kuvera" : "the fund house's own file";
        });
      }
    });
    form.querySelectorAll("[data-feed-fail-row]").forEach((row) => {
      const retry = row.querySelector("[data-feed-retry]");
      const count = row.querySelector("[data-feed-retries]");
      if (retry && count) {
        retry.addEventListener("change", () => { count.classList.toggle("is-off", retry.value === "0"); });
      }
      const key = row.dataset.feedFailRow;
      const src = form.querySelector('[data-feed-row="' + key + '"] [data-feed-source]');
      const other = row.querySelector("[data-feed-other]");
      if (src && other) {
        src.addEventListener("change", () => {
          const alt = Array.from(src.options).find((o) => o.value !== src.value);
          if (alt) other.textContent = alt.textContent;
        });
      }
    });
    form.querySelectorAll("[data-feed-test]").forEach((b) => {
      b.addEventListener("click", () => {
        const key = b.dataset.feedTest;
        const out = form.querySelector('[data-feed-test-out="' + key + '"]');
        const msg = out && out.querySelector(".feed-test-msg");
        if (!msg) return;
        const src = form.querySelector('[data-feed-row="' + key + '"] [data-feed-source]');
        const csrf = (form.querySelector('input[name="csrf_token"]') || {}).value || "";
        out.hidden = false;
        msg.className = "feed-test-msg";
        msg.textContent = "Asking the source…";
        b.disabled = true;
        fetch(b.dataset.url, {
          method: "POST", credentials: "same-origin",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
          body: JSON.stringify({ source: src ? src.value : "" }),
        })
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
          .then((t) => {
            const bits = [];
            if (t.source) bits.push(t.source);
            if (t.latest) bits.push("latest data " + dmy(t.latest));
            if (t.rows !== null && t.rows !== undefined) bits.push(Number(t.rows).toLocaleString("en-IN") + " rows");
            if (t.found) bits.push(t.found);
            if (t.note) bits.push(t.note);
            bits.push("took " + t.took_s + " s");
            msg.classList.add(t.ok ? "is-ok" : "is-bad");
            msg.textContent = (t.ok ? "✓ Data is coming: " : "✗ Not working: ") + bits.join(" · ");
          })
          .catch((e) => { msg.classList.add("is-bad"); msg.textContent = "✗ The test could not run: " + e.message; })
          .finally(() => { b.disabled = false; });
      });
    });
  }

  function autosave() {
    const forms = Array.from(document.querySelectorAll("form[data-autosave]"));
    if (!forms.length || !window.fetch || !window.FormData) return;
    const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"));
    const globalBox = document.querySelector("[data-autosave-global]");
    const setGlobal = (cls, text) => {
      if (!globalBox) return;
      globalBox.classList.remove("is-saving", "is-ok", "is-bad");
      if (cls) globalBox.classList.add(cls);
      const t = globalBox.querySelector("[data-autosave-text]") || globalBox;
      t.textContent = text;
    };
    const swap = (live) => {
      Object.keys(live || {}).forEach((name) => {
        document.querySelectorAll('[data-live="' + esc(name) + '"]').forEach((el) => {
          const tpl = document.createElement("template");
          tpl.innerHTML = live[name];
          const fresh = tpl.content.firstElementChild;
          if (!fresh) return;
          el.replaceWith(fresh);
          bindTips(fresh);
          renderCharts(fresh);
        });
      });
    };
    const typing = (el) => el.matches('input[type="text"], input[type="number"], input[type="url"], input:not([type]), textarea')
      && !el.hasAttribute("data-autosave-secret");
    const handlers = new Map();
    forms.forEach((form) => {
      const name = form.dataset.autosaveName || "Settings";
      const statuses = () => document.querySelectorAll('[data-autosave-status="' + esc(form.dataset.autosaveGroup || form.id) + '"]');
      const setStatus = (cls, text) => statuses().forEach((s) => {
        s.classList.remove("is-saving", "is-ok", "is-bad");
        if (cls) s.classList.add(cls);
        s.textContent = text;
      });
      let timer = null, busy = false, again = false, tries = 0, dirty = new Set(), shown = [];
      const fields = () => Array.from(form.elements || []);
      const clearErrors = () => {
        form.querySelectorAll("[data-autosave-err]").forEach((e) => e.remove());
        shown.forEach((e) => e.remove());
        shown = [];
        fields().concat(Array.from(form.querySelectorAll(".is-invalid"))).forEach((el) => {
          if (!el.classList || !el.classList.contains("is-invalid")) return;
          el.classList.remove("is-invalid"); el.removeAttribute("aria-invalid");
        });
      };
      const markBad = (el, msg) => {
        el.classList.add("is-invalid");
        el.setAttribute("aria-invalid", "true");
        const err = document.createElement("span");
        err.className = "field-err";
        err.setAttribute("data-autosave-err", "");
        err.textContent = msg;
        (el.closest("label") || el).insertAdjacentElement("afterend", err);
        shown.push(err);
      };
      const flashOk = (el) => {
        if (!el.isConnected || el.classList.contains("is-invalid")) return;
        el.classList.add("is-saved");
        window.setTimeout(() => el.classList.remove("is-saved"), 1600);
      };
      const body = (sent) => {
        const fd = new FormData(form);
        form.querySelectorAll("[data-autosave-secret], [data-autosave-once]").forEach((el) => {
          if (el.name && !sent.includes(el)) fd.delete(el.name);
        });
        return fd;
      };
      const queue = (ms) => { if (timer) window.clearTimeout(timer); timer = window.setTimeout(send, ms); };
      function send() {
        timer = null;
        if (busy) { again = true; return; }
        if (!dirty.size) return;
        busy = true;
        const sent = Array.from(dirty);
        dirty = new Set();
        setStatus("is-saving", "Saving…");
        setGlobal("is-saving", "Saving " + name + "…");
        const csrf = (form.querySelector('input[name="csrf_token"]') || {}).value || "";
        fetch(form.action, {
          method: "POST", credentials: "same-origin", body: body(sent),
          headers: { "X-Autosave": "1", "X-CSRF-Token": csrf, Accept: "application/json" },
        })
          .then((r) => r.json().then((j) => j, () => ({
            ok: false, errors: [], live: {},
            message: r.ok ? "the server sent a page, not a save (signed out?): reload the page and sign in" : "HTTP " + r.status,
          })))
          .then((j) => {
            tries = 0;
            clearErrors();
            swap(j.live);
            Object.keys(j.tones || {}).forEach((k) => {
              const row = document.querySelector('[data-feed-row="' + esc(k) + '"]');
              if (!row) return;
              Array.from(row.classList).filter((c) => c.indexOf("feed-tone-") === 0).forEach((c) => row.classList.remove(c));
              row.classList.add("feed-tone-" + j.tones[k]);
            });
            (j.errors || []).forEach((e) => {
              let el = e.field ? form.querySelector('[name="' + esc(e.field) + '"]') : null;
              if (!el && e.field && form.elements) {
                const named = form.elements.namedItem(e.field);
                el = named && named.length !== undefined && !named.tagName ? named[0] : named;
              }
              if (el) markBad(el, e.message);
            });
            sent.forEach(flashOk);
            if (j.ok) {
              sent.forEach((el) => {
                if (el.hasAttribute("data-autosave-secret") && el.value && el !== document.activeElement) {
                  el.value = "";
                  el.placeholder = "•••• saved";
                }
                if (el.hasAttribute("data-autosave-once")) el.checked = false;
              });
              const when = j.changed ? "Saved at " + j.saved_at : "All changes saved";
              setStatus("is-ok", "✓ " + when);
              setGlobal("is-ok", "✓ " + name + ": " + when.charAt(0).toLowerCase() + when.slice(1));
            } else {
              const msg = (j.changed ? "saved at " + j.saved_at + ", except: " : "not saved: ") + (j.message || "error");
              setStatus("is-bad", "✗ " + msg.charAt(0).toUpperCase() + msg.slice(1));
              setGlobal("is-bad", "✗ " + name + " " + msg);
            }
          })
          .catch(() => {
            sent.forEach((el) => dirty.add(el));
            tries += 1;
            const msg = "not saved: no answer from the server. Your change stays here and is sent again";
            setStatus("is-bad", "✗ " + msg.charAt(0).toUpperCase() + msg.slice(1));
            setGlobal("is-bad", "✗ " + name + " " + msg);
            if (tries <= 3) queue(4000 * tries);
          })
          .finally(() => {
            busy = false;
            if (again) { again = false; send(); }
          });
      }
      const onChange = (e) => {
        const el = e.target;
        if (!el || !el.name) return;
        dirty.add(el);
        queue(150);
      };
      const onInput = (e) => {
        const el = e.target;
        if (!el || !el.name || !typing(el)) return;
        dirty.add(el);
        queue(1200);
      };
      form.addEventListener("change", onChange);
      form.addEventListener("input", onInput);
      handlers.set(form, { change: onChange, input: onInput });
      form.addEventListener("submit", (e) => {   // Enter in a box saves now, without leaving the page
        e.preventDefault();
        fields().forEach((el) => { if (el === document.activeElement) dirty.add(el); });
        queue(0);
      });
      window.addEventListener("pagehide", () => {
        if (!dirty.size || !navigator.sendBeacon) return;
        if (timer) window.clearTimeout(timer);
        navigator.sendBeacon(form.action, body(Array.from(dirty)));
      });
    });
    ["change", "input"].forEach((type) => document.addEventListener(type, (e) => {
      const el = e.target, f = el && el.form;
      if (!f || f.contains(el)) return;
      const h = handlers.get(f);
      if (h) h[type](e);
    }));
  }

  function allocSubs() {
    const toggles = Array.from(document.querySelectorAll("[data-alloc-toggle]"));
    toggles.forEach((btn) => {
      const cls = btn.dataset.allocToggle;
      const rows = Array.from(document.querySelectorAll("tr[data-sub-of]")).filter((r) => r.dataset.subOf === cls);
      if (!rows.length) return;
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        rows.forEach((r) => { r.hidden = !open; });
      });
    });
    const formFor = (cls) => Array.from(document.querySelectorAll("form[data-sub-add-form]")).find((f) => f.dataset.subAddForm === cls);
    const shut = (form) => {
      form.hidden = true;
      const link = form.parentElement.querySelector("[data-sub-add-open]");
      if (link) { link.hidden = false; link.focus(); }
    };
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const opener = t.closest("[data-sub-add-open]");
      if (opener) {
        const cls = opener.dataset.subAddOpen, form = formFor(cls);
        if (!form) return;
        e.preventDefault();
        const dlg = opener.closest("dialog");
        if (dlg && dlg.open) { dlg.dataset.keepFocus = "1"; dlg.close(); }
        const btn = toggles.find((b) => b.dataset.allocToggle === cls);
        if (btn && btn.getAttribute("aria-expanded") !== "true") btn.click();
        const link = form.parentElement.querySelector("[data-sub-add-open]");
        if (link) link.hidden = true;
        form.hidden = false;
        const box = form.querySelector('input[name="name"]');
        form.closest("tr").scrollIntoView({ block: "nearest" });
        window.setTimeout(() => box.focus(), 0);
        return;
      }
      const cancel = t.closest("[data-sub-add-cancel]");
      if (cancel) shut(cancel.closest("form"));
    });
    document.querySelectorAll("form[data-sub-add-form]").forEach((form) => {
      form.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); shut(form); } });
    });
    try {
      const cls = new URL(window.location.href).searchParams.get("open");
      const row = cls && Array.from(document.querySelectorAll("tr[data-alloc-row]")).find((r) => r.dataset.allocRow === cls);
      if (row && !window.location.hash) row.scrollIntoView({ block: "center" });
      const refused = document.querySelector('form[data-sub-add-form]:not([hidden]) input[aria-invalid="true"]');
      if (refused) refused.focus();
    } catch (e) { /* an old browser stays where it is */ }
  }

  const PEEK = ["peek", "ptab", "pent"];
  function peekState(vals) {
    const u = new URL(window.location.href);
    let changed = false;
    Object.keys(vals).forEach((k) => {
      const v = vals[k] || "";
      if ((u.searchParams.get(k) || "") === v) return;
      if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
      changed = true;
    });
    if (changed) window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
  }

  function allocDrawer() {
    const dlg = document.getElementById("alloc-drawer");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const title = dlg.querySelector("[data-hp-title]"), body = dlg.querySelector("[data-hp-body]");
    const scroller = dlg.querySelector(".hp-in") || body;
    const head = dlg.querySelector(".hp-head");
    const panels = {};
    document.querySelectorAll("template[data-alloc-panel]").forEach((t) => { panels[t.dataset.allocPanel] = t; });
    let back = null, asked = 0;
    const open = (key, from) => {
      if (!dlg.open) {
        const row = from && from.closest("tr");
        back = from && from.matches("a, button") ? from : (row && row.querySelector("a[data-alloc-open], button")) || null;
        dlg.showModal();
      }
      scroller.scrollTop = 0;
      if (head) dlg.style.setProperty("--hp-head-h", head.offsetHeight + "px");
      title.setAttribute("tabindex", "-1");
      title.focus({ preventScroll: true });
      peekState({ peek: key, ptab: "", pent: "" });
    };
    const fill = (titleText, nodes) => {
      title.textContent = titleText;
      body.replaceChildren(...nodes);
      scroller.scrollTop = 0;
    };
    const fetched = (key, src, from, then) => {
      const mine = ++asked;
      fill(from && from.dataset.allocTitle || "Preview", [Object.assign(document.createElement("p"), { className: "ap-meta", textContent: "Loading…" })]);
      open(key, from);
      fetch(src, { credentials: "same-origin", headers: { "X-Requested-With": "fetch" } })
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
        .then((html) => {
          if (mine !== asked || !dlg.open) return;
          const doc = new DOMParser().parseFromString(html, "text/html");
          const root = doc.querySelector("[data-panel-title]");
          if (!root) throw new Error("empty");
          fill(root.dataset.panelTitle || "Preview", [document.importNode(root, true)]);
          if (then) then();
        })
        .catch(() => {
          if (mine !== asked || !dlg.open) return;
          const p = Object.assign(document.createElement("p"), { className: "ap-meta" });
          const a = Object.assign(document.createElement("a"), { href: from ? from.getAttribute("href") : src, textContent: "Open it as a page" });
          p.append("Could not load the preview. ", a, ".");
          fill("Preview", [p]);
        });
      return true;
    };
    const show = (key, from, then) => {
      const src = from && from.dataset ? from.dataset.allocSrc : "";
      if (src) return fetched(key, src, from, then);
      const t = panels[key];
      if (!t) return false;
      fill(t.dataset.title || key, [t.content.cloneNode(true)]);
      open(key, from);
      if (then) then();
      return true;
    };
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!(t instanceof Element) || e.defaultPrevented || e.button !== 0) return;
      if (t.closest("[data-ap-close]")) { dlg.close(); return; }   // "add them": close, then follow the link
      const opener = t.closest("[data-alloc-open]");
      if (opener) {
        if (opener.matches("a") && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
        if (show(opener.dataset.allocOpen, opener)) e.preventDefault();
        return;
      }
      const row = t.closest("tr[data-alloc-row-open]");
      if (row && !t.closest("a, button, input, select, textarea, label")) {
        if (window.getSelection && String(window.getSelection())) return;   // selecting text, not opening
        show(row.dataset.allocRowOpen, row);
      }
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // the backdrop
    dlg.addEventListener("close", () => {
      asked += 1;
      body.replaceChildren();
      peekState({ peek: "", ptab: "", pent: "" });
      if (dlg.dataset.keepFocus) delete dlg.dataset.keepFocus;
      else if (back && document.contains(back)) back.focus();
      back = null;
    });
    const q = new URL(window.location.href).searchParams, key = q.get("peek");
    if (!key) return;
    const esc = (v) => (window.CSS && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, "\\$&"));
    const ptab = q.get("ptab") || "", pent = q.get("pent") || "";
    window.setTimeout(() => {
      const from = document.querySelector('[data-alloc-open="' + esc(key) + '"]');
      if (!from && !panels[key]) { peekState({ peek: "", ptab: "", pent: "" }); return; }
      show(key, from, () => {
        const cb = body.querySelector("[data-cb]");
        if (!cb) return;
        const tab = ptab && cb.querySelector('[data-cb-tab="' + esc(ptab) + '"]');
        if (tab) tab.click();
        const ent = pent && cb.querySelector('button[data-cb-ent="' + esc(pent) + '"]');
        if (ent) ent.click();
      });
    }, 0);
  }

  function capBreakup() {
    const apply = (cb) => {
      const ent = cb.dataset.cbFilter || "", open = cb.dataset.cbOpen === "1" || !!ent;
      let n = 0, sum = 0;
      cb.querySelectorAll("tr[data-cb-row]").forEach((tr) => {
        const match = !ent || tr.dataset.ent === ent;
        tr.hidden = !match || (!open && tr.hasAttribute("data-cb-extra"));
        if (match) { n += 1; sum += parseFloat(tr.dataset.amount || "0") || 0; }
      });
      const more = cb.querySelector("tr[data-cb-more-row]");
      if (more) more.hidden = open;
      const byEnt = !!cb.querySelector('[data-cb-panel="stock"][data-cb-by-ent]');
      cb.querySelectorAll("tbody[data-cb-stocks]").forEach((tb) => { tb.hidden = tb.dataset.cbStocks !== (byEnt ? ent : ""); });
      cb.querySelectorAll("tr[data-cb-stocks-shown]").forEach((tr) => { tr.hidden = tr.dataset.cbStocksShown !== ent; });
      cb.querySelectorAll("[data-cb-ent-total]").forEach((el) => { el.hidden = el.dataset.cbEntTotal !== ent; });
      const shown = cb.querySelector("tr[data-cb-shown]");
      if (shown) {
        shown.hidden = !ent;
        const total = parseFloat(cb.dataset.cbTotal || "0");
        shown.querySelector("[data-cb-shown-n]").textContent = n + " holding" + (n === 1 ? "" : "s") + " of " + ent;
        shown.querySelector("[data-cb-shown-v]").textContent = inrCompact(sum);
        shown.querySelector("[data-cb-shown-p]").textContent = total > 0 ? (sum / total * 100).toFixed(1) + "%" : "";
      }
    };
    const select = (tab, focus) => {
      const cb = tab.closest("[data-cb]");
      cb.querySelectorAll("[data-cb-tab]").forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = cb.querySelector('[data-cb-panel="' + t.dataset.cbTab + '"]');
        if (panel) panel.hidden = !on;
      });
      const ents = cb.querySelector(".cb-ents"), stock = cb.querySelector('[data-cb-panel="stock"]');
      if (ents) ents.hidden = tab.dataset.cbTab !== "fund" && !(stock && stock.hasAttribute("data-cb-by-ent"));
      if (focus) tab.focus();
      if (cb.closest("dialog[open]")) peekState({ ptab: tab.dataset.cbTab === "fund" ? "" : tab.dataset.cbTab });
    };
    document.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const cb = t && t.closest("[data-cb]");
      if (!cb) return;
      const tab = t.closest("[data-cb-tab]"), ent = t.closest("button[data-cb-ent]"), more = t.closest("[data-cb-more]");
      if (tab) { select(tab, false); return; }
      if (ent) {
        cb.dataset.cbFilter = ent.dataset.cbEnt;   // not cbEnt: that would make the panel itself match [data-cb-ent]
        cb.querySelectorAll("[data-cb-ent]").forEach((b) => b.setAttribute("aria-pressed", String(b === ent)));
        apply(cb);
        if (cb.closest("dialog[open]")) peekState({ pent: ent.dataset.cbEnt });
        return;
      }
      if (more) { cb.dataset.cbOpen = "1"; apply(cb); }
    });
    document.addEventListener("keydown", (e) => {
      const tab = e.target instanceof Element ? e.target.closest("[data-cb-tab]") : null;
      if (!tab) return;
      const group = Array.from(tab.closest("[data-cb]").querySelectorAll("[data-cb-tab]"));
      const i = group.indexOf(tab), last = group.length - 1;
      const j = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      select(group[j], true);
    });
  }

  function settingsRail() {
    const rail = document.querySelector("[data-set-rail]");
    if (!rail) return;
    const items = Array.from(rail.querySelectorAll('.set-toc-list li > a[href^="#"]')).map((a) => ({
      a, el: document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))),
      top: a.closest(".set-toc-list > li"),
    })).filter((x) => x.el && x.top);
    if (!items.length) return;
    let raf = 0;
    const mark = () => {
      raf = 0;
      const bar = document.querySelector("body.v3 .v2-top");
      const line = (bar ? bar.getBoundingClientRect().bottom : 0) + 110;
      let cur = null, best = -Infinity;
      items.forEach((x) => {
        const t = x.el.getBoundingClientRect().top;
        if (t <= line && t > best) { best = t; cur = x; }
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1];
      cur = cur || items[0];
      items.forEach((x) => { if (x !== cur) x.a.removeAttribute("aria-current"); });
      cur.a.setAttribute("aria-current", "location");
      rail.querySelectorAll(".set-toc-list > li").forEach((li) => li.classList.toggle("is-active", li === cur.top));
      const box = rail.querySelector(".set-toc") || rail;   // a rail taller than the window scrolls itself
      if (box.scrollHeight > box.clientHeight + 2) {
        const a = cur.a.getBoundingClientRect(), b = box.getBoundingClientRect();
        if (a.top < b.top + 40 || a.bottom > b.bottom - 40) box.scrollTop += a.top - b.top - box.clientHeight / 3;
      }
    };
    const later = () => { if (!raf) raf = window.requestAnimationFrame(mark); };
    const box = rail.querySelector(".set-toc") || rail;
    const fit = () => {
      rail.classList.remove("is-compact");
      if (box.scrollHeight > box.clientHeight + 2) rail.classList.add("is-compact");
      later();
    };
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", fit);
    window.addEventListener("hashchange", later);
    mark();
    fit();
  }

  function feeBasis() {
    const sync = (s) => {
      const o = s.selectedOptions && s.selectedOptions[0];
      const h = s.form && s.form.querySelector("[data-fee-basis]");
      if (o && h && o.getAttribute("data-basis")) h.value = o.getAttribute("data-basis");
    };
    document.querySelectorAll("select[data-fee-party]").forEach(sync);
    document.addEventListener("change", (e) => {
      if (e.target && e.target.matches && e.target.matches("select[data-fee-party]")) sync(e.target);
    }, true);
  }

  function rowSplits() {
    document.querySelectorAll("tr.ds-row").forEach((tr) => {
      tr.addEventListener("click", (e) => {
        if (e.target.closest("a, button, input, select, summary, details > ul")) return;
        const d = tr.querySelector("details[data-row-toggle]");
        if (d) d.open = !d.open;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    [bars, sortable, confirms, submitGuard, uploadProgress, statementJobs, sessionWatch, folds, fundPage, checkAll, expanders, autoSubmit,
      printButtons, chartDownloads, entityNew, trackTyping, amfiSearch, isinLookup, tableFilter, txnHelper, renderCharts,
      rowLinks, expandAll, groupFilter, nameLookup, planWatch, ticker, menus, siteMenu, closableFlashes, tips,
      assistDesk, assistFab, cloudPresetForm, deskSearch, growthChart, aiSetupLogins, stickyChrome, targetsSum, inrReadout, formProblem, whatIfSearch, whatIfSpareRows, altView, copyBrief, heldUnits, feedsPanel, openHashDetails, feeBasis, autosave, settingsRail, allocSubs, allocDrawer, capBreakup, rowSplits].forEach((part) => {
      try { part(); } catch (e) { if (window.console) console.error("app.js " + part.name + ":", e); }
    });
  });
})();
