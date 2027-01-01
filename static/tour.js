(function () {
  "use strict";

  var STORAGE_KEY = "pt_tour_v1_done";
  var createDriver = window.driver && window.driver.js && window.driver.js.driver;
  if (!createDriver) return;

  function markDone() {
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch (e) { /* private mode */ }
    document.cookie = "pt_tour_done=1; path=/; max-age=" + (365 * 86400) + "; SameSite=Strict";
  }

  function alreadyDone() {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return true;
    } catch (e) { /* ignore */ }
    return /(?:^|; )pt_tour_done=1(?:;|$)/.test(document.cookie);
  }

  function steps() {
    return [
      {
        popover: {
          title: "Welcome to your portfolio desk",
          description:
            "A 60-second walkthrough of where everything lives — the same idea as a product tour on any professional portal. You can restart it anytime from Settings.",
          side: "over",
          align: "center",
        },
      },
      {
        element: '[data-tour="brand"]',
        popover: {
          title: "Home",
          description: "Click the logo anytime to return to the executive Overview (v3).",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="nav-overview"]',
        popover: {
          title: "Overview & alpha",
          description: "Today’s book: value, movers, and what needs attention. Start here each morning.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="nav-holdings"]',
        popover: {
          title: "Holdings explorer",
          description: "Search and open any fund, stock, or alternate. Drill into transactions and valuations.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="nav-reports"]',
        popover: {
          title: "Tax & reports",
          description: "Capital gains, XIRR, income, and the dedicated Payouts desk — printable and Excel-ready.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="nav-hygiene"]',
        popover: {
          title: "Data hygiene",
          description: "Items that need your judgment before the book is trusted (missing prices, odd lots, reviews).",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="nav-settings"]',
        popover: {
          title: "Settings & AI",
          description: "Entities, prices, and AI connections (Ollama / Claude / Cursor / cloud key) — Lab-style cards, one paste each.",
          side: "right",
          align: "start",
        },
      },
      {
        element: '[data-tour="assist"]',
        popover: {
          title: "Assist (always here)",
          description: "The floating chat on every page. Connect AI once in Settings, then ask about payouts, tax, or reports anytime.",
          side: "left",
          align: "end",
        },
      },
      {
        popover: {
          title: "You’re set",
          description:
            "Tip: upload AIF statements under Alternates — known layouts parse automatically; unknown ones can draft via AI, and you still approve. Restart this tour from Settings → AI connections.",
          side: "over",
          align: "center",
        },
      },
    ];
  }

  function startTour() {
    var menu = window.ptSiteMenu;
    var opened = false;
    if (menu && menu.narrow() && !menu.isOpen()) { menu.open(); opened = true; }
    var d = createDriver({
      showProgress: true,
      animate: true,
      overlayOpacity: 0.55,
      stagePadding: 8,
      stageRadius: 8,
      popoverClass: "pt-tour-popover",
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Done",
      progressText: "{{current}} / {{total}}",
      skipMissingElement: true,
      onDestroyed: function () { markDone(); if (opened) menu.close(); },
      steps: steps(),
    });
    d.drive();
  }

  function wire() {
    document.querySelectorAll("[data-tour-start]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        startTour();
      });
    });
    var params = new URLSearchParams(location.search);
    if (params.get("tour") === "1") {
      startTour();
      return;
    }
    if (document.body.dataset.tourAuto === "1" && !alreadyDone()) {
      window.setTimeout(startTour, 600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
