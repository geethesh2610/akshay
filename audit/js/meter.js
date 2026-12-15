/* meter.js : the How drawing as his meter, inside The Audit's micro-site (standing decision 118; the whole site build,
   November 26, 2026). What it does: above the eight questions it lights the area he is answering (two questions to an
   area: Company, Drivers, Equipment, then the layer, Compliance) and fills the areas he has finished; on the result it
   writes his four area results on the same drawing and lights as many papers as each result earns (none under 50, one
   from 50, both at 100). The drawing is the core's own, stamped in its meter form; nothing of the engine is touched.
   What it reads: #qcount ("Question N of 8"), window.AuditMemory.read() and its "auditmemory:change" event.
   What it writes: the classes now, done and has-result, and the text of the .how-pct parts, in each .how--meter.
   What calls it: audit/check/index.html and audit/result/index.html, after js/audit_memory.js. It sends nothing. */
(function () {
  "use strict";
  var meters = [].slice.call(document.querySelectorAll(".how--meter"));
  if (!meters.length) return;
  function parts(m) { return [0, 1, 2, 3].map(function (i) { return m.querySelector('[data-area="' + i + '"]'); }); }
  function step(n) {
    var a = Math.min(3, Math.floor((n - 1) / 2));
    meters.forEach(function (m) { if (m.classList.contains("has-result")) return; parts(m).forEach(function (p, i) { if (!p) return; p.classList.toggle("now", i === a); p.classList.toggle("done", i < a); }); });
  }
  function draw(r) {
    if (!r || !r.areas) return;
    meters.forEach(function (m) {
      if (m.closest("#check")) return; /* above the questions it counts this round only, never a result kept from before */
      m.classList.add("has-result");
      parts(m).forEach(function (p, i) {
        if (!p) return; var pct = r.areas[i];
        p.classList.remove("now"); p.classList.add("done");
        var t = p.querySelector(".how-pct"); if (t) t.textContent = pct + "%";
        var lit = pct >= 100 ? 2 : pct >= 50 ? 1 : 0;
        [].slice.call(p.querySelectorAll(".how-paper")).forEach(function (g, k) { g.classList.toggle("lit", k < lit); });
        p.classList.toggle("low", pct < 50);
      });
      m.setAttribute("aria-label", "Your result on the four areas: Company " + r.areas[0] + "%, Drivers " + r.areas[1] + "%, Equipment " + r.areas[2] + "%, Compliance and Safety " + r.areas[3] + "%.");
    });
  }
  var qc = document.getElementById("qcount");
  if (qc) {
    var read = function () { var x = /Question (\d+)/.exec(qc.textContent || ""); if (x) step(+x[1]); };
    read(); new MutationObserver(read).observe(qc, { childList: true, characterData: true, subtree: true });
  }
  var M = window.AuditMemory;
  var onResultPage = !!document.getElementById("rpHas");
  if (M && onResultPage) draw(M.read());
  window.addEventListener("auditmemory:change", function () { if (M) draw(M.read()); });
})();
