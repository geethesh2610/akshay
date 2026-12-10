/* js/turn.js : plays the turn after a campaign, kept at the core (Soji, November 26, 2026; css/turn.css, partials/turn.html).
   A campaign may set window.TurnResult = { areas: [three percents] } before this script; with none, The Audit's kept result.
   What it does: reads his kept result and draws his own office on the turn's three boxes: each area's percent, the papers
   his answers earned lit pale, and an "expired" tag on every area under 50. Then, when the band comes into view, it plays
   once: his office today (2.8 s), the thin layer drawn across (2 s), every paper lights one by one and the warm glow
   rises, then "Hence, peace of mind." and the one next step, See how it works. "Play it again" plays it once more.
   It plays whatever the phone's Reduce Motion setting, as the landing's story does (round seven); with scripts off the
   lit end shows. What it reads: window.AuditMemory. What it writes: classes and the percent text. It sends nothing. */
(function () {
  "use strict";
  var t = document.getElementById("turn"), M = window.AuditMemory;
  if (!t) return;
  var r = window.TurnResult || (M && M.read());
  if (!r || !r.areas) return;
  var boxes = [].slice.call(t.querySelectorAll(".t-box"));
  boxes.forEach(function (b, i) {
    var pct = r.areas[i]; if (typeof pct !== "number") return;
    var p = b.querySelector(".t-pct"); if (p) p.textContent = pct + "%";
    var lit = pct >= 100 ? 2 : pct >= 50 ? 1 : 0;
    [].slice.call(b.querySelectorAll(".t-paper")).forEach(function (g, k) { g.classList.toggle("on", k < lit); });
    b.classList.toggle("low", pct < 50); b.classList.toggle("ok", pct >= 50);
  });
  [].slice.call(t.querySelectorAll(".t-paper")).forEach(function (g, k) { g.style.setProperty("--d", (0.25 * k) + "s"); });
  var timers = [], ol = t.querySelector(".turn-ol");
  function at(ms, f) { timers.push(setTimeout(f, ms)); }
  function play() {
    timers.forEach(clearTimeout); timers = [];
    t.classList.remove("layer", "lit", "done"); t.classList.add("armed", "today");
    at(2800, function () { t.classList.add("layer"); });
    at(4800, function () { t.classList.add("lit"); });
    at(6600, function () { t.classList.add("done"); if (ol) { ol.classList.remove("play"); void ol.offsetWidth; ol.classList.add("play"); } });
  }
  t.classList.add("armed", "today");
  var again = document.getElementById("turnAgain");
  if (again) again.addEventListener("click", play);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); play(); }
    }, { threshold: 0.45 });
    io.observe(t.querySelector(".turn-fig") || t);
  } else play();
})();
