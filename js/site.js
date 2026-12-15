/* site.js : the one small script of look C, used by every page (November 26, 2026).
   What it does: 1. opens and closes the three panels of the bar (one at a time) on a computer and the full screen menu on a phone, and closes
   either on Escape, a click outside or a tap on a link; 2. marks the menu link of the page you are on (aria-current);
   3. lights the rows of each Greenlight sample window once, 180 ms apart, when half of that window is in view.
   With reduced motion the rows are lit at once. The four tabs inside a Greenlight window switch with no script.
   The main site never shows a visitor's Audit result: it reads and looks the same for every visitor, and the result
   lives only inside the micro-site, audit/ (standing decision 117, November 25, 2026). This script reads no kept result.
   What it reads: the page's own elements (each .menu-btn and the panel it controls, .open-menu, #sheet, .gl-window and its .row items,
   the home card's [data-hc] parts), the page's address and the page it came from. It sends nothing anywhere.
   What it writes: hidden, aria-expanded, aria-current, the class "lit" and the class "hc-off".
   What calls it: every page of look C, at the end of the page, with defer. Every word of a page shows with scripts off. */
(function () {
  "use strict";
  /* The bar holds three panels (Why we exist, How it works, What we do); one opens at a time. */
  var btns = [].slice.call(document.querySelectorAll(".menu-btn"));
  var openBtn = document.querySelector(".open-menu"), sheet = document.getElementById("sheet");
  function panelOf(b) { return document.getElementById(b.getAttribute("aria-controls")); }
  function setPanel(open, which) { btns.forEach(function (b) { var on = open && b === which; b.setAttribute("aria-expanded", on ? "true" : "false"); var p = panelOf(b); if (p) p.hidden = !on; }); }
  function setSheet(open) { if (!openBtn) return; openBtn.setAttribute("aria-expanded", open ? "true" : "false"); openBtn.textContent = open ? "Close" : "Menu"; sheet.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; }

  btns.forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); var p = panelOf(b); setPanel(!!p && p.hidden, b); });
    var p = panelOf(b); if (p) p.addEventListener("click", function (e) { if (e.target.closest("a")) setPanel(false); });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".has-panel")) setPanel(false); });
  if (openBtn) openBtn.addEventListener("click", function () { setSheet(sheet.hidden); });
  if (sheet) sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setSheet(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setPanel(false); setSheet(false); } });

  var here = location.pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
  document.querySelectorAll(".menu a, .sheet a, .foot-menu a").forEach(function (a) {
    var to = a.pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
    if (a.hash === "" && to === here && !a.classList.contains("btn")) a.setAttribute("aria-current", "page");
  });


  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function light(win) { [].slice.call(win.querySelectorAll(".row")).forEach(function (r, i) { setTimeout(function () { r.classList.add("lit"); }, still ? 0 : 180 * (i % 5)); }); }
  var wins = [].slice.call(document.querySelectorAll(".gl-window"));
  if (still || !("IntersectionObserver" in window)) { wins.forEach(light); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { light(x.target); io.unobserve(x.target); } }); }, { threshold: 0.5 });
  wins.forEach(function (w) { io.observe(w); });
})();

/* The thumbnail into The Audit (Soji, November 25, 2026, items 16 and 17). A visitor who comes from one of our films sees
   question one on the card; everyone else sees the question and the clock. Read from the address and the page he came
   from, on his device only; nothing is kept or sent. */
(function () {
  var film = document.querySelector('[data-hc="film"]'), plain = document.querySelector('[data-hc="plain"]');
  if (!film || !plain) return;
  var q = ""; try { q = (new URLSearchParams(location.search).get("from") || "") + " " + (new URLSearchParams(location.search).get("utm_source") || ""); } catch (e) {}
  var ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
  var fromFilm = /\bfilm\b|youtube|instagram|facebook|tiktok/i.test(q) || /(^|\.)(youtube\.com|youtu\.be|instagram\.com|facebook\.com|tiktok\.com)$/i.test(ref);
  if (!fromFilm) return;
  /* The plain card steps aside and the film card shows. */
  plain.classList.add("hc-off");
  film.hidden = false;
})();

/* The How drawing at the core (standing decision 118, November 26, 2026): its three lines and the drawing build in place
   once, when half of it comes into view. Everything stands drawn without this script, and for a reader who asks for
   less motion it is never armed. Reads .how.how--story; writes the classes "armed" and "play". */
(function () {
  var hows = [].slice.call(document.querySelectorAll(".how.how--story"));
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!hows.length || still || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("play"); io.unobserve(x.target); } }); }, { threshold: 0.4 });
  hows.forEach(function (h) { var r = h.getBoundingClientRect(); if (r.top < innerHeight * 0.6 && r.bottom > 0) return; h.classList.add("armed"); io.observe(h); });
})();

/* The one line (Soji, November 26, 2026, items 24 and 25): the small script of ONE_LINE.html. It splits "Peace of mind."
   into letters for its breeze and adds "play" once, so the five words rise, the peacock line draws and flows, and the
   three last lines glow in turn. Every word stands in the page without it; with reduced motion the CSS keeps all still.
   Reads .ol and #pom; writes their spans and the class "play". */
(function () {
  var st = document.querySelector(".ol"), pom = document.getElementById("pom");
  if (!st) return;
  if (pom) {
    var t = pom.textContent.replace(/\s+/g, " ").trim(), k = 0; pom.textContent = "";
    t.split(" ").forEach(function (word, wi) {
      if (wi) pom.appendChild(document.createTextNode(" "));
      var wd = document.createElement("span"); wd.className = "bw"; wd.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) { var e = document.createElement("span"); e.className = "b"; e.style.setProperty("--k", k++); e.textContent = ch; wd.appendChild(e); });
      k++; pom.appendChild(wd);
    });
  }
  st.classList.add("play");
})();
