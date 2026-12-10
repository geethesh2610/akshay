/* services.js : the service list page, look D (step 2, November 26, 2026).
   Two jobs, and nothing else moves:
   1. A drawing whose panel is below 60 in a hundred of the screen waits, whole and faint, and draws itself once
      when half of the panel is in view. A drawing already in the top of the screen is left whole.
      With reduced motion, or without IntersectionObserver, nothing is armed and every drawing shows whole.
   2. The example in Greenlight: the range sets the days, and the dot and the one line follow it.
   It sends nothing anywhere and keeps nothing. The size picker is step 1's (js/fleet.js). */
(function () {
  "use strict";

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* 1. The drawings */
  function armDrawings() {
    if (typeof window.IntersectionObserver !== "function" || reduced()) return;
    var panels = document.querySelectorAll(".svc-pic");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("play");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(panels, function (panel) {
      var box = panel.getBoundingClientRect();
      if (box.height > 0 && box.top < window.innerHeight * 0.6) return;
      panel.classList.add("armed");
      observer.observe(panel);
    });
  }

  /* 2. The example */
  function wireExample(input) {
    var card = input.closest(".svc-ex");
    if (!card) return;
    var dot = card.querySelector(".svc-dot"), state = card.querySelector(".svc-ex-state");
    if (!dot || !state) return;
    function paint() {
      var days = parseInt(input.value, 10);
      var word = days === 1 ? "day" : "days";
      if (days < 0) {
        dot.className = "svc-dot miss";
        state.textContent = "Out of date for " + Math.abs(days) + " days. It shows as missing.";
      } else if (days <= 30) {
        dot.className = "svc-dot soon";
        state.textContent = "Comes soon. " + days + " " + word + " left.";
      } else {
        dot.className = "svc-dot";
        state.textContent = "In date. " + days + " " + word + " left.";
      }
    }
    input.addEventListener("input", paint);
    paint();
  }

  function ready() {
    armDrawings();
    Array.prototype.forEach.call(document.querySelectorAll(".svc-ex-label input[type=range]"), wireExample);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
