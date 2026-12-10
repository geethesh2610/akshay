/* kept_line.js : the one quiet line on the campaign landing for a visitor whose Audit result is kept on his device
   (standing decision 117, November 25, 2026: once The Audit has begun, it is managed end to end inside the micro-site).
   What it does: when window.AuditMemory finds a kept result, it shows the line "Your result is kept on this device.
   See your result", which leads to audit/result/. It shows no number. With nothing kept, blocked storage or no
   audit_memory.js, the line stays hidden, as built. It redraws when the result is saved or forgotten in another tab.
   What it reads: window.AuditMemory (look_c/js/audit_memory.js) and the element #keptLine. It sends nothing anywhere.
   What it writes: the hidden attribute of #keptLine and the href of its link.
   What calls it: look_c/audit/index.html, at the end of the page, after ../js/audit_memory.js. */
(function () {
  "use strict";
  var el = document.getElementById("keptLine"), M = window.AuditMemory;
  if (!el || !M) return;
  function draw() {
    var r = null;
    try { r = M.read(); } catch (e) { r = null; }
    el.hidden = !r;
    var a = el.querySelector("a");
    if (a && r) a.setAttribute("href", M.resultHref());
  }
  window.addEventListener("auditmemory:change", draw);
  window.addEventListener("storage", function (e) { if (!e.key || e.key === M.KEY) draw(); });
  draw();
})();
