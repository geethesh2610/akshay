/* home_motion.js : the home page's motion layer (December 2026). GSAP 3.13 with ScrollTrigger, SplitText, DrawSVG,
   MotionPath and CustomEase, and Lenis for smooth wheel scrolling, all from the CDN in the page's head.
   What it does:
     1. The intro: a short branded loader on a fresh arrival (a road line fills, a small truck drives it, the three
        promises turn over, the count reaches 100), then two curtains lift and the first screen opens: the photograph
        settles, the header drops in, the headline rises word by word and the Audit card arrives. Arriving from
        another page of this site skips the loader and plays only the opening.
     2. Every section heading rises line by line from a mask; the words, buttons and disclosures under it follow.
     3. Each section's own drawing builds itself: the three tiles draw, the weekly loop turns with a mark travelling it,
        the seven days draw along the scroll, the road and the route draw, the photographs open from a clip and drift.
     4. Micro-interactions: a smart sticky header with a scroll progress line, text roll and magnetic pull on buttons,
        a soft pointer light on tiles, 3D tilt on the Audit card and the Greenlight window, a sliding thumb on the
        fleet picker, and details that open and close with their height.
   Rules it keeps: nothing runs unless the head set html.m-on (motion allowed, scripts on, CDN loaded); every word is in
   the page before this runs; only transform, opacity and clip-path move; reveals play once; a visitor who asks for
   less motion gets the page exactly as before. It keeps nothing and sends nothing. */
(function () {
  "use strict";
  var html = document.documentElement;
  if (!html.classList.contains("m-on")) return;
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { bail(); return; }
  window.__primeMotion = true; /* tells the head's safety timer that the motion layer is alive */

  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin, window.CustomEase);
  gsap.config({ nullTargetWarn: false }); /* a drawing without a fill-only part simply has nothing to pop */
  if (window.CustomEase) window.CustomEase.create("prime", "0.19, 1, 0.22, 1");

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var full = html.classList.contains("m-load");
  if (full && !location.hash && "scrollRestoration" in history) { history.scrollRestoration = "manual"; window.scrollTo(0, 0); }

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* If anything throws, the page must simply show itself. */
  function bail(err) {
    if (err && window.console) console.error("home_motion:", err);
    html.classList.add("m-ready", "m-hero-done");
    html.classList.remove("m-load", "m-quick");
    var L = $(".m-loader"); if (L) L.remove();
    if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    if (window.gsap) window.gsap.set($$('main [style*="opacity"], main [style*="visibility"], main [style*="clip-path"], .bar-in > *'), { clearProps: "opacity,visibility,transform,clipPath" });
    html.classList.remove("m-on");
  }

  /* ------------------------------------------------------------------ smooth scroll */
  var lenis = null;
  function smooth() {
    if (!window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    if (full) lenis.stop();
    /* in-page links glide; links another script already handled are left alone */
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.classList.contains("skip")) return;
      var t = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -16, duration: 1.3 });
    });
  }

  /* ------------------------------------------------------------------ header */
  function header() {
    var bar = $(".bar"), sheet = document.getElementById("sheet");
    if (!bar) return;
    var line = document.createElement("span"); line.className = "m-progress"; line.setAttribute("aria-hidden", "true"); bar.appendChild(line);
    var setLine = gsap.quickSetter(line, "scaleX");
    var lastY = 0;
    function menuOpen() { return !!$('.menu-btn[aria-expanded="true"]') || (sheet && !sheet.hidden); }
    ST.create({
      start: 0, end: "max",
      onUpdate: function (self) {
        var y = self.scroll();
        setLine(self.progress);
        bar.classList.toggle("is-scrolled", y > 8);
        if (Math.abs(y - lastY) < 6) return;
        var down = y > lastY; lastY = y;
        if (down && y > 520 && !menuOpen() && !bar.contains(document.activeElement)) bar.classList.add("is-hidden");
        else if (!down || y <= 520) bar.classList.remove("is-hidden");
      }
    });
    bar.addEventListener("focusin", function () { bar.classList.remove("is-hidden"); });

    /* The three panels and the phone sheet open with motion; js/site.js still decides when. */
    $$(".panel").forEach(function (p) { gsap.set(p, { xPercent: -50, x: 0 }); });
    var mo = new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        var el = r.target;
        if (el.id === "sheet") { if (lenis) { if (el.hidden) lenis.start(); else lenis.stop(); } }
        if (el.hidden) return;
        if (el.classList.contains("panel")) {
          gsap.fromTo(el, { autoAlpha: 0, y: -10, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "prime", overwrite: true });
          gsap.fromTo(el.children, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "prime", stagger: 0.035, delay: 0.05, overwrite: true });
        } else if (el.id === "sheet") {
          gsap.fromTo($$("nav > *, .sheet-reach, .btn", el), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "prime", stagger: 0.05, overwrite: true, clearProps: "transform" });
        }
      });
    });
    $$(".panel").concat(sheet ? [sheet] : []).forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["hidden"] }); });
    if (sheet) sheet.setAttribute("data-lenis-prevent", "");
  }

  /* ------------------------------------------------------------------ micro-interactions */
  function rollText(el) {
    if (el.querySelector(".roll") || el.children.length) return; /* only buttons whose label is plain text */
    var t = el.textContent.trim(); if (!t) return;
    el.textContent = "";
    var r = document.createElement("span"), a = document.createElement("span"), b = document.createElement("span");
    r.className = "roll"; a.className = "roll-a"; b.className = "roll-b"; a.textContent = t; b.textContent = t; b.setAttribute("aria-hidden", "true");
    r.appendChild(a); r.appendChild(b); el.appendChild(r);
    if (!el.classList.contains("hc-go")) el.classList.add("has-roll");
  }
  function press(el) {
    el.addEventListener("pointerdown", function () { gsap.to(el, { scale: 0.96, duration: 0.18, ease: "power2.out", overwrite: "auto" }); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      el.addEventListener(ev, function () { gsap.to(el, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)", overwrite: "auto" }); });
    });
  }
  function magnet(el, k) {
    var xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" }), yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
    var label = el.querySelector(".roll");
    var lx = label ? gsap.quickTo(label, "x", { duration: 0.7, ease: "power3.out" }) : null;
    var ly = label ? gsap.quickTo(label, "y", { duration: 0.7, ease: "power3.out" }) : null;
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * k); yTo(dy * k); if (lx) { lx(dx * k * 0.5); ly(dy * k * 0.5); }
    });
    el.addEventListener("pointerleave", function () { xTo(0); yTo(0); if (lx) { lx(0); ly(0); } });
  }
  function spot(el) {
    el.classList.add("m-spot");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }
  function tilt(el, max, onMove) {
    var rx = gsap.quickTo(el, "rotationX", { duration: 0.9, ease: "power3.out" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3.out" });
    var host = el.parentNode;
    host.addEventListener("pointermove", function (e) {
      if (el.__lock) return;
      var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * max); rx(-py * max); if (onMove) onMove(px, py);
    });
    host.addEventListener("pointerleave", function () { rx(0); ry(0); if (onMove) onMove(0, 0); });
  }
  function interactions() {
    $$(".btn, .bar-go, .pill, .hc-go").forEach(rollText);
    $$(".btn, .bar-go, .pill").forEach(press);
    if (fine) {
      $$(".bar-go, .btn-go, .close .btn").forEach(function (b) { magnet(b, 0.28); });
      $$(".three-tile, .plan, .hw-tiles li").forEach(spot);
      var card = $("a.hero-card:not(.hc-off)");
      if (card && !card.hidden) {
        var clock = $(".hc-clock", card), cr = clock ? gsap.quickTo(clock, "rotation", { duration: 1, ease: "power3.out" }) : null;
        tilt(card, 7, function (px) { if (cr) cr(px * 16); });
      }
      /* the daily game's icons draw again under the pointer */
      $$(".hw-tiles li").forEach(function (li) {
        var strokes = $$("svg path, svg circle", li);
        li.addEventListener("pointerenter", function () {
          gsap.fromTo(strokes, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, ease: "power2.inOut", stagger: 0.05, overwrite: true });
        });
      });
    }
  }

  /* ------------------------------------------------------------------ details that open with their height */
  function disclosures() {
    $$("main details, .sheet details").forEach(function (d) {
      if (d.closest(".sy")) return; /* the say yes notice is opened by its own script */
      var sum = d.querySelector(":scope > summary"); if (!sum) return;
      var body = document.createElement("div"); body.className = "d-body";
      while (sum.nextSibling) body.appendChild(sum.nextSibling);
      d.appendChild(body);
      sum.addEventListener("click", function (e) {
        e.preventDefault();
        var closing = d.classList.contains("is-closing");
        gsap.killTweensOf(body);
        if (!d.open || closing) {
          d.classList.remove("is-closing"); d.open = true; body.classList.add("is-moving");
          gsap.fromTo(body, { height: closing ? body.offsetHeight : 0, autoAlpha: closing ? gsap.getProperty(body, "opacity") : 0 },
            { height: "auto", autoAlpha: 1, duration: 0.65, ease: "prime", onComplete: function () { body.classList.remove("is-moving"); gsap.set(body, { clearProps: "height,opacity,visibility" }); } });
          gsap.fromTo(body.children, { y: 10 }, { y: 0, duration: 0.65, ease: "prime", stagger: 0.04, clearProps: "transform" });
        } else {
          d.classList.add("is-closing"); body.classList.add("is-moving");
          gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.45, ease: "power3.inOut", onComplete: function () {
            d.open = false; d.classList.remove("is-closing"); body.classList.remove("is-moving"); gsap.set(body, { clearProps: "height,opacity,visibility" });
            ST.refresh();
          } });
        }
      });
      d.addEventListener("toggle", function () { if (!d.classList.contains("is-closing")) ST.refresh(); });
    });
  }

  /* ------------------------------------------------------------------ the fleet picker's sliding thumb */
  function fleetThumb() {
    $$(".fleet-block .fp-row").forEach(function (row) {
      var th = document.createElement("span"); th.className = "fp-thumb"; th.setAttribute("aria-hidden", "true");
      row.insertBefore(th, row.firstChild); row.classList.add("has-thumb");
      var shown = false;
      function sync(instant) {
        var inp = $("input:checked", row), lab = inp && inp.closest(".fp-ans");
        if (!lab) { gsap.to(th, { autoAlpha: 0, scale: 0.92, duration: 0.3, ease: "power2.out" }); shown = false; return; }
        var v = { x: lab.offsetLeft, width: lab.offsetWidth, autoAlpha: 1, scale: 1 };
        if (instant || !shown) gsap.set(th, v); else gsap.to(th, Object.assign(v, { duration: 0.7, ease: "prime", overwrite: true }));
        shown = true;
      }
      gsap.set(th, { autoAlpha: 0 });
      sync(true);
      row.addEventListener("change", function () { sync(false); });
      window.addEventListener("sitememory:change", function () { sync(false); });
      window.addEventListener("resize", function () { sync(true); });
    });
  }

  /* ------------------------------------------------------------------ the intro */
  function loader() {
    return new Promise(function (resolve) {
      var L = $(".m-loader");
      if (!L) { resolve(); return; }
      var panel = $(".ml-panel", L), curtain = $(".ml-curtain", L), fill = $(".ml-fill", L), truck = $(".ml-truck", L);
      var count = $(".ml-count b", L), words = $$(".ml-words span", L), track = $(".ml-track", L);
      var p = { v: 0 }, at = -1, w = track.offsetWidth;
      gsap.set(words, { y: 0, yPercent: 110 }); /* GSAP takes over the CSS start position */
      function phrase(i) {
        if (i === at) return;
        if (at >= 0) gsap.to(words[at], { yPercent: -110, duration: 0.6, ease: "prime" });
        gsap.fromTo(words[i], { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: "prime" });
        at = i;
      }
      function render() {
        var k = p.v / 100;
        gsap.set(fill, { scaleX: k }); gsap.set(truck, { x: k * w });
        count.textContent = Math.round(p.v);
        phrase(p.v < 34 ? 0 : p.v < 67 ? 1 : 2);
      }
      gsap.from($$(".ml-center > *, .ml-meta > *", L), { y: 24, autoAlpha: 0, duration: 1, ease: "prime", stagger: 0.08 });
      render();

      /* what the first screen needs: its photograph decoded and the type loaded (never more than five seconds) */
      var img = $(".hero-frame img");
      var pic = img ? (img.decode ? img.decode().catch(function () {}) : new Promise(function (r) { if (img.complete) r(); else { img.onload = r; img.onerror = r; } })) : Promise.resolve();
      var type = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      var ready = Promise.race([Promise.all([pic, type]), wait(5000)]);

      var run = gsap.to(p, { v: 88, duration: 1.6, ease: "power2.inOut", onUpdate: render });
      Promise.all([ready, wait(1600)]).then(function () {
        run.kill();
        gsap.to(p, { v: 100, duration: 0.5, ease: "power2.out", onUpdate: render, onComplete: function () {
          var tl = gsap.timeline({ onComplete: function () {
            L.remove(); html.classList.remove("m-load"); if (lenis) lenis.start();
            ST.refresh(); /* the scrollbar is back now, so every line may have moved: measure again */
          } });
          tl.to($$(".ml-center, .ml-meta", L), { y: -36, autoAlpha: 0, duration: 0.55, ease: "power3.in", stagger: 0.04 })
            .to(panel, { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, 0.3)
            .to(curtain, { yPercent: -100, duration: 1.15, ease: "expo.inOut" }, 0.44)
            .add(resolve, 0.72);
        } });
      });
    });
  }

  /* A clip that opens evenly from all four sides. GSAP is not handed the clip-path string itself: the browser shortens
     inset(9% 8% 9% 8%) to inset(9% 8%), and a short start cannot be matched number for number with a long end, which
     left the bottom and left edges unanimated (the frame opened from one corner). Here the four edges and the corner
     radius are plain numbers, and the full inset() is written on every frame. from and to are [top, right, bottom,
     left] in percent and the radius in px; vars are the tween's own (duration, ease, scrollTrigger); clear: true takes
     the clip off at the end. */
  function inset(targets, from, to, vars) {
    var els = [].concat(targets).filter(Boolean), o = { t: from[0], r: from[1], b: from[2], l: from[3], k: from[4] };
    function paint() { var v = "inset(" + o.t + "% " + o.r + "% " + o.b + "% " + o.l + "% round " + o.k + "px)"; els.forEach(function (e) { e.style.clipPath = v; }); }
    paint();
    var clear = vars.clear; delete vars.clear;
    return gsap.to(o, Object.assign({ t: to[0], r: to[1], b: to[2], l: to[3], k: to[4], onUpdate: paint,
      onComplete: clear ? function () { els.forEach(function (e) { e.style.clipPath = ""; }); } : paint }, vars));
  }

  function opening() {
    var hero = $(".hero"); if (!hero) { html.classList.add("m-ready", "m-hero-done"); return; }
    var img = $(".hero-frame img", hero), words = $(".hero-words", hero);
    var lines = $$("h1 > span:not(#pom)", words);
    var split = window.SplitText.create(lines, { type: "words", mask: "words", aria: "none" });
    var pom = $$("#pom .bw", words);
    var barItems = $$(".bar-in > *");
    var card = $(".hero-card:not([hidden]):not(.hc-off)", hero);

    gsap.set(split.words, { yPercent: 115 });
    gsap.set(pom, { yPercent: 60, autoAlpha: 0 });
    gsap.set(barItems, { y: -22, autoAlpha: 0 });
    if (card) gsap.set(card, { y: 48, autoAlpha: 0 });
    gsap.set(img, { scale: full ? 1.32 : 1.16 });
    html.classList.add("m-ready");

    var s = full ? 1 : 0.7;
    var tl = gsap.timeline({ defaults: { ease: "prime" } });
    tl.add(inset(hero, full ? [9, 8, 9, 8, 40] : [2, 2, 2, 2, 28], [0, 0, 0, 0, 0], { duration: 1.7 * s, ease: "expo.inOut", clear: true }), 0)
      .to(img, { scale: REST, duration: 2.4 * s }, 0.1)
      .to(barItems, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.06, clearProps: "transform" }, 0.55 * s)
      .to(split.words, { yPercent: 0, duration: 1.25, stagger: 0.075 }, 0.6 * s)
      .to(pom, { yPercent: 0, autoAlpha: 1, duration: 1.3, stagger: 0.1 }, 0.95 * s)
      .add(function () { html.classList.add("m-hero-done"); }, 1.05 * s);
    if (card) tl.to(card, { y: 0, autoAlpha: 1, duration: 1.3 }, 1.35 * s);
    tl.add(function () { split.revert(); }); /* the headline returns to plain words once it stands */

    /* Scrolling away, the photograph drifts a little slower than the page and the words lift a little faster. The
       photograph rests at a scale with room for its drift (REST), so its frame never shows an empty edge, and the words
       never fade, so the first screen is whole whenever it is in view. The lift rides the CSS translate property
       (css/home_motion.css), because the peacock rule already runs a CSS animation on transform. */
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: DRIFT, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo($$(":scope > *", words), { "--py": "0px" }, { "--py": "-56px", ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }
  /* The hero photograph rests 8% larger than its frame: 4% spare at each edge, and it drifts at most 3.5%. */
  var REST = 1.08, DRIFT = 3.5;

  /* ------------------------------------------------------------------ section reveals */
  /* Every one-shot reveal starts when the browser itself reports its part on screen (IntersectionObserver), with its top
     about 84% down the screen, so it plays where the eye already is. The browser measures this on every frame from the
     real layout, so no change of height above (type arriving, a photograph, an answer opening, the scrollbar) can make
     a part further down fire early, late, or out of sight. A sweep after each scroll stops plays at once anything a fast
     scroll or a jump carried past its moment, so nothing can stay hidden behind the reader. ScrollTrigger is kept only
     for what follows the scroll continuously (drifts, the frames widening, the header's line). */
  var watched = [];
  var seer = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) fire(e.target); });
  }, { rootMargin: "0px 0px -16% 0px" }) : null;
  function fire(el) {
    if (el.__seen) return;
    el.__seen = true;
    if (seer) seer.unobserve(el);
    (el.__then || []).forEach(function (f) { f(); });
    el.__then = null;
  }
  function whenSeen(el, fn) {
    if (!el) return;
    if (el.__seen) { fn(); return; }
    (el.__then = el.__then || []).push(fn);
    if (!el.__watching) { el.__watching = true; watched.push(el); if (seer) seer.observe(el); }
  }
  function sweep() {
    watched.forEach(function (el) { if (!el.__seen && el.getBoundingClientRect().top < innerHeight * 0.86) fire(el); });
  }
  /* a timeline that waits, set in its first frame, and plays once when its part is seen */
  function onSeen(el) { var tl = gsap.timeline({ paused: true }); whenSeen(el, function () { tl.play(); }); return tl; }

  /* A plain paragraph of a section's words (no link or mark inside) rises line by line, like its heading. */
  var TEXT = "main .hook > p, main .cb-words > p, main .close-words > p, main .proof-lines > p";
  function lineable(p) {
    return p.matches(TEXT) && !p.children.length && !p.closest(".hero, .how-lines") && !p.classList.contains("quiet") && p.textContent.trim().length > 0;
  }
  function splitRise(el, dist, dur, stag, delay) {
    window.SplitText.create(el, { type: "lines", mask: "lines", tag: "span", linesClass: "m-line", aria: "none", autoSplit: true, onSplit: function (self) {
      /* a split again after it played (a resize) stands whole; a split before it played waits for its moment */
      el.__a = gsap.from(self.lines, { yPercent: dist, duration: dur, ease: "prime", stagger: stag, delay: delay, paused: !el.__seen });
      return el.__a;
    } });
    whenSeen(el, function () { if (el.__a) el.__a.play(); });
  }
  function headings() {
    $$("main h2").forEach(function (h) { if (!h.closest(".hero, .sy")) splitRise(h, 115, 1.25, 0.09, 0); });
    $$(TEXT).filter(lineable).forEach(function (p) {
      gsap.set(p, { autoAlpha: 1 }); /* it was held hidden until its lines exist */
      splitRise(p, 105, 1.1, 0.07, 0.15);
    });
  }

  /* Everything else under a heading (disclosures, buttons, pickers, lists) rises and fades in, in turn. */
  var queue = [], queued = 0;
  function show(el) {
    queue.push(el);
    if (queued) return;
    queued = requestAnimationFrame(function () {
      queued = 0;
      gsap.to(queue.splice(0), { autoAlpha: 1, y: 0, duration: 1.1, ease: "prime", stagger: 0.07, overwrite: true, clearProps: "opacity,visibility,transform" });
    });
  }
  function groups() {
    var items = [];
    $$("main .hook, main .cb-words, main .close-words, main .proof-lines, main .fleet-block, main .how-game").forEach(function (c) {
      if (c.closest(".hero") || c.classList.contains("how-lines")) return;
      [].forEach.call(c.children, function (ch) {
        if (/^H[23]$/.test(ch.tagName) || ch.matches(".how-l2, .how-l3, .fp-forget, .hw-tiles, script, .btns") || ch.hidden) return;
        items.push(ch);
      });
    });
    $$("main .btns > *, main > section > .wrap > .more.centre, main .doors, main .reviews, .foot-id, .foot-main .foot-col").forEach(function (el) { if (items.indexOf(el) < 0) items.push(el); });
    /* paragraphs that will rise line by line wait hidden (no flash) until headings() splits them */
    var lines = items.filter(lineable);
    items = items.filter(function (el) { return lines.indexOf(el) < 0; });
    gsap.set(lines, { autoAlpha: 0 });
    gsap.set(items, { autoAlpha: 0, y: 28 });
    items.forEach(function (el) { whenSeen(el, function () { show(el); }); });
  }

  /* a framed photograph opens from a clip, its picture settling inside, then drifts with the scroll */
  function clipOpen(frame, from, opts) {
    var img = $("img", frame), tl = onSeen(frame);
    tl.add(inset(frame, from, [0, 0, 0, 0, 0], { duration: 1.6, ease: "expo.inOut", clear: true }), 0);
    if (img) tl.fromTo(img, { scale: 1.35 }, { scale: (opts && opts.rest) || 1, duration: 2, ease: "prime" }, 0);
    if (img && opts && opts.drift) gsap.fromTo(img, { yPercent: -opts.drift }, { yPercent: opts.drift, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
    return tl;
  }

  /* While an entrance plays, the part's own CSS transitions on transform stand aside (they would smear each frame) */
  function entering(el, tl) {
    el.setAttribute("data-entering", "");
    tl.eventCallback("onComplete", function () { el.removeAttribute("data-entering"); });
    return tl;
  }

  function sections() {
    /* The three: tiles rise, their drawings draw */
    var band = $(".three-band");
    if (band) {
      var tiles = $$(".three-tile", band), tl3 = onSeen(band);
      tl3.from(tiles, { y: 70, autoAlpha: 0, duration: 1.3, ease: "prime", stagger: 0.12, clearProps: "transform,opacity,visibility" }, 0);
      tiles.forEach(function (t, i) {
        var svg = $("svg", t); if (!svg) return;
        tl3.from($$("[stroke]", svg), { drawSVG: "0%", duration: 1.3, ease: "power2.inOut", stagger: 0.05 }, 0.2 + i * 0.12);
        tl3.from($$("[fill]:not([stroke])", svg), { scale: 0, transformOrigin: "50% 50%", duration: 0.9, ease: "back.out(1.7)", stagger: 0.08 }, 0.7 + i * 0.12);
        tl3.from($$(".three-name, .three-line", t), { y: 14, autoAlpha: 0, duration: 0.9, ease: "prime", stagger: 0.06 }, 0.45 + i * 0.12);
      });
    }

    /* Peace of mind: the frame widens to the page as it arrives, the dawn settles (follows the scroll) */
    var frame = $(".peace-space .cb-frame");
    if (frame) {
      inset(frame, [7, 6, 7, 6, 56], [0, 0, 0, 0, 28], { ease: "none", scrollTrigger: { trigger: frame, start: "top 96%", end: "top 22%", scrub: true } });
      gsap.fromTo($(".cb-photo", frame), { scale: 1.24 }, { scale: 1.04, ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
    }

    /* Greenlight: the field opens, the window rises and settles in 3D, then answers the pointer */
    var stage = $(".greenlight .gl-stage");
    if (stage) {
      var win = $(".gl-window", stage), photo = $(".gl-photo", stage), tlg = onSeen(stage);
      win.__lock = true;
      tlg.add(inset(stage, [10, 10, 10, 10, 32], [0, 0, 0, 0, 20], { duration: 1.6, ease: "expo.inOut", clear: true }), 0)
         .fromTo(photo, { scale: 1.4 }, { scale: 1.12, duration: 2.2, ease: "prime" }, 0)
         .fromTo(win, { y: 90, rotationX: 16, autoAlpha: 0 }, { y: 0, rotationX: 0, autoAlpha: 1, duration: 1.6, ease: "prime", onComplete: function () { win.__lock = false; } }, 0.35);
      gsap.fromTo(photo, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: true } });
      if (fine) tilt(win, 6);
    }

    /* Proof: the office opens from below, and the years count up */
    var proofFig = $(".proof-figure");
    if (proofFig) clipOpen(proofFig, [100, 0, 0, 0, 0]);
    var big = document.getElementById("proof-h");
    if (big && /^\s*18\s+years\s*$/.test(big.textContent)) {
      big.innerHTML = '<span class="m-n">18</span> years';
      var n = $(".m-n", big), o = { v: 0 };
      n.textContent = "0";
      onSeen(big).to(o, { v: 18, duration: 1.8, ease: "power3.out", onUpdate: function () { n.textContent = Math.round(o.v); } });
    }

    /* The weekly check: the loop turns into place, its three steps pop, a yellow mark travels it for good */
    var cyc = $(".cycle svg");
    if (cyc) {
      var ring = $("circle[stroke-dasharray]", cyc), arrows = $$(":scope > path", cyc), nodes = $$(":scope > g", cyc), labels = $$(":scope > text", cyc);
      var tlc = onSeen(cyc);
      tlc.from(ring, { rotation: -140, svgOrigin: "260 225", autoAlpha: 0, duration: 1.8, ease: "prime" }, 0)
         .from(nodes, { scale: 0, transformOrigin: "50% 50%", duration: 1, ease: "back.out(1.8)", stagger: 0.2 }, 0.2)
         .from(labels, { y: 12, autoAlpha: 0, duration: 0.9, ease: "prime", stagger: 0.2 }, 0.45)
         .from(arrows, { rotation: -30, svgOrigin: "260 225", autoAlpha: 0, duration: 1.3, ease: "prime", stagger: 0.2 }, 0.55);
      if (window.MotionPathPlugin && nodes.length) {
        var dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("r", "8"); dot.setAttribute("class", "m-cycle-dot");
        cyc.insertBefore(dot, nodes[0]);
        var travel = gsap.to(dot, { motionPath: { path: "M260,75 A150,150 0 1,1 259.99,75" }, duration: 8, ease: "none", repeat: -1, paused: true });
        tlc.from(dot, { scale: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2)" }, 1.4);
        ST.create({ trigger: cyc, start: "top bottom", end: "bottom top", onToggle: function (self) { if (self.isActive) travel.play(); else travel.pause(); } });
      }
    }

    /* The thin layer: the daily game's tiles rise and their icons draw; the fail line lights word by word */
    var hw = $$(".hw-tiles li");
    if (hw.length) {
      onSeen(hw[0].parentNode)
        .from(hw, { y: 50, autoAlpha: 0, duration: 1.2, ease: "prime", stagger: 0.1, clearProps: "transform,opacity,visibility" }, 0)
        .from($$("svg path, svg circle", hw[0].parentNode), { drawSVG: "0%", duration: 1.1, ease: "power2.inOut", stagger: 0.03 }, 0.25);
    }
    var fail = $("main .fail-line");
    if (fail) {
      var fw = window.SplitText.create(fail, { type: "words", aria: "none" });
      onSeen(fail).fromTo(fw.words, { opacity: 0.12, y: 10 }, { opacity: 1, y: 0, duration: 0.9, ease: "prime", stagger: 0.11 });
    }

    /* Days every owner knows: the card rises, the seven stops pop in along the road one after another, then the open
       day arrives and its drawing draws itself (js/home_days.js runs the road after that) */
    var dyStage = $(".days .dy-stage");
    if (dyStage) {
      var dyOpen = $(".dy-panel:not([hidden])", dyStage);
      var tld = entering(dyStage, onSeen(dyStage));
      tld.from(dyStage, { y: 70, autoAlpha: 0, duration: 1.3, ease: "prime", clearProps: "transform,opacity,visibility" }, 0)
         .from($$(".dy-track", dyStage), { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "expo.inOut" }, 0.25)
         .from($$(".dy-dot", dyStage), { scale: 0, duration: 0.8, ease: "back.out(2.4)", stagger: 0.08, clearProps: "transform" }, 0.4)
         .from($$(".dy-name", dyStage), { y: 10, autoAlpha: 0, duration: 0.8, ease: "prime", stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.5);
      if (dyOpen) {
        tld.from($$(".dy-num, .dy-who, h3, p", dyOpen), { y: 26, autoAlpha: 0, duration: 1, ease: "prime", stagger: 0.07, clearProps: "transform,opacity,visibility" }, 0.7)
           .from($$(".dy-art [stroke]", dyOpen), { drawSVG: "0%", duration: 1.2, ease: "power2.inOut", stagger: 0.07 }, 0.8)
           .from($$('.dy-art [fill="#F6CB15"]', dyOpen), { scale: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "back.out(2.2)" }, 1.4);
      }
      tld.from($$(".days .dy-controls > *"), { y: 16, autoAlpha: 0, duration: 0.8, ease: "prime", stagger: 0.06, clearProps: "transform,opacity,visibility" }, 0.5);
    }

    /* How it starts: the line between the three stops draws, each stop pops as the line reaches it, the cards rise
       and their photographs settle */
    var st = $(".starts .st-steps");
    if (st) {
      entering(st, onSeen(st))
        .fromTo(st, { "--line-p": 0 }, { "--line-p": 1, duration: 1.6, ease: "power2.inOut" }, 0.2)
        .from($$(".st-node", st), { scale: 0, rotation: -90, duration: 0.9, ease: "back.out(2.2)", stagger: 0.55, clearProps: "transform" }, 0)
        .from($$(".st-card", st), { y: 80, autoAlpha: 0, duration: 1.4, ease: "prime", stagger: 0.18, clearProps: "transform,opacity,visibility" }, 0.15)
        .from($$(".st-photo img", st), { scale: 1.3, duration: 2, ease: "prime", stagger: 0.18, clearProps: "transform" }, 0.15)
        .from($$(".st-tag", st), { y: 16, autoAlpha: 0, duration: 0.9, ease: "prime", stagger: 0.18, clearProps: "transform,opacity,visibility" }, 0.7)
        .from($$(".st-k, .st-words h3, .st-words p, .st-go", st), { y: 14, autoAlpha: 0, duration: 0.9, ease: "prime", stagger: 0.05, clearProps: "transform,opacity,visibility" }, 0.6);
    }

    /* Why: the valley opens from the left and drifts; each ruled line draws, then its words */
    var whyPhoto = $(".why-photo");
    if (whyPhoto) clipOpen(whyPhoto, [0, 100, 0, 0, 0], { rest: 1.1, drift: 4 });
    var ruled = $$(".ruled li");
    if (ruled.length) {
      onSeen(ruled[0].parentNode)
        .fromTo(ruled, { "--s": 0 }, { "--s": 1, duration: 1.2, ease: "expo.inOut", stagger: 0.12 }, 0)
        .from(ruled, { x: -18, autoAlpha: 0, duration: 1.1, ease: "prime", stagger: 0.12, clearProps: "transform,opacity,visibility" }, 0.25);
    }

    /* Ways: the road draws across, its three stops pop, the plans rise */
    $$(".road svg").forEach(function (svg) {
      var paths = $$(":scope > path", svg), stops = $$(".road-stops circle", svg), labs = $$(".road-l text", svg);
      var tlw = onSeen(svg);
      if (paths[0]) tlw.from(paths[0], { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" }, 0);
      if (paths[1]) tlw.from(paths[1], { autoAlpha: 0, duration: 0.6 }, 1.2);
      tlw.from(stops, { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(2.6)", stagger: 0.35 }, 0.35)
         .from(labs, { autoAlpha: 0, y: 10, duration: 0.7, ease: "prime", stagger: 0.35 }, 0.45);
    });
    var plans = $$(".cards.plans .plan");
    if (plans.length) onSeen(plans[0].parentNode).from(plans, { y: 70, autoAlpha: 0, duration: 1.3, ease: "prime", stagger: 0.12, clearProps: "transform,opacity,visibility" });

    /* Filings: one road from Alberta to the United States draws, each stop checks off */
    var route = $(".route svg");
    if (route) {
      var rp = $$(":scope > path", route);
      onSeen(route)
        .from(rp[0], { drawSVG: "0%", duration: 1.8, ease: "power2.inOut" }, 0)
        .from(rp[1], { autoAlpha: 0, duration: 0.6 }, 1.4)
        .from($$(".route-stop circle", route), { scale: 0, transformOrigin: "50% 50%", duration: 0.9, ease: "back.out(2)", stagger: 0.35 }, 0.2)
        .from(rp[2], { drawSVG: "0%", duration: 1.2, ease: "power2.out" }, 0.9)
        .from($$("text", route), { autoAlpha: 0, x: -10, duration: 0.9, ease: "prime", stagger: 0.3 }, 0.5);
    }

    /* Questions: the office photograph opens from below and drifts */
    var faqPhoto = $(".faq-photo");
    if (faqPhoto) clipOpen(faqPhoto, [100, 0, 0, 0, 0], { rest: 1.1, drift: 4 });

    /* The films: the dark screen rises, its photograph settles, the play mark pops and the four rows follow in turn */
    var films = $(".fm-box");
    if (films) {
      onSeen(films)
        .from(films, { y: 70, autoAlpha: 0, duration: 1.3, ease: "prime", clearProps: "transform,opacity,visibility" }, 0)
        .from($(".fm-poster", films), { scale: 1.25, duration: 2, ease: "prime", clearProps: "transform" }, 0)
        .from($(".fm-play", films), { scale: 0, duration: 0.9, ease: "back.out(2)", clearProps: "transform" }, 0.5)
        .from($$(".fm-list > li", films), { x: 28, autoAlpha: 0, duration: 1.1, ease: "prime", stagger: 0.09, clearProps: "transform,opacity,visibility" }, 0.35);
    }

    /* The close: like the dawn road, the frame widens to the page as it arrives and the highway settles (follows the scroll) */
    var closeFrame = $(".close-frame"), closeImg = $(".close-frame img");
    if (closeFrame) inset([closeFrame, $(".close-words")], [7, 6, 7, 6, 56], [0, 0, 0, 0, 24], { ease: "none",
      scrollTrigger: { trigger: ".close", start: "top 96%", end: "top 20%", scrub: true } });
    if (closeImg) gsap.fromTo(closeImg, { scale: 1.28 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".close", start: "top bottom", end: "top top", scrub: true } });

    /* Talk to our team: the card rises, its two ways pop in */
    var sy = $(".sy-endsec .sy-end");
    if (sy) {
      onSeen(sy)
        .from(sy, { y: 60, autoAlpha: 0, duration: 1.3, ease: "prime", clearProps: "transform,opacity,visibility" }, 0)
        .from($$(".sy-end-icons > span", sy), { scale: 0, rotation: -40, duration: 0.9, ease: "back.out(2)", stagger: 0.1 }, 0.3);
    }

    /* The foot's Audit entry opens from its centre and its clock turns in */
    var fa = $(".foot-audit");
    if (fa) {
      onSeen(fa)
        .add(inset(fa, [0, 45, 0, 45, 20], [0, 0, 0, 0, 20], { duration: 1.4, ease: "expo.inOut", clear: true }), 0)
        .from($(".fa-photo", fa), { scale: 1.4, duration: 2, ease: "prime" }, 0)
        .from($(".fa-clock", fa), { rotation: -200, scale: 0.4, autoAlpha: 0, duration: 1.4, ease: "prime" }, 0.45)
        .from($$(".fa-words, .fa-btn", fa), { x: -24, autoAlpha: 0, duration: 1.1, ease: "prime", stagger: 0.1 }, 0.6);
    }
  }

  /* ------------------------------------------------------------------ start */
  function start() {
    try {
      smooth();
      header();
      disclosures();
      interactions();
      fleetThumb();
      groups();
      sections();
      /* the sweep: after each scroll stops, and once the page has loaded */
      var still = 0;
      window.addEventListener("scroll", function () { clearTimeout(still); still = setTimeout(sweep, 140); }, { passive: true });
      if (!seer) sweep();
      /* the continuous, scroll-following parts measure again whenever the page's height changes */
      if ("ResizeObserver" in window) {
        var lastH = 0, timer = 0;
        new ResizeObserver(function () {
          var h = document.body.offsetHeight; if (Math.abs(h - lastH) < 2) return; lastH = h;
          clearTimeout(timer); timer = setTimeout(function () { ST.refresh(); }, 200);
        }).observe(document.body);
      }
      var type = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      /* headings are split into lines once the type is in, so the lines are measured in the real font */
      Promise.race([type, wait(2500)]).then(function () { try { headings(); ST.refresh(); } catch (e) { bail(e); } });
      var go = function () { try { opening(); } catch (e) { bail(e); } };
      if (full) loader().then(go);
      else { var L = $(".m-loader"); if (L) L.remove(); Promise.race([type, wait(600)]).then(go); }
      window.addEventListener("load", function () { ST.refresh(); sweep(); });
    } catch (e) { bail(e); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
