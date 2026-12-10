/* result_page.js : fills audit/result/, The Audit's result kept on this device, shown again (November 26, 2026;
   campaign contract, parts 4 and 5; BRIEF_campaign.md, point 5, "See your result").
   What it does: reads the kept result with window.AuditMemory. When there is one, it draws the ring with his result,
   the team's band name and the team's short line for that band (check/engine/check.data.js), the date it was taken,
   the areas to look at first and the review request with his result in it; "Forget what this site remembers" clears the whole record in one tap
   and the page then shows that nothing is kept. When there is none, the page shows Start The Audit.
   What it reads: window.AuditMemory, window.CHECK, window.Charts, window.ResultView. What it writes: the page's own
   parts, and the device memory only on "Forget what this site remembers". What calls it: audit/result/index.html. */
(function () {
  "use strict";
  var M = window.AuditMemory, C = window.CHECK, V = window.ResultView;
  var has = document.getElementById("rpHas"), none = document.getElementById("rpNone");
  function $(id) { return document.getElementById(id); }

  function draw() {
    var r = M ? M.read() : null;
    has.hidden = !r; none.hidden = !!r;
    if (!r) return;
    var band = null;
    if (C) C.bands.forEach(function (b) { if (b.name === r.band) band = b; });
    $("rpBand").textContent = r.band;
    $("rpLine").textContent = band ? band.msg[1] : "";
    $("rpDate").textContent = "Your Audit, taken on " + M.dateWords(r) + ".";
    if (window.Charts) window.Charts.ring($("ring")).set(r.score, 500);
    if (V) { V.render($("lookFirst"), r, null); $("reviewBtn").href = V.reviewHref(r); }
  }

  var forget = $("forget");
  if (forget) forget.addEventListener("click", function () {
    if (window.SiteMemory) window.SiteMemory.forget(); else if (M) M.clear();
    draw();
    var h = $("rpNoneH"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  });
  window.addEventListener("auditmemory:change", draw);
  draw();
})();
