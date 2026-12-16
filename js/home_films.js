/* home_films.js : the films on the home page (index.html, #films).
   What it does: the large screen holds the first film's player; a tap on a row in the list puts that film there instead.
   Nothing plays by itself: the visitor presses play, and the player has its own controls (sound, pause, full screen).
   The rows are the only source. To add a film, copy a row (li) in index.html; a long list scrolls beside the screen.
   Links it shows in place: YouTube, Vimeo, and .mp4 or .webm files. Any other link opens in a new tab, as it does with
   scripts off. YouTube shows "Error 153" when the page is opened from a folder (file://); from a web address it plays. */
(function () {
  "use strict";
  var box = document.querySelector(".fm-box"); if (!box) return;
  var stage = box.querySelector(".fm-stage"), screen = box.querySelector(".fm-screen");
  var items = [].slice.call(box.querySelectorAll(".fm-item")), player = null;
  if (!items.length) return;

  function makePlayer(url, title) {
    var m, src, el;
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url))) src = "https://www.youtube.com/embed/" + m[1] + "?rel=0&playsinline=1";
    else if ((m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/.exec(url))) src = "https://player.vimeo.com/video/" + m[1] + "?dnt=1" + (m[2] ? "&h=" + m[2] : "");
    if (src) {
      el = document.createElement("iframe");
      el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      el.allowFullscreen = true;
      el.loading = "lazy"; /* YouTube is asked only when the section comes near */
      el.referrerPolicy = "strict-origin-when-cross-origin";
      el.src = src;
    } else if (/\.(mp4|webm)(?:[?#]|$)/i.test(url)) {
      el = document.createElement("video");
      el.controls = true; el.preload = "metadata"; el.playsInline = true;
      el.src = url;
    } else return null;
    el.title = title;
    return el;
  }

  /* put a row's film on the large screen, its photograph showing */
  function choose(item) {
    if (player) { player.remove(); player = null; }
    screen.hidden = false;
    items.forEach(function (i) { if (i === item) i.setAttribute("aria-current", "true"); else i.removeAttribute("aria-current"); });
    screen.href = item.href;
    var img = screen.querySelector(".fm-poster"), poster = item.getAttribute("data-poster");
    if (poster && img.getAttribute("src") !== poster) img.src = poster;
    [".fm-k", ".fm-t", ".fm-d"].forEach(function (c) { screen.querySelector(c).textContent = item.querySelector(c).textContent; });
    screen.setAttribute("aria-label", "Play: " + item.querySelector(".fm-t").textContent);
  }

  /* put a row's film on the large screen, ready but not playing */
  function show(item) {
    var next = makePlayer(item.href, item.querySelector(".fm-t").textContent);
    if (!next) return false;
    choose(item);
    player = next;
    stage.appendChild(player);
    screen.hidden = true;
    return true;
  }

  items.forEach(function (item) {
    item.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; /* a new tab, when he asks for one */
      if (player && item.hasAttribute("aria-current")) { e.preventDefault(); return; } /* already there: do not restart it */
      if (!show(item)) return;
      e.preventDefault();
      var top = stage.getBoundingClientRect().top;
      if (top < 88) window.scrollBy({ top: top - 88, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  });
  if (!show(items[0])) choose(items[0]);
})();
