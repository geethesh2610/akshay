/* room.js : the room's own small moves, and the one address into WhatsApp (step 4, November 26, 2026).
   What it does, in order:
     1. Greenlight rows light once, when half their screen is in view, 180ms apart (story motion, BRIEF.md point 8).
     2. In the 1 to 4 look, a drawing draws itself once, 600ms for its first stroke and 300ms for the others,
        150ms apart, the whole inside 900ms (story motion). Under reduced motion nothing is set.
     3. The touch example: the days on the range move the mark and the words (state change, 150ms on the mark).
     4. The road's seven stops open their row and move focus to its summary.
     5. Meet us scrolls to the close card and moves focus to its heading.
     6. The close button carries the room's code into its WhatsApp text.
   What reads it: room/index.html, with defer. What writes it: this build. Nothing here runs without data-look. */
(function () {
  "use strict";

  var html = document.documentElement;
  var look = html.getAttribute("data-look");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------ 1. the rows light once (story) ------------------------------ */
  function lightRows(svg) {
    var rows = svg.querySelectorAll(".glrow");
    for (var i = 0; i < rows.length; i++) {
      (function (row, step) {
        window.setTimeout(function () { row.classList.add("lit"); }, reduced ? 0 : step * 180);
      })(rows[i], i);
    }
  }

  var screens = document.querySelectorAll(".glsvg, .s-window svg");
  if (screens.length) {
    if ("IntersectionObserver" in window && !reduced) {
      var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          lightRows(entry.target);
          watcher.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      Array.prototype.forEach.call(screens, function (svg) { watcher.observe(svg); });
    } else {
      Array.prototype.forEach.call(screens, lightRows);
    }
  }

  /* ------------------------------ 2. the drawing plays, 1 to 4 look (story) ----------------- */
  /* story: the first stroke 600ms, the others 300ms each, 150ms apart; the whole inside 900ms.
     motion-ok: duration story drawing that plays by itself, BRIEF.md point 8 */
  function drawOnce(svg) {
    if (svg.getAttribute("data-drawn")) return;
    svg.setAttribute("data-drawn", "1");
    var paths = svg.querySelectorAll(".ink path:not(.go):not(.dash)");
    for (var i = 0; i < paths.length; i++) {
      var path = paths[i];
      if (path.classList.contains("go")) continue;
      var length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      path.animate(
        [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
        {
          duration: i === 0 ? 600 : 300,
          delay: Math.min(i, 4) * 150,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards"
        }
      );
    }
  }

  if (look === "small" && !reduced) {
    var plays = document.querySelectorAll(".draw-play");
    if (plays.length && "IntersectionObserver" in window) {
      var drawWatcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          drawOnce(entry.target);
          drawWatcher.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      Array.prototype.forEach.call(plays, function (svg) { drawWatcher.observe(svg); });
    } else if (plays.length) {
      html.classList.remove("draw-ready");
    }
  }

  /* ------------------------------ 3. the touch example (state) ------------------------------ */
  var range = document.getElementById("days");
  var out = document.getElementById("touch-out");
  var mark = document.querySelector(".touch-mark");
  if (range && out && mark) {
    var say = function () {
      var days = parseInt(range.value, 10);
      var cls = "touch-mark ";
      if (days > 30) {
        mark.setAttribute("class", cls + "is-ok");
        out.textContent = "In date. " + days + " days left.";
      } else if (days >= 0) {
        mark.setAttribute("class", cls + "is-soon");
        out.textContent = "Date coming. " + days + " days left.";
      } else {
        mark.setAttribute("class", cls + "is-miss");
        out.textContent = "Out of date for " + Math.abs(days) + " days. It shows as missing.";
      }
    };
    range.addEventListener("input", say);
    say();
  }

  /* ------------------------------ 4. a road stop opens its row ------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('.road-card a[href^="#m"]'), function (stop) {
    stop.addEventListener("click", function (event) {
      var row = document.querySelector(stop.getAttribute("href"));
      if (!row) return;
      event.preventDefault();
      row.open = true;
      row.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      var summary = row.querySelector("summary");
      if (summary) summary.focus({ preventScroll: true });
    });
  });

  /* ------------------------------ 5. Meet us goes to the close ------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('a[href="#close"]'), function (link) {
    link.addEventListener("click", function () {
      var heading = document.getElementById("close-h");
      if (heading) window.setTimeout(function () { heading.focus({ preventScroll: true }); }, 0);
    });
  });

  /* ------------------------------ 6. the close keeps the room's code ------------------------ */
  var room = html.getAttribute("data-room-id");
  if (room) {
    Array.prototype.forEach.call(document.querySelectorAll(".meet-end"), function (link) {
      link.href += "%20My%20room%20is%20" + encodeURIComponent(room) + ".";
    });
  }
})();
