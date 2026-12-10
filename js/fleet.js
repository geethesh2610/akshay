/* fleet.js : the size picker, the way line, the chips, the welcome back strip and The Audit's fleet card (step 1,
   November 26, 2026). What it does: draws each picker from window.FleetSizes while the page is parsed, so the three
   answers stand before the first paint; writes his tap through window.SiteMemory; answers in one plain line; wires
   every Forget control (data-forget); repaints from the newest record on Back, in another tab and after Forget.
   Main site pages read only SiteMemory.place(); The Audit's fleet card reads the size kept beside his result.
   It sends nothing anywhere: no network call, no cookie. What calls it: the head of every page that holds a picker,
   the strip, the fleet card or a Forget control, after js/fleet_sizes.js and js/memory.js. */
(function () {
  "use strict";
  var F = window.FleetSizes, M = window.SiteMemory, html = document.documentElement;
  if (!F || !M) return;
  var W = {
    privacy: "We keep your choice on this device only.",
    keep: "What we keep",
    refused: "This browser keeps nothing, so your choice holds on this page only.",
    done: "Done. This device keeps nothing from this site now.",
    forget: "Forget what this site remembers"
  };
  var ICON = {
    "5-15": '<svg class="fp-icon" viewBox="0 0 36 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M1 13V6h9v7M10 9h3l2 3v1h-5"/><path d="M19 13V6h9v7M28 9h3l2 3v1h-5"/></g><g fill="currentColor"><circle cx="4" cy="15" r="1.6"/><circle cx="12" cy="15" r="1.6"/><circle cx="22" cy="15" r="1.6"/><circle cx="30" cy="15" r="1.6"/></g></svg>',
    "15-up": '<svg class="fp-icon" viewBox="0 0 36 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M1 14V9h6v5M7 11h2l1.5 2v1H7"/><path d="M13 14V9h6v5M19 11h2l1.5 2v1H19"/><path d="M25 14V9h6v5M31 11h2l1.5 2v1H31"/></g><g fill="currentColor"><circle cx="3" cy="16" r="1.3"/><circle cx="9" cy="16" r="1.3"/><circle cx="15" cy="16" r="1.3"/><circle cx="21" cy="16" r="1.3"/><circle cx="27" cy="16" r="1.3"/><circle cx="33" cy="16" r="1.3"/></g></svg>',
    "1-4": '<svg class="fp-icon" viewBox="0 0 36 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 13V5h12v8M20 8h4l3 4v1h-7"/></g><g fill="currentColor"><circle cx="12" cy="15" r="1.8"/><circle cx="23" cy="15" r="1.8"/></g></svg>'
  };
  var CHECK = '<svg class="fp-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var n = 0;

  function audit() { return html.getAttribute("data-area") === "audit"; }
  function rec() { return audit() ? M.read() : null; }
  /* The size this picker shows: on the main site, only what main site pages or a link wrote; in The Audit, the size kept
     beside his result, else the main site's size. */
  function current(ctx) {
    if (ctx === "audit") { var o = rec(); if (o && o.result && o.result.fleet) return o.result.fleet; return o && o.fleet ? o.fleet.id : null; }
    var p = M.place(); return p.fleet ? p.fleet.id : null;
  }
  function wayLine(block, id) {
    var el = block && block.querySelector(".fp-way"); if (!el) return;
    var s = F.byId(id), ctx = block.getAttribute("data-ctx");
    if (ctx === "audit") { el.textContent = id ? kept() : units(); return; }
    if (!s) { el.textContent = ""; return; }
    if (block.getAttribute("data-way") === "link") {
      el.textContent = "Your way is ";
      var a = document.createElement("a"); a.href = "#" + s.anchor; a.textContent = s.way.replace(/^the /, ""); 
      if (s.way.indexOf("the ") === 0) el.appendChild(document.createTextNode("the "));
      el.appendChild(a); el.appendChild(document.createTextNode("."));
    } else el.textContent = "Your way is " + s.way + ".";
  }
  function text(k, d) { try { return window.CHECK.text.en[k] || d; } catch (e) { return d; } }
  function units() { return text("unitsText", "This does not change your result."); }
  function kept() { return text("unitsKept", "Kept with your result on this device."); }

  /* A soft swap of the one line: the old words fade out, the new fade in with a 6 px rise (css/fleet.css). */
  function swap(el, fn) {
    if (!el) { fn(); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { fn(); return; }
    el.classList.add("fp-out"); el.inert = true;
    setTimeout(function () { fn(); el.classList.remove("fp-out"); el.classList.add("fp-in"); el.inert = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("fp-in"); }); }); }, 150);
  }

  function setMark(id) {
    if (audit()) return;
    if (id) html.setAttribute("data-fleet", id); else html.removeAttribute("data-fleet");
  }

  function build(script) {
    var fs = script && script.parentNode; if (!fs || fs.tagName !== "FIELDSET") return;
    var block = fs.closest(".fleet-block") || fs.parentNode, ctx = block.getAttribute("data-ctx") || "site";
    var name = "fleet-" + (++n), row = document.createElement("div"), on = current(ctx);
    row.className = "fp-row";
    F.SIZES.forEach(function (s) {
      var lab = document.createElement("label"); lab.className = "fp-ans";
      lab.innerHTML = '<input type="radio" autocomplete="off" name="' + name + '" value="' + s.id + '">' + ICON[s.id] + '<span class="fp-label">' + s.label + "</span>" + CHECK;
      var inp = lab.firstChild; if (s.id === on) inp.checked = true;
      inp.addEventListener("change", function () { if (inp.checked) choose(block, ctx, s.id); });
      row.appendChild(lab);
    });
    fs.insertBefore(row, script);
    if (on) { var w = block.querySelector(".fp-way"); if (w) wayLine(block, on); }
    else if (ctx === "audit") wayLine(block, null);
  }

  function choose(block, ctx, id) {
    if (ctx === "audit") {
      M.setResultFleet(id);
      M.setFleet(id, "site");
    }
    else { M.setFleet(id, "site", block.getAttribute("data-station") || undefined); setMark(id); }
    var w = block.querySelector(".fp-way");
    swap(w, function () { wayLine(block, id); refused(); });
    block.classList.add("has-mem");
  }

  function refused() {
    var off = !M.works();
    if (off) html.setAttribute("data-store", "off"); else html.removeAttribute("data-store");
    if (off) Array.prototype.forEach.call(document.querySelectorAll('.fleet-block[data-ctx="audit"] .fp-way'), function (el) { el.textContent = W.refused; });
  }

  /* Repaint every picker and mark from the newest record, with no motion (Back, another tab, Forget). */
  function paint() {
    var site = current("site");
    if (!audit()) setMark(site);
    Array.prototype.forEach.call(document.querySelectorAll(".fleet-block"), function (block) {
      var ctx = block.getAttribute("data-ctx") || "site", id = current(ctx);
      Array.prototype.forEach.call(block.querySelectorAll("input[type=radio]"), function (r) { r.checked = r.value === id; });
      var w = block.querySelector(".fp-way");
      if (w && !w.hasAttribute("data-done")) wayLine(block, id);
      block.classList.toggle("has-mem", !!id);
    });
    var strip = document.querySelector(".fleet-back"); if (strip && !strip.hasAttribute("data-done")) fillStrip(strip);
    refused();
  }

  function forget(btn) {
    M.forget();
    var target = btn.getAttribute("data-done") ? document.querySelector(btn.getAttribute("data-done")) : (btn.closest(".fleet-block") || document).querySelector(".fp-way");
    Array.prototype.forEach.call(document.querySelectorAll(".fleet-block input[type=radio]"), function (r) { r.checked = false; });
    Array.prototype.forEach.call(document.querySelectorAll(".fleet-block"), function (b) { b.classList.remove("has-mem"); var w = b.querySelector(".fp-way"); if (w && w !== target) { w.removeAttribute("data-done"); wayLine(b, null); } });
    if (target) {
      target.setAttribute("data-done", ""); target.setAttribute("tabindex", "-1");
      swap(target, function () { target.textContent = W.done; target.hidden = false; target.focus(); });
    }
  }

  /* The welcome back strip on the home page: his size and a way back to his last step, never the result. */
  var GO = { "door": "#ways", "gap": "how-it-works/", "say-yes": "contact/#meet", "room": "contact/#meet" };
  function fillStrip(strip) {
    var p = M.place(), s = p.fleet && p.fleet.by === "site" ? F.byId(p.fleet.id) : null;
    var lab = strip.querySelector(".fb-size"), go = strip.querySelector(".fb-go");
    if (lab) lab.textContent = s ? "Fleet size: " + s.label + "." : "";
    if (go) go.setAttribute("href", GO[p.station] || "#ways");
  }
  function strip(script) {
    var el = script && script.closest(".fleet-back"); if (!el) return;
    fillStrip(el);
    var again = el.querySelector(".fb-again");
    if (again) again.addEventListener("click", function () {
      var h0 = el.offsetHeight, body = el.querySelector(".fb-body"), done = el.querySelector(".fb-done");
      M.forget(); paint(); el.setAttribute("data-done", "");
      var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { body.hidden = true; done.hidden = false; html.removeAttribute("data-return"); done.focus(); return; }
      body.classList.add("fp-out"); body.inert = true;
      setTimeout(function () {
        el.style.height = h0 + "px"; body.hidden = true; done.hidden = false; done.classList.add("fp-in");
        var h1 = 48; requestAnimationFrame(function () { el.classList.add("fb-moving"); el.style.height = h1 + "px"; done.classList.remove("fp-in"); });
        setTimeout(function () { el.classList.remove("fb-moving"); el.style.height = ""; el.classList.add("fb-is-done"); }, 260);
        done.focus();
      }, 150);
    });
  }

  /* The Audit's fleet card, filled from check.data.js when the page loads; it stands inside the result screen. */
  function card(el) {
    if (!el || el.getAttribute("data-built")) return;
    el.setAttribute("data-built", "");
    el.classList.add("fleet-block"); el.setAttribute("data-ctx", "audit");
    el.innerHTML = '<p class="fc-label">' + text("unitsArea", "Your fleet") + '</p><fieldset class="fleet-pick"><legend>' + text("unitsTitle", "How many units do you run?") + '</legend><script></' + 'script></fieldset><p class="fp-way fc-line" aria-live="polite"></p>';
    build(el.querySelector("fieldset script"));
    refused();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-forget]");
    if (b && !b.classList.contains("fb-again")) { e.preventDefault(); forget(b); }
  });
  window.addEventListener("sitememory:change", function () { paint(); });

  function ready() {
    if (!audit()) {
      var d = M.door();
      if (d) {
        paint();
        var s = d.fleet ? F.byId(d.fleet) : null, to = null;
        if (d.station === "say-yes" || d.station === "room") to = document.getElementById("meet");
        if (!to && s) to = document.getElementById(s.anchor);
        if (to) to.scrollIntoView();
      }
      var st = html.getAttribute("data-station-page"); if (st) M.visit(st);
    }
    var c = document.getElementById("fleetCard"); if (c) card(c);
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
  window.addEventListener("hashchange", function () { if (!audit() && M.door()) paint(); });

  window.FleetPick = { build: build, strip: strip, card: card, paint: paint, W: W };
})();
