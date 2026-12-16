/* lead_form.js : the details form between question 8 and the result of The Audit (December 16, 2026).
   What it does: when the engine says every question is answered, the form is on screen; every box may stay empty
   (config.js, required: false); it checks an email or a phone that was written, sends what was filled in with the result to Web3Forms, and only after Web3Forms says it has them asks the
   engine for the result. When sending fails it says so, keeps what was typed, and lets the visitor try again.
   With every box empty it sends nothing and opens the result.
   With no access key in audit/check/config.js it runs in TEST MODE: it says so on the form, sends nothing, and opens the
   result. What it reads: window.AUDIT_LEADS (config.js), window.AuditMemory.AREAS, and the events of engine/audit.js:
   "audit:answered" (with the result) comes in, "audit:show-result" goes out. It keeps no detail on the device.
   What calls it: audit/check/index.html and audit/check/end/index.html, before engine/audit.js. */
(function () {
  "use strict";
  var form = document.getElementById("leadForm"); if (!form) return;
  var cfg = window.AUDIT_LEADS || {}, key = (cfg.accessKey || "").trim();
  var btn = document.getElementById("leadSend"), status = document.getElementById("leadStatus"), BTN = btn.textContent;
  var res = null, busy = false, must = cfg.required === true; /* false: every box may stay empty */

  if (!key) document.getElementById("leadTest").hidden = false;
  document.addEventListener("audit:answered", function (e) { res = e.detail; });

  var CHECKS = {
    name: function (v) { return v.length >= (must ? 2 : 1) ? "" : "Please write your name."; },
    company: function (v) { return v.length >= (must ? 2 : 1) ? "" : "Please write your company's name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please write a full email, like name@company.com."; },
    phone: function (v) { var n = v.replace(/\D/g, "").length; return n >= 10 && n <= 15 && !/[^\d\s()+.\-]/.test(v) ? "" : "Please write your phone number with its area code."; }
  };
  function value(n) { return form.elements[n].value.trim(); }
  function check(n) {
    var input = form.elements[n], msg = value(n) || must ? CHECKS[n](value(n)) : "", out = document.getElementById("lead-" + n + "-e");
    out.textContent = msg; out.hidden = !msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }
  Object.keys(CHECKS).forEach(function (n) {
    var i = form.elements[n];
    i.addEventListener("blur", function () { if (value(n)) check(n); });
    i.addEventListener("input", function () { if (i.hasAttribute("aria-invalid")) check(n); });
  });

  function working(on) { busy = on; btn.disabled = on; btn.textContent = on ? "Sending..." : BTN; }
  function open() { working(false); document.dispatchEvent(new CustomEvent("audit:show-result")); }

  function body() {
    var who = value("company") || value("name") || "a visitor";
    var b = { access_key: key, subject: "The Audit: " + who + (res ? ", " + res.score + "%" : ""), from_name: "The Audit, Prime website" };
    Object.keys(CHECKS).forEach(function (n) { if (value(n)) b[n] = value(n); });
    if (res && cfg.sendResult !== false) {
      b.result = res.score + "% (" + res.band + ")";
      res.areas.forEach(function (p, i) { b["Score, " + (window.AuditMemory ? window.AuditMemory.AREAS[i].name : "area " + (i + 1))] = p + "%"; });
    } else b.subject = "The Audit: " + who;
    return b;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var bad = Object.keys(CHECKS).filter(function (n) { return !check(n); });
    status.hidden = true;
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    if (form.elements.botcheck.checked) return; /* a box no person sees */
    if (!Object.keys(CHECKS).some(value)) { open(); return; } /* nothing written: nothing to send */
    if (!key) { if (window.console) console.warn("The Audit: TEST MODE. No Web3Forms key in audit/check/config.js, so these details were not sent."); open(); return; }
    working(true);
    var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body()), signal: stop ? stop.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message || r.status); }); })
      .then(function () { clearTimeout(timer); open(); })
      .catch(function (err) {
        clearTimeout(timer); working(false);
        if (window.console) console.error("The Audit: the details were not sent.", err);
        status.hidden = false; status.focus();
      });
  });
})();
