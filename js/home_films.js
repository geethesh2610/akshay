/* home_films.js : the films on the home page (index.html, #films).
   What it does: a tap on the large screen plays its film there; a tap on a row in the list puts that film on the large
   screen and plays it. The rows are the only source: link, photograph and words are read from them.
   Links it plays in place: YouTube, Vimeo, and .mp4 or .webm files. Any other link opens in a new tab, as it does with
   scripts off. Nothing is asked of YouTube or Vimeo until the visitor taps a film. */
(function () {
  "use strict";
  var box = document.querySelector(".fm-box"); if (!box) return;
  var stage = box.querySelector(".fm-stage"), screen = box.querySelector(".fm-screen");
  var items = [].slice.call(box.querySelectorAll(".fm-item")), player = null;
  if (!items.length) return;

  function makePlayer(url, title) {
    var m, src, el;
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url))) src = "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&rel=0&playsinline=1";
    else if ((m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/.exec(url))) src = "https://player.vimeo.com/video/" + m[1] + "?autoplay=1&dnt=1" + (m[2] ? "&h=" + m[2] : "");
    if (src) {
      el = document.createElement("iframe");
      el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      el.allowFullscreen = true;
      el.referrerPolicy = "strict-origin-when-cross-origin";
      el.src = src;
    } else if (/\.(mp4|webm)(?:[?#]|$)/i.test(url)) {
      el = document.createElement("video");
      el.controls = true; el.autoplay = true; el.playsInline = true;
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

  function play(e, item) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; /* a new tab, when he asks for one */
    var next = makePlayer(item.href, item.querySelector(".fm-t").textContent);
    if (!next) return;
    e.preventDefault();
    choose(item);
    player = next;
    stage.appendChild(player);
    screen.hidden = true;
    if (e.currentTarget === screen) player.focus({ preventScroll: true });
    var top = stage.getBoundingClientRect().top;
    if (top < 0) window.scrollBy({ top: top - 88, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  screen.addEventListener("click", function (e) { play(e, box.querySelector(".fm-item[aria-current]")); });
  items.forEach(function (item) { item.addEventListener("click", function (e) { play(e, item); }); });
  choose(items[0]);
})();
