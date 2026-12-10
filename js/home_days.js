/* home_days.js : "Days every owner knows." as a road of seven stops over one open day (December 2026).
   What it does: turns the seven day cards into tabs (the WAI-ARIA tabs pattern: arrow keys, Home and End move between
   the stops). While the card is in view, the days step on by themselves every six seconds and the yellow line fills
   toward the next stop; the pointer over the card or the keyboard inside it holds them; the Pause button stops them;
   any choice of his (a stop, an arrow, a key) stops them for good. A reader who asks for less motion gets no stepping
   and no movement: the days change only when he chooses. With the motion layer on (html.m-on and GSAP), a day slides
   in and its drawing draws itself; without it, the day simply changes.
   It reads the page's #days only. It keeps nothing and sends nothing. With scripts off, the seven days stand as cards. */
(function () {
  "use strict";
  var root = document.getElementById("days");
  if (!root) return;
  var html = document.documentElement;
  var stage = root.querySelector(".dy-stage"), road = root.querySelector(".dy-road"), controls = root.querySelector(".dy-controls");
  var tabs = [].slice.call(root.querySelectorAll(".dy-tab")), panels = [].slice.call(root.querySelectorAll(".dy-panel"));
  var count = root.querySelector(".dy-count b"), playBtn = root.querySelector(".dy-play");
  var prevBtn = root.querySelector(".dy-prev"), nextBtn = root.querySelector(".dy-next");
  if (!stage || !road || !tabs.length || tabs.length !== panels.length) return;

  var N = tabs.length, cur = 0, DWELL = 6000;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var auto = !still, held = false, inView = false, elapsed = 0, shown = 0, last = 0, raf = 0;
  function moving() { return !still && html.classList.contains("m-on") && window.gsap; }

  root.classList.add("dy-on");
  if (controls) controls.hidden = false;
  panels.forEach(function (p, i) { p.hidden = i !== 0; });
  if (playBtn) playBtn.setAttribute("aria-pressed", auto ? "false" : "true");

  /* ---------- one day opens ---------- */
  function select(i, byHim) {
    i = (i + N) % N;
    if (byHim) stopAuto();
    if (i === cur) return;
    var old = panels[cur], neu = panels[i], dir = i > cur ? 1 : -1, g = window.gsap;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle("is-past", k < i);
    });
    if (count) count.textContent = (i < 9 ? "0" : "") + (i + 1);
    if (moving()) {
      panels.forEach(function (p) { g.killTweensOf(p); g.killTweensOf(p.querySelectorAll("*")); if (p !== old && p !== neu) { p.hidden = true; g.set(p, { clearProps: "opacity,visibility,transform" }); } });
      g.to(old, { autoAlpha: 0, x: -36 * dir, duration: 0.35, ease: "power2.in", onComplete: function () { old.hidden = true; g.set(old, { clearProps: "opacity,visibility,transform" }); } });
      neu.hidden = false;
      g.fromTo(neu, { autoAlpha: 0, x: 48 * dir }, { autoAlpha: 1, x: 0, duration: 0.8, ease: "expo.out", delay: 0.18, clearProps: "transform" });
      g.fromTo(neu.querySelectorAll(".dy-num, .dy-who, h3, p"), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.06, delay: 0.24, clearProps: "transform,opacity,visibility" });
      if (window.DrawSVGPlugin) g.fromTo(neu.querySelectorAll(".dy-art [stroke]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut", stagger: 0.07, delay: 0.3 });
      g.fromTo(neu.querySelectorAll('.dy-art [fill="#F6CB15"]'), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.8, ease: "back.out(2.2)", delay: 0.85 });
      g.fromTo(neu.querySelector(".dy-art"), { rotation: -8 * dir, scale: 0.9 }, { rotation: 0, scale: 1, duration: 1, ease: "expo.out", delay: 0.2 });
    } else {
      old.hidden = true; neu.hidden = false;
    }
    cur = i; elapsed = 0;
    if (!raf) paint();
  }

  /* ---------- the yellow line: it reaches the open stop, and while the days step on it fills toward the next ---------- */
  function target() {
    var t = cur + (running() ? Math.min(1, elapsed / DWELL) : 0);
    return Math.min(1, t / (N - 1));
  }
  function paint() { shown = target(); road.style.setProperty("--p", shown.toFixed(4)); }
  function running() { return auto && !held && inView; }
  function frame(now) {
    var dt = last ? Math.min(64, now - last) : 16; last = now;
    if (running()) { elapsed += dt; if (elapsed >= DWELL) select(cur + 1, false); }
    var t = target();
    shown += still ? t - shown : (t - shown) * Math.min(1, dt / 90);
    road.style.setProperty("--p", shown.toFixed(4));
    raf = inView ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf && inView) { last = 0; raf = requestAnimationFrame(frame); } }

  function stopAuto() { auto = false; elapsed = 0; if (playBtn) playBtn.setAttribute("aria-pressed", "true"); }
  if (playBtn) playBtn.addEventListener("click", function () {
    if (auto) stopAuto(); else { auto = true; elapsed = 0; playBtn.setAttribute("aria-pressed", "false"); wake(); }
  });
  if (prevBtn) prevBtn.addEventListener("click", function () { select(cur - 1, true); });
  if (nextBtn) nextBtn.addEventListener("click", function () { select(cur + 1, true); });
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { select(i, true); }); });

  /* the tabs pattern: arrows, Home and End move between the stops and open the day */
  road.addEventListener("keydown", function (e) {
    var k = e.key, to = null;
    if (k === "ArrowRight" || k === "ArrowDown") to = cur + 1;
    else if (k === "ArrowLeft" || k === "ArrowUp") to = cur - 1;
    else if (k === "Home") to = 0;
    else if (k === "End") to = N - 1;
    if (to === null) return;
    e.preventDefault();
    select(to, true);
    tabs[cur].focus();
  });

  /* the pointer over the card, or the keyboard inside it, holds the days where they are */
  stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") held = true; });
  stage.addEventListener("pointerleave", function () { held = false; });
  root.addEventListener("focusin", function (e) { try { held = e.target.matches(":focus-visible"); } catch (x) { held = false; } }); /* the keyboard holds; a mouse press on Play does not */
  root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) held = false; });

  /* the days step on only while the card is in view */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { inView = e.isIntersecting; if (inView) wake(); });
    }, { threshold: 0.35 }).observe(stage);
  } else { inView = true; wake(); }
  paint();
})();
