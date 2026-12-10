/* say_yes.js : the say yes part (step 3, November 26, 2026; step_3_say_yes/PIXEL_PLAN.md). What it does: keeps the two ways
   locked (no href) until he ticks the box himself; on a press, writes the ready WhatsApp message with the words he ticked,
   their version, the tick time, the page, his fleet size and a check code (receiver/FLOW_PLAN.md part 3.3); keeps a record of
   the tick on his own device (key prime.sayyes.v1); never sends anything itself: no fetch, no XMLHttpRequest, no cookie.
   His result never waits on the tick. Reads: #syTick, #syWords, window.SiteMemory and window.FleetSizes (step 1).
   What calls it: every page that carries the part, with defer. */
(function () {
  "use strict";
  function sha256(str) {
    var b = unescape(encodeURIComponent(str)), K = [], H = [], i, j;
    function isP(n) { for (var f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; }
    function fr(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (i = 2, j = 0; j < 64; i++) if (isP(i)) { if (j < 8) H[j] = fr(Math.pow(i, 1 / 2)); K[j++] = fr(Math.pow(i, 1 / 3)); }
    var l = b.length, words = [];
    for (i = 0; i < l; i++) words[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
    words[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
    words[(((l + 8) >> 6) << 4) + 15] = l * 8;
    function r(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (i = 0; i < words.length; i += 16) {
      var w = [], a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) w[j] = words[i + j] | 0;
        else { var s0 = r(w[j - 15], 7) ^ r(w[j - 15], 18) ^ (w[j - 15] >>> 3), s1 = r(w[j - 2], 17) ^ r(w[j - 2], 19) ^ (w[j - 2] >>> 10); w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0; }
        var t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
        var t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = ""; for (i = 0; i < 8; i++) out += ("00000000" + (H[i] >>> 0).toString(16)).slice(-8); return out;
  }
  function norm(t) { return String(t).replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim(); }
  var KEY = "prime.sayyes.v1", NUM = "17802091000";
  var tick = document.getElementById("syTick"), wordsEl = document.getElementById("syWords");
  if (!tick || !wordsEl) return;
  var html = document.documentElement, audit = html.getAttribute("data-area") === "audit";
  var reduce = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var tickAt = null, fromBelow = false, waPressed = false, notice = null;
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function words() { return norm(wordsEl.textContent); }
  function version() { return wordsEl.getAttribute("data-words-version") || "v1"; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) {
    var o = -d.getTimezoneOffset(), s = o >= 0 ? "+" : "-"; o = Math.abs(o);
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + "T" + two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()) + s + two(Math.floor(o / 60)) + ":" + two(o % 60);
  }
  function page() { var p = location.pathname.replace(/index\.html?$/, ""); if (!/\/$/.test(p)) p += "/"; return p; }
  /* The size, read by place (step 1, decision 117): The Audit reads the size kept beside his result, else the main site's;
     a main site page reads only place(). */
  function fleet() {
    var F = window.FleetSizes, M = window.SiteMemory, id = null;
    try {
      if (M && audit) { var o = M.read(); id = (o && o.result && o.result.fleet) || (o && o.fleet && o.fleet.id) || null; }
      else if (M) { var p = M.place(); id = p.fleet ? p.fleet.id : null; }
    } catch (e) { id = null; }
    return (F && id && F.label(id)) || "not said";
  }
  function answers() {
    if (!audit || !window.SiteMemory) return "";
    try { var o = window.SiteMemory.read(); return (o && o.result && /^[YPN]{8}$/.test(o.result.answers || "")) ? o.result.answers : ""; } catch (e) { return ""; }
  }
  function code(v, at, pg, fl, an, w) { var parts = [v, at, pg, fl]; if (an) parts.push(an); parts.push(norm(w)); return sha256(parts.join("|")).slice(0, 6).toUpperCase(); }
  /* Written inside each press, from the record as it stands at that moment (PIXEL_PLAN 1.2 rule 10). */
  function message() {
    var v = version(), w = words(), pg = page(), fl = fleet(), an = answers();
    var lines = ["Hello Prime.", "I ticked the box on your page. These are the words I agreed to:", '"' + w + '"', "Words version: " + v, "Ticked at: " + tickAt, "Page: " + pg, "Fleet: " + fl];
    if (an) lines.push("Answers: " + an);
    lines.push("Check code: " + code(v, tickAt, pg, fl, an, w));
    return lines.join("\n");
  }
  function waHref() { return "https://wa.me/" + NUM + "?text=" + encodeURIComponent(message()); }

  /* The record on his own device: the four things of LAW.md. It is never sent. */
  function log(ev) {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null"); if (!r || r.v !== 1 || !Array.isArray(r.events)) r = { v: 1, events: [] };
      r.events.push(ev); r.events = r.events.slice(-50); localStorage.setItem(KEY, JSON.stringify(r)); return true;
    } catch (e) { return false; }
  }

  function swap(el, text) {
    if (!el) return;
    if (reduce()) { el.textContent = text; return; }
    el.classList.add("sy-out"); el.inert = true;
    setTimeout(function () { el.textContent = text; el.classList.remove("sy-out"); el.classList.add("sy-in"); el.inert = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("sy-in"); }); }); }, 150);
  }
  function lines(t) { $$(".sy-line").forEach(function (l) { swap(l, t); }); }
  var SUB = { whatsapp: "WhatsApp opens. You press send.", call: "Someone from our team answers." };
  function sub(way, t) { $$('.sy-way[data-way="' + way + '"] .sy-sub').forEach(function (s) { swap(s, t); }); }

  function setOpen(on) {
    $$(".sy-way").forEach(function (a) {
      var w = a.getAttribute("data-way");
      if (on) { a.removeAttribute("aria-disabled"); a.setAttribute("href", w === "call" ? "tel:+" + NUM : "https://wa.me/" + NUM); }
      else { a.setAttribute("aria-disabled", "true"); a.removeAttribute("href"); }
      var sr = a.querySelector(".sy-sr"); if (sr) sr.textContent = on ? "" : "Opens after you tick the box.";
    });
    $$(".sy-confirm .sy-btn").forEach(function (b) { if (on) b.setAttribute("href", "https://wa.me/" + NUM); else b.removeAttribute("href"); });
    if (!on) $$(".sy-confirm").forEach(function (c) { c.hidden = true; });
  }
  function recLine(on) {
    $$(".sy-state > .sy-rec").forEach(function (r) {
      if (!on) { r.hidden = false; r.textContent = "Nothing reaches us unless you send it yourself."; return; }
      var d = new Date(), t;
      try { t = d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }) + ", " + d.toLocaleDateString("en-CA", { month: "long", day: "numeric" }); } catch (e) { t = iso(d); }
      r.textContent = "Kept on this device: you said yes at " + t + "."; r.hidden = false;
    });
  }
  function ticked() {
    tickAt = iso(new Date());
    log({ at: tickAt, words: words(), words_version: version(), words_sha256: sha256(words()), way: null, page: page() });
    setOpen(true); lines("Thank you. Choose a way."); recLine(true);
    if (fromBelow) {
      fromBelow = false;
      var first = document.querySelector('.sy-way[data-way="whatsapp"]'), card = first && first.closest(".sy-card");
      if (first) { first.focus({ preventScroll: true }); if (card) card.scrollIntoView({ block: "start", behavior: reduce() ? "instant" : "smooth" }); } // motion-ok: duration one scroll back to the ways after his own tick
    }
  }
  function unticked() {
    tickAt = null; waPressed = false;
    log({ at: iso(new Date()), page: page(), event: "untick" });
    setOpen(false); recLine(false); lines("You took back your tick. Nothing was sent to us.");
    sub("whatsapp", SUB.whatsapp); sub("call", SUB.call);
  }
  tick.addEventListener("change", function () { if (tick.checked) ticked(); else unticked(); });

  function toTick() {
    fromBelow = true; tick.focus({ preventScroll: true });
    var box = tick.closest(".sy-tick") || tick; box.scrollIntoView({ block: "center", behavior: reduce() ? "instant" : "smooth" }); // motion-ok: duration one scroll up to the tick after his own tap
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var up = t.closest(".sy-up"); if (up) { e.preventDefault(); if (!tick.checked) toTick(); return; }
    var way = t.closest(".sy-way, .sy-confirm .sy-btn");
    if (way) {
      if (!tick.checked || way.getAttribute("aria-disabled") === "true" || !way.getAttribute("href")) { e.preventDefault(); toTick(); return; }
      var w = way.getAttribute("data-way");
      if (w === "whatsapp" || w === "confirm") {
        way.setAttribute("href", waHref());
        log({ at: iso(new Date()), page: page(), way: w === "confirm" ? "whatsapp after call" : "whatsapp", words_version: version() });
        waPressed = true; if (w === "whatsapp") sub("whatsapp", "WhatsApp is opening. Press send there.");
        setTimeout(function () { if (document.visibilityState === "visible" && document.hasFocus()) lines("WhatsApp did not open? Call 780-209-1000 instead."); }, 2000);
      } else if (w === "call") {
        log({ at: iso(new Date()), page: page(), way: "call", words_version: version() });
        sub("call", "Your phone is calling 780-209-1000.");
        var c = way.closest(".sy-live").querySelector(".sy-confirm"); if (c) { c.hidden = false; var b = c.querySelector(".sy-btn"); if (b) b.setAttribute("href", waHref()); }
        setTimeout(function () { if (document.visibilityState === "visible" && document.hasFocus()) sub("call", "Nothing opened? Call 780-209-1000 from your phone."); }, 1500);
      }
      return;
    }
    var link = t.closest(".sy-more-link");
    if (link) { e.preventDefault(); var d = document.getElementById("syMore"); if (d) { d.open = true; notice = link; var s = d.querySelector("summary"); if (s) s.focus({ preventScroll: false }); } return; }
    var open = t.closest(".sy-open");
    if (open) { var body = document.getElementById(open.getAttribute("aria-controls")), on = open.getAttribute("aria-expanded") !== "true";
      if (body) { open.setAttribute("aria-expanded", on ? "true" : "false"); open.textContent = on ? "Close" : "Choose how we reach you";
        if (on) { body.hidden = false; tick.focus(); }
        else if (reduce()) body.hidden = true;
        else { body.classList.add("sy-closing"); setTimeout(function () { body.hidden = true; body.classList.remove("sy-closing"); }, 150); } } }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var d = document.getElementById("syMore");
    if (d && d.open) { d.open = false; if (notice) { notice.focus({ preventScroll: true }); var b = tick.closest(".sy-tick"); if (b) b.scrollIntoView({ block: "center", behavior: reduce() ? "instant" : "smooth" }); notice = null; } return; } // motion-ok: duration back to the tick after the notice closes
    var o = document.querySelector('.sy-open[aria-expanded="true"]');
    if (o) { o.click(); o.focus(); }
  });
  function back() { if (waPressed && tickAt) { lines("If you pressed send, our team answers you on WhatsApp."); sub("whatsapp", SUB.whatsapp); } }
  var wasHidden = false;
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") wasHidden = true; else if (wasHidden) { wasHidden = false; back(); } });
  window.addEventListener("pageshow", function (e) { if (e.persisted) back(); });
  /* On start: ticked before this script ran opens the ways now; the box never loads ticked from an earlier visit. */
  if (tick.checked) ticked();
  window.SayYes = { message: function () { return tickAt ? message() : ""; }, code: code, sha256: sha256 };
})();
